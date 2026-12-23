import React, { useState, useMemo } from 'react';
import { Search, Info, Sliders, MapPin, Tent, Hospital, Droplets, Zap, Fuel, Compass, ChevronRight, Navigation, Moon, Sun, CloudRain, AlertTriangle, Layers } from 'lucide-react';
import { PoiMarker, RoadStatus, IncidentReport } from '../types';
import { POI_MARKERS } from '../data';

interface HazardItem {
  id: string;
  type: 'pit' | 'landslide';
  name: string;
  location: string;
  x: number;
  y: number;
  depth?: string;
  severityLevel: 'low' | 'moderate' | 'critical';
  status: string;
  description: string;
}

const WATER_STATIONS = [
  { id: 'station-river', name: 'River Basin Sensor Node', x: 75, y: 280, key: 'river' },
  { id: 'station-main', name: 'Main St Underpass Node', x: 200, y: 195, key: 'main' },
  { id: 'station-ridge', name: 'Madison Ridge Uplands', x: 320, y: 150, key: 'ridge' }
];

const HAZARDS: HazardItem[] = [
  {
    id: 'hazard-pit-1',
    type: 'pit',
    name: 'Eroded Sinkhole (Land Pit)',
    location: 'Near River Road North Junction',
    x: 60,
    y: 110,
    depth: '1.4 meters',
    severityLevel: 'critical',
    status: 'ACTIVE DANGER',
    description: 'A massive 1.4-meter-deep sinkhole and open drain pit opened due to structural road collapse from underground torrents. Extremely dangerous for vehicles.'
  },
  {
    id: 'hazard-pit-2',
    type: 'pit',
    name: 'Hidden Water Pit (Erosion)',
    location: 'Main Street Connector Underpass',
    x: 130,
    y: 210,
    depth: '0.8 meters',
    severityLevel: 'moderate',
    status: 'CAUTION',
    description: 'Eroded roadway has created a deep waterlogged pit, hidden under 40cm of muddy water.'
  },
  {
    id: 'hazard-slide-1',
    type: 'landslide',
    name: 'Active Clay Mud Landslide',
    location: 'Madison Boulevard High Ridge Area',
    x: 230,
    y: 80,
    severityLevel: 'moderate',
    status: 'ROAD PARTIALLY BLOCKED',
    description: 'Debris and clay soil mudslide slipped from the adjacent hill slope. Madison Boulevard is restricted to single-lane traffic.'
  },
  {
    id: 'hazard-slide-2',
    type: 'landslide',
    name: 'Major Hillside Landslide & Debris',
    location: 'Highway 10 East Slope',
    x: 320,
    y: 340,
    severityLevel: 'critical',
    status: 'IMPASSABLE BLOCKAGE',
    description: 'Severe landslide with boulder rockfalls blocking both lanes of Highway 10. Debris clearance crew dispatched but active shifting soil makes it highly unstable.'
  }
];

interface ScreenMapProps {
  severity: 'sunny' | 'rainy' | 'severe';
  setSeverity: (mode: 'sunny' | 'rainy' | 'severe') => void;
  activeReports: IncidentReport[];
  onNavigate: (screen: number) => void;
  onSetSelectedDestination?: (poi: PoiMarker) => void;
}

export default function ScreenMap({ severity, setSeverity, activeReports, onNavigate, onSetSelectedDestination }: ScreenMapProps) {
  const [forecastTime, setForecastTime] = useState<number>(0); // 0 = Now, 2 = 2h, 6 = 6h, 12 = 12h
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedPoi, setSelectedPoi] = useState<PoiMarker | null>(POI_MARKERS[1]); // Default to shelter
  const [selectedReport, setSelectedReport] = useState<IncidentReport | null>(null);

  // Custom Map Modes & Hazards State
  const [mapMode, setMapMode] = useState<'elevation' | 'hydrology'>('elevation');
  const [selectedHazard, setSelectedHazard] = useState<HazardItem | null>(null);

  // 3D Isometric Projection States
  const [is3D, setIs3D] = useState<boolean>(true);
  const [pitch, setPitch] = useState<number>(35); // Degrees tilt/pitch (default 35)
  const [yaw, setYaw] = useState<number>(35);   // Degrees rotation/yaw (default 35)
  const [zoom, setZoom] = useState<number>(0.85); // Map zoom scale

  // Dense coordinate points for road paths to adapt to 3D elevation curvature
  const ROAD_POINTS: { [key: string]: [number, number][] } = {
    'road-main': [[10, 210], [70, 210], [130, 210], [195, 200], [260, 190], [325, 190], [390, 190]],
    'road-river': [[60, 10], [60, 80], [60, 150], [70, 215], [80, 280], [100, 335], [120, 390]],
    'road-madison': [[110, 10], [170, 45], [230, 80], [255, 150], [280, 220], [320, 305], [360, 390]],
    'road-highway': [[10, 340], [100, 340], [200, 340], [300, 340], [390, 340]],
    'conn-1': [[230, 80], [130, 210]],
    'conn-2': [[280, 220], [260, 190]],
    'conn-3': [[120, 390], [360, 390]]
  };

  // Dynamic topography of our 3D digital-twin environment
  const getTerrainHeight = (x: number, y: number): number => {
    // 1. Mount Madison in top-right (peak near 350, 50, maximum elevation = 75px)
    const dMountain1 = Math.sqrt(Math.pow(350 - x, 2) + Math.pow(50 - y, 2));
    const zMountain1 = Math.max(0, 75 - dMountain1 * 0.28);

    // 2. East-side mountain ridge running down (around 320, 250, maximum elevation = 45px)
    const dMountain2 = Math.sqrt(Math.pow(320 - x, 2) + Math.pow(250 - y, 2));
    const zMountain2 = Math.max(0, 45 - dMountain2 * 0.2);

    // 3. Low-lying flood basin in bottom-left (river channel near 60, 300, maximum depression = -35px)
    const dBasin = Math.sqrt(Math.pow(60 - x, 2) + Math.pow(300 - y, 2));
    const zBasin = Math.max(0, 35 - dBasin * 0.15);

    // Base topology height combining mountain peaks and basin depression
    let height = zMountain1 + zMountain2 - zBasin;

    // 4. Local pothole/land pit sinkholes (modeled as beautiful inverse cosine bells)
    // Pothole 1 near (60, 110)
    const dPothole1 = Math.sqrt(Math.pow(x - 60, 2) + Math.pow(y - 110, 2));
    if (dPothole1 < 16) {
      height -= (18 * Math.cos((dPothole1 / 16) * Math.PI / 2));
    }
    // Pothole 2 near (130, 210)
    const dPothole2 = Math.sqrt(Math.pow(x - 130, 2) + Math.pow(y - 210, 2));
    if (dPothole2 < 16) {
      height -= (15 * Math.cos((dPothole2 / 16) * Math.PI / 2));
    }

    // 5. Local landslide soil heaps (modeled as positive cosine mounds)
    // Landslide 1 near (230, 80)
    const dSlide1 = Math.sqrt(Math.pow(x - 230, 2) + Math.pow(y - 80, 2));
    if (dSlide1 < 24) {
      height += (22 * Math.cos((dSlide1 / 24) * Math.PI / 2));
    }
    // Landslide 2 near (320, 340)
    const dSlide2 = Math.sqrt(Math.pow(x - 320, 2) + Math.pow(y - 340, 2));
    if (dSlide2 < 24) {
      height += (28 * Math.cos((dSlide2 / 24) * Math.PI / 2));
    }

    return height;
  };

  // Projection function: maps 3D coordinate (x, y, z) into 2D screen coordinate (px, py)
  const project = (x: number, y: number, z: number = 0) => {
    if (!is3D || mapMode !== 'elevation') {
      return { x, y }; // 2D flat layout
    }

    // Translate coordinates to center of canvas (200, 200)
    const dx = x - 200;
    const dy = y - 200;

    const radYaw = (yaw * Math.PI) / 180;
    const radPitch = (pitch * Math.PI) / 180;

    // Rotate around Z vertical axis (Yaw)
    const rx = dx * Math.cos(radYaw) - dy * Math.sin(radYaw);
    const ry = dx * Math.sin(radYaw) + dy * Math.cos(radYaw);
    const rz = z;

    // Apply pitch tilt and zoom scaling, then translate back to viewport center
    const px = rx * zoom + 200;
    const py = (ry * Math.sin(radPitch) - rz * Math.cos(radPitch)) * zoom + 210;

    return { x: px, y: py };
  };

  // Build the projected SVG path for roads that adapts to terrain elevation
  const getProjectedRoadPath = (roadId: string): string => {
    const points = ROAD_POINTS[roadId];
    if (!points) return '';
    
    // Subdivide straight segments for smoother hill climbs
    const densePoints: [number, number][] = [];
    for (let i = 0; i < points.length - 1; i++) {
      const p1 = points[i];
      const p2 = points[i+1];
      const steps = 8;
      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        densePoints.push([
          p1[0] + (p2[0] - p1[0]) * t,
          p1[1] + (p2[1] - p1[1]) * t
        ]);
      }
    }
    densePoints.push(points[points.length - 1]);

    const projected = densePoints.map(([x, y]) => {
      const z = getTerrainHeight(x, y);
      const pt = project(x, y, z);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    });

    return 'M ' + projected.join(' L ');
  };

  // Build the projected SVG path for the safe-route navigator line
  const getProjectedRoutePath = (): string => {
    const routePoints: [number, number][] = [
      [150, 210], [180, 170], [210, 130], [220, 105], [230, 80], [252, 91], [275, 103], [292, 106], [310, 110]
    ];
    const densePoints: [number, number][] = [];
    for (let i = 0; i < routePoints.length - 1; i++) {
      const p1 = routePoints[i];
      const p2 = routePoints[i+1];
      const steps = 6;
      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        densePoints.push([
          p1[0] + (p2[0] - p1[0]) * t,
          p1[1] + (p2[1] - p1[1]) * t
        ]);
      }
    }
    densePoints.push(routePoints[routePoints.length - 1]);

    const projected = densePoints.map(([x, y]) => {
      const z = getTerrainHeight(x, y);
      const pt = project(x, y, z);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    });
    return 'M ' + projected.join(' L ');
  };

  // Build high-tech digital-twin wireframe grid lines
  const getTerrainMeshPaths = (): string[] => {
    const meshPaths: string[] = [];
    const step = 20; // 20px grid cells
    
    // Horizontal wireframe grid lines (constant Y)
    for (let y = 0; y <= 400; y += step) {
      const pts: string[] = [];
      for (let x = 0; x <= 400; x += 10) {
        const z = getTerrainHeight(x, y);
        const pt = project(x, y, z);
        pts.push(`${pt.x.toFixed(1)},${pt.y.toFixed(1)}`);
      }
      meshPaths.push('M ' + pts.join(' L '));
    }
    
    // Vertical wireframe grid lines (constant X)
    for (let x = 0; x <= 400; x += step) {
      const pts: string[] = [];
      for (let y = 0; y <= 400; y += 10) {
        const z = getTerrainHeight(x, y);
        const pt = project(x, y, z);
        pts.push(`${pt.x.toFixed(1)},${pt.y.toFixed(1)}`);
      }
      meshPaths.push('M ' + pts.join(' L '));
    }
    
    return meshPaths;
  };

  // Render a gorgeous 3D isometric landslide mountain mound
  const renderLandslide3D = (hazard: HazardItem) => {
    const zBase = getTerrainHeight(hazard.x, hazard.y);
    const apexHeight = zBase + 24; // 24px tall mountain cone
    const isSelected = selectedHazard?.id === hazard.id;

    const basePoints = [
      project(hazard.x - 12, hazard.y - 12, zBase),
      project(hazard.x + 12, hazard.y - 12, zBase),
      project(hazard.x + 12, hazard.y + 12, zBase),
      project(hazard.x - 12, hazard.y + 12, zBase),
    ];
    
    const apex = project(hazard.x, hazard.y, apexHeight);
    
    return (
      <g 
        key={hazard.id} 
        className="cursor-pointer group" 
        onClick={() => { 
          setSelectedHazard(hazard); 
          setSelectedPoi(null); 
          setSelectedReport(null); 
        }}
      >
        {/* Dynamic selector outline */}
        {isSelected && (
          <polygon 
            points={`${basePoints[0].x},${basePoints[0].y} ${basePoints[1].x},${basePoints[1].y} ${basePoints[2].x},${basePoints[2].y} ${basePoints[3].x},${basePoints[3].y}`}
            fill="none"
            stroke="#EF4444"
            strokeWidth="2"
            className="animate-ping"
          />
        )}

        {/* Aura underlay */}
        <polygon 
          points={`${basePoints[0].x},${basePoints[0].y} ${basePoints[1].x},${basePoints[1].y} ${basePoints[2].x},${basePoints[2].y} ${basePoints[3].x},${basePoints[3].y}`}
          fill="rgba(239, 68, 68, 0.2)"
          stroke="#EF4444"
          strokeWidth="0.5"
          className="animate-pulse"
        />
        
        {/* Shaded facets of the clay mudslide mound */}
        {/* Facet A: Front-Left (dark mud shadow) */}
        <polygon 
          points={`${basePoints[3].x},${basePoints[3].y} ${basePoints[2].x},${basePoints[2].y} ${apex.x},${apex.y}`}
          fill="#5c1d1d"
          stroke="#EF4444"
          strokeWidth="0.75"
        />
        {/* Facet B: Front-Right (highlight clay) */}
        <polygon 
          points={`${basePoints[2].x},${basePoints[2].y} ${basePoints[1].x},${basePoints[1].y} ${apex.x},${apex.y}`}
          fill="#991b1b"
          stroke="#EF4444"
          strokeWidth="0.75"
        />
        {/* Facet C: Back-Right */}
        <polygon 
          points={`${basePoints[1].x},${basePoints[1].y} ${basePoints[0].x},${basePoints[0].y} ${apex.x},${apex.y}`}
          fill="#7f1d1d"
          stroke="#EF4444"
          strokeWidth="0.5"
          strokeOpacity="0.5"
        />
        {/* Facet D: Back-Left */}
        <polygon 
          points={`${basePoints[0].x},${basePoints[0].y} ${basePoints[3].x},${basePoints[3].y} ${apex.x},${apex.y}`}
          fill="#450a0a"
          stroke="#EF4444"
          strokeWidth="0.5"
          strokeOpacity="0.5"
        />

        {/* Little sliding rocks debris at base */}
        <circle cx={basePoints[2].x + 4} cy={basePoints[2].y + 2} r="2.5" fill="#EF4444" stroke="#FFF" strokeWidth="0.5" />
        <circle cx={basePoints[3].x - 3} cy={basePoints[3].y + 4} r="1.8" fill="#F87171" />
        
        {/* Shaded floating marker tag */}
        <g transform={`translate(${apex.x}, ${apex.y - 12})`}>
          <rect x="-26" y="-6" width="52" height="12" rx="3" fill="rgba(239, 68, 68, 0.95)" stroke="#FFFFFF" strokeWidth="0.75" shadow-sm="true" />
          <text textAnchor="middle" y="2.5" fill="#FFFFFF" className="text-[7px] font-bold font-mono tracking-wider">⚠️ SLIDE</text>
        </g>
      </g>
    );
  };

  // Render a gorgeous 3D isometric depressed pothole/land-pit sinkhole
  const renderPothole3D = (hazard: HazardItem) => {
    const zBase = getTerrainHeight(hazard.x, hazard.y);
    const zPit = zBase - 15; // sink 15px deep into terrain
    const isSelected = selectedHazard?.id === hazard.id;

    // Top rim lip
    const topPoints = [
      project(hazard.x - 11, hazard.y - 11, zBase),
      project(hazard.x + 11, hazard.y - 11, zBase),
      project(hazard.x + 11, hazard.y + 11, zBase),
      project(hazard.x - 11, hazard.y + 11, zBase),
    ];
    
    // Bottom deep floor of pit
    const pitPoints = [
      project(hazard.x - 6, hazard.y - 6, zPit),
      project(hazard.x + 6, hazard.y - 6, zPit),
      project(hazard.x + 6, hazard.y + 6, zPit),
      project(hazard.x - 6, hazard.y + 6, zPit),
    ];
    
    return (
      <g 
        key={hazard.id} 
        className="cursor-pointer group" 
        onClick={() => { 
          setSelectedHazard(hazard); 
          setSelectedPoi(null); 
          setSelectedReport(null); 
        }}
      >
        {/* Active ping outline */}
        {isSelected && (
          <polygon 
            points={`${topPoints[0].x},${topPoints[0].y} ${topPoints[1].x},${topPoints[1].y} ${topPoints[2].x},${topPoints[2].y} ${topPoints[3].x},${topPoints[3].y}`}
            fill="none"
            stroke="#F59E0B"
            strokeWidth="2"
            className="animate-ping"
          />
        )}

        {/* Outer caution lip */}
        <polygon 
          points={`${topPoints[0].x},${topPoints[0].y} ${topPoints[1].x},${topPoints[1].y} ${topPoints[2].x},${topPoints[2].y} ${topPoints[3].x},${topPoints[3].y}`}
          fill="rgba(245, 158, 11, 0.15)"
          stroke="#F59E0B"
          strokeWidth="1.5"
          className="animate-pulse"
        />
        
        {/* Shaded 3D inner walls representing the structural collapse */}
        <polygon 
          points={`${topPoints[0].x},${topPoints[0].y} ${topPoints[1].x},${topPoints[1].y} ${pitPoints[1].x},${pitPoints[1].y} ${pitPoints[0].x},${pitPoints[0].y}`}
          fill="#1e1b4b"
          stroke="#D97706"
          strokeWidth="0.5"
        />
        <polygon 
          points={`${topPoints[0].x},${topPoints[0].y} ${topPoints[3].x},${topPoints[3].y} ${pitPoints[3].x},${pitPoints[3].y} ${pitPoints[0].x},${pitPoints[0].y}`}
          fill="#120e2e"
          stroke="#D97706"
          strokeWidth="0.5"
        />
        <polygon 
          points={`${topPoints[1].x},${topPoints[1].y} ${topPoints[2].x},${topPoints[2].y} ${pitPoints[2].x},${pitPoints[2].y} ${pitPoints[1].x},${pitPoints[1].y}`}
          fill="#451a03"
          stroke="#D97706"
          strokeWidth="0.5"
        />
        <polygon 
          points={`${topPoints[3].x},${topPoints[3].y} ${topPoints[2].x},${topPoints[2].y} ${pitPoints[2].x},${pitPoints[2].y} ${pitPoints[3].x},${pitPoints[3].y}`}
          fill="#78350f"
          stroke="#F59E0B"
          strokeWidth="0.5"
        />
        
        {/* Sunk bottom void */}
        <polygon 
          points={`${pitPoints[0].x},${pitPoints[0].y} ${pitPoints[1].x},${pitPoints[1].y} ${pitPoints[2].x},${pitPoints[2].y} ${pitPoints[3].x},${pitPoints[3].y}`}
          fill="#020617"
          stroke="#F59E0B"
          strokeWidth="0.75"
        />

        {/* Floating marker tag */}
        <g transform={`translate(${pitPoints[2].x - 4}, ${pitPoints[2].y - 14})`}>
          <rect x="-24" y="-6" width="48" height="12" rx="3" fill="rgba(245, 158, 11, 0.95)" stroke="#FFFFFF" strokeWidth="0.75" />
          <text textAnchor="middle" y="2.5" fill="#FFFFFF" className="text-[7px] font-bold font-mono tracking-wider">⭕ PIT</text>
        </g>
      </g>
    );
  };

  // Filter markers
  const filteredPois = useMemo(() => {
    return POI_MARKERS.filter(poi => 
      poi.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      poi.type.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  // Adjust flood depths and risk zones based on weather mode and forecast slider
  const floodImpactFactor = useMemo(() => {
    let base = 0;
    if (severity === 'rainy') base = 0.4;
    if (severity === 'severe') base = 0.85;

    // Time slider increases the flood extent as time advances in rainy/severe modes
    const timeAddition = (forecastTime / 12) * 0.15;
    return Math.min(1.0, base + (severity !== 'sunny' ? timeAddition : 0));
  }, [severity, forecastTime]);

  // Dynamic calculation of hydrology depth for each station based on severity & forecast hours
  const getWaterDepth = (stationKey: string) => {
    if (severity === 'sunny') {
      if (stationKey === 'river') return Math.round(15 + forecastTime * 1.5) + ' cm';
      return 'Dry (0 cm)';
    } else if (severity === 'rainy') {
      if (stationKey === 'river') return Math.round(80 + forecastTime * 6) + ' cm';
      if (stationKey === 'main') return Math.round(25 + forecastTime * 4) + ' cm';
      return 'Dry (0 cm)';
    } else { // severe
      if (stationKey === 'river') return Math.round(180 + forecastTime * 15) + ' cm';
      if (stationKey === 'main') return Math.round(85 + forecastTime * 10) + ' cm';
      if (stationKey === 'ridge') return Math.round(5 + forecastTime * 1.2) + ' cm';
      return 'Dry';
    }
  };

  const getWaterColorClass = (stationKey: string) => {
    const depthStr = getWaterDepth(stationKey);
    if (depthStr.includes('Dry') || depthStr === '0 cm' || depthStr.startsWith('0')) {
      return 'text-emerald-400 bg-slate-950/90 border-emerald-500/20';
    }
    const depthVal = parseInt(depthStr);
    if (depthVal > 150) {
      return 'text-red-400 bg-red-950/90 border-red-500/50';
    }
    if (depthVal > 40) {
      return 'text-amber-400 bg-amber-950/90 border-amber-500/40';
    }
    return 'text-cyan-400 bg-slate-950/95 border-cyan-800/30';
  };

  // Helper to determine road colors dynamically based on severity and forecast hours
  const getRoadColor = (roadId: string): string => {
    const totalImpact = floodImpactFactor;
    
    if (totalImpact < 0.2) return 'stroke-emerald-400'; // All green in sunny
    
    if (roadId === 'road-main') {
      // Main st floods quickly
      if (totalImpact > 0.4) return 'stroke-red-500 animate-pulse';
      if (totalImpact > 0.2) return 'stroke-amber-400';
    }
    
    if (roadId === 'road-river') {
      // River road floods severely
      if (totalImpact > 0.3) return 'stroke-red-500 animate-pulse';
      return 'stroke-amber-400';
    }

    if (roadId === 'road-highway') {
      if (totalImpact > 0.7) return 'stroke-amber-400';
      return 'stroke-emerald-400';
    }

    if (roadId === 'road-madison') {
      // Madison Blvd is high ground (+14m), stays safe except in extreme conditions where it turns yellow
      if (totalImpact > 0.9) return 'stroke-amber-400';
      return 'stroke-emerald-400';
    }

    return 'stroke-emerald-400';
  };

  const handleStartRoute = (poi: PoiMarker) => {
    if (onSetSelectedDestination) {
      onSetSelectedDestination(poi);
    }
    onNavigate(3); // Navigation screen
  };

  return (
    <div className="relative flex flex-col h-full bg-slate-950 text-slate-100 overflow-hidden select-none">
      {/* Top Floating Control Bar */}
      <div className="absolute top-4 inset-x-3 z-30 flex flex-col gap-2">
        {/* Search Bar */}
        <div className="relative flex items-center bg-slate-900/90 border border-slate-800 backdrop-blur-md rounded-xl px-3 py-2 shadow-xl">
          <Search className="w-4 h-4 text-slate-400 mr-2" />
          <input
            type="text"
            placeholder="Search hospitals, shelter camps..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-none text-xs text-white focus:outline-none w-full placeholder-slate-500 font-sans"
          />
          <Sliders className="w-4 h-4 text-slate-400 ml-2 cursor-pointer hover:text-white" />
        </div>

        {/* Season / Scenario Toggle */}
        <div className="grid grid-cols-3 gap-1 bg-slate-900/90 border border-slate-800 backdrop-blur-md p-1 rounded-xl shadow-xl">
          <button
            onClick={() => setSeverity('sunny')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[10px] font-bold tracking-wide uppercase transition-all ${severity === 'sunny' ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 shadow-[0_0_8px_rgba(16,185,129,0.2)]' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Sun className="w-3.5 h-3.5" />
            Sunny
          </button>
          <button
            onClick={() => setSeverity('rainy')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[10px] font-bold tracking-wide uppercase transition-all ${severity === 'rainy' ? 'bg-amber-500/20 border border-amber-500/40 text-amber-300 shadow-[0_0_8px_rgba(245,158,11,0.2)]' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <CloudRain className="w-3.5 h-3.5" />
            Rainy
          </button>
          <button
            onClick={() => setSeverity('severe')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[10px] font-bold tracking-wide uppercase transition-all ${severity === 'severe' ? 'bg-rose-500/20 border border-rose-500/40 text-rose-300 shadow-[0_0_8px_rgba(239,68,68,0.2)] animate-pulse' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <AlertTriangle className="w-3.5 h-3.5 animate-bounce" />
            Severe
          </button>
        </div>

        {/* Map Type Mode Toggle */}
        <div className="grid grid-cols-2 gap-1 bg-slate-900/95 border border-slate-800 backdrop-blur-md p-1 rounded-xl shadow-xl">
          <button
            onClick={() => {
              setMapMode('elevation');
              setSelectedHazard(null);
            }}
            className={`flex items-center justify-center gap-1.5 py-1 rounded-lg text-[9px] font-bold tracking-wide uppercase transition-all ${mapMode === 'elevation' ? 'bg-blue-600 border border-blue-500/30 text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Layers className="w-3 h-3" />
            Topo & Elevation (3D)
          </button>
          <button
            onClick={() => setMapMode('hydrology')}
            className={`flex items-center justify-center gap-1.5 py-1 rounded-lg text-[9px] font-bold tracking-wide uppercase transition-all ${mapMode === 'hydrology' ? 'bg-cyan-500 border border-cyan-400/30 text-slate-950 shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
          >
            <Droplets className="w-3 h-3" />
            Water & Hazards (2D)
          </button>
        </div>

        {mapMode === 'elevation' && (
          <div className="bg-slate-900/95 border border-slate-800 backdrop-blur-md px-3 py-2 rounded-xl shadow-xl flex flex-col gap-1.5 animate-fade-in text-[10px]">
            <div className="flex justify-between items-center font-bold text-slate-300 uppercase tracking-wider">
              <span className="flex items-center gap-1">📐 Interactive 3D Terrain controls</span>
              <button 
                onClick={() => setIs3D(!is3D)} 
                className={`px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase transition-all cursor-pointer ${is3D ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'bg-slate-800 text-slate-400 border border-slate-700'}`}
              >
                {is3D ? "3D Mesh Active" : "2D Flat Topo"}
              </button>
            </div>
            {is3D && (
              <div className="grid grid-cols-2 gap-3 mt-1">
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-slate-400 font-mono text-[8px]">
                    <span>Rotate (Yaw):</span>
                    <span className="text-cyan-400 font-bold">{yaw}°</span>
                  </div>
                  <input 
                    type="range" 
                    min="-90" 
                    max="90" 
                    value={yaw} 
                    onChange={(e) => setYaw(Number(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-slate-400 font-mono text-[8px]">
                    <span>Tilt (Pitch):</span>
                    <span className="text-cyan-400 font-bold">{pitch}°</span>
                  </div>
                  <input 
                    type="range" 
                    min="15" 
                    max="75" 
                    value={pitch} 
                    onChange={(e) => setPitch(Number(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Full-Screen Vector Topographic / Digital Twin Map */}
      <div className="relative flex-1 w-full bg-slate-950 mt-1">
        {/* Subtle Map Compass Indicator */}
        <div className="absolute right-4 top-40 z-20 flex flex-col items-center justify-center w-8 h-8 rounded-full bg-slate-900/80 border border-slate-800 text-slate-400 text-xs">
          <Compass className="w-4 h-4 animate-spin-slow text-blue-400" />
        </div>

        {/* Dynamic Map Legend Overlay */}
        <div className="absolute left-4 top-40 z-20 bg-slate-900/90 border border-slate-800 p-2 rounded-xl text-[8px] text-slate-300 flex flex-col gap-1 backdrop-blur-md max-w-[120px] shadow-2xl">
          {mapMode === 'elevation' ? (
            <>
              <div className="font-bold text-slate-400 uppercase tracking-wider mb-0.5">Elevation</div>
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-blue-900/60 border border-blue-800 shrink-0" />
                <span className="truncate">High Risk Basin</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-blue-600/40 border border-blue-500/30 shrink-0" />
                <span className="truncate">Mod Risk Plain</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-cyan-400/15 border border-cyan-400/20 shrink-0" />
                <span className="truncate">High Ground</span>
              </div>
              <div className="h-[1px] bg-slate-800 my-0.5" />
              <div className="font-bold text-slate-400 uppercase tracking-wider mb-0.5">Road Safety</div>
              <div className="flex items-center gap-1">
                <span className="w-2.5 h-0.5 bg-emerald-400 shrink-0" />
                <span>Clear / Safe</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-2.5 h-0.5 bg-amber-400 shrink-0" />
                <span>Partially Block</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-2.5 h-0.5 bg-red-500 animate-pulse shrink-0" />
                <span>Impassable</span>
              </div>
            </>
          ) : (
            <>
              <div className="font-bold text-cyan-400 uppercase tracking-wider mb-0.5">Water Levels</div>
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-red-500/20 border border-red-500/40 shrink-0" />
                <span className="truncate">Danger &gt;1.5m</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-amber-500/20 border border-amber-500/40 shrink-0" />
                <span className="truncate">Warning 0.5-1.5m</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded bg-emerald-500/20 border border-emerald-500/40 shrink-0" />
                <span className="truncate">Safe / Dry</span>
              </div>
              <div className="h-[1px] bg-slate-800 my-0.5" />
              <div className="font-bold text-slate-400 uppercase tracking-wider mb-0.5">Road Hazards</div>
              <div className="flex items-center gap-1.5 text-amber-300 font-bold">
                <span className="text-[10px]">⭕</span>
                <span>Land Pit / Sink</span>
              </div>
              <div className="flex items-center gap-1.5 text-red-300 font-bold">
                <span className="text-[10px]">⚠️</span>
                <span>Landslide</span>
              </div>
            </>
          )}
        </div>

        {/* Vector SVG Map Container */}
        <svg 
          viewBox="0 0 400 400" 
          className="w-full h-full object-cover transition-colors duration-500"
          style={{ background: '#030712' }}
        >
          {/* Grid lines to make it look technical */}
          <defs>
            <pattern id="map-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(51, 65, 85, 0.15)" strokeWidth="0.5" />
            </pattern>
            {/* Soft Glow filters for routes and active items */}
            <filter id="neon-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <rect width="100%" height="100%" fill="url(#map-grid)" />

          {/* 3D TOPOGRAPHY WIREFRAME MESH (Digital Twin Terrain Model) */}
          {mapMode === 'elevation' && is3D && (
            <g id="terrain-3d-wireframe" opacity="0.6">
              {getTerrainMeshPaths().map((pathStr, idx) => {
                // Highlight lower flooded zones on the mesh with deep blue and high ridges with electric cyan
                const isConstantY = idx < 21; // horizontal lines
                const val = idx * 20; // approximate grid position
                return (
                  <path 
                    key={`mesh-${idx}`} 
                    d={pathStr} 
                    fill="none" 
                    stroke={
                      severity === 'sunny' 
                        ? 'rgba(56, 189, 248, 0.3)' 
                        : 'rgba(30, 64, 175, 0.45)'
                    } 
                    strokeWidth="0.75" 
                    className="transition-all duration-700"
                  />
                );
              })}
            </g>
          )}

          {/* SATELLITE TOPO LAND MASSES - Elevation Contours (Only rendered in 2D Topo or Hydrology) */}
          {(!is3D || mapMode !== 'elevation') && (
            <>
              {/* Base continent shapes with elevation values */}
              {/* LOW BASIN: Center-left towards bottom-left */}
              <path 
                d="M -50,450 C 100,420 150,300 120,200 C 100,100 20,50 -50,50 Z" 
                fill="rgba(30, 41, 59, 0.3)" 
                stroke="rgba(71, 85, 105, 0.1)"
                strokeWidth="1.5"
              />

              {/* FLOOD OVERLAYS (Translucent Blue Risk zones expanding via floodImpactFactor) */}
              {floodImpactFactor > 0 && (
                <>
                  {/* Zone 1: Major Basin (Dark Blue / High Flood Risk) */}
                  <path 
                    d="M -50,400 C 60,380 90,280 80,180 C 70,120 10,70 -50,70 Z" 
                    fill="rgba(30, 58, 138, 0.75)" 
                    stroke="rgba(59, 130, 246, 0.4)"
                    strokeWidth={floodImpactFactor * 3}
                    style={{ opacity: Math.min(1.0, floodImpactFactor * 1.1) }}
                    className="transition-all duration-700"
                  />
                  {/* Zone 1 Outline Glow (Water Edge) */}
                  <path 
                    d="M -50,400 C 60,380 90,280 80,180 C 70,120 10,70 -50,70 Z" 
                    fill="none" 
                    stroke="rgba(14, 165, 233, 0.6)"
                    strokeWidth="1"
                    filter="url(#neon-glow)"
                    style={{ opacity: floodImpactFactor }}
                  />
                </>
              )}

              {/* Moderate risk zone (Medium Blue - surrounds the high risk basin) */}
              {floodImpactFactor > 0.3 && (
                <path 
                  d="M -60,450 C 110,430 160,330 130,220 C 110,130 30,90 -60,80 Z" 
                  fill="rgba(29, 78, 216, 0.3)" 
                  stroke="rgba(59, 130, 246, 0.2)"
                  strokeWidth="1"
                  style={{ opacity: Math.min(0.8, (floodImpactFactor - 0.2) * 1.5) }}
                  className="transition-all duration-700"
                />
              )}

              {/* Low risk zone (Light Blue - edges closer to higher ground) */}
              {floodImpactFactor > 0.6 && (
                <path 
                  d="M -70,500 C 160,480 210,380 180,260 C 150,160 50,110 -70,90 Z" 
                  fill="rgba(96, 165, 250, 0.12)" 
                  stroke="rgba(147, 197, 253, 0.2)"
                  strokeWidth="0.5"
                  style={{ opacity: Math.min(0.6, (floodImpactFactor - 0.5) * 2) }}
                  className="transition-all duration-700"
                />
              )}

              {/* MOUNTAINS / HIGH GROUND contour lines (Drawn in Top Right) */}
              <path d="M 450,-50 C 350,100 300,180 320,280 C 340,350 420,410 450,450" fill="none" stroke="rgba(56, 189, 248, 0.15)" strokeWidth="1" />
              <path d="M 450,20 C 380,120 340,190 350,260 C 370,320 420,370 450,400" fill="none" stroke="rgba(56, 189, 248, 0.1)" strokeWidth="1" />
              <path d="M 450,90 C 410,160 380,210 390,260 C 400,300 420,330 450,350" fill="none" stroke="rgba(56, 189, 248, 0.05)" strokeWidth="1" />
            </>
          )}

          {/* ROAD VECTORS (Either projected on 3D mesh or flat 2D lines) */}
          {/* Main St */}
          <path 
            id="road-main" 
            d={is3D && mapMode === 'elevation' ? getProjectedRoadPath('road-main') : "M 10,210 L 130,210 L 260,190 L 390,190"} 
            fill="none" 
            className={`transition-all duration-500 stroke-2 ${getRoadColor('road-main')}`}
          />
          {/* River Road */}
          <path 
            id="road-river" 
            d={is3D && mapMode === 'elevation' ? getProjectedRoadPath('road-river') : "M 60,10 L 60,150 L 80,280 L 120,390"} 
            fill="none" 
            className={`transition-all duration-500 stroke-2 ${getRoadColor('road-river')}`}
          />
          {/* Madison Blvd */}
          <path 
            id="road-madison" 
            d={is3D && mapMode === 'elevation' ? getProjectedRoadPath('road-madison') : "M 110,10 L 230,80 L 280,220 L 360,390"} 
            fill="none" 
            className={`transition-all duration-500 stroke-2 ${getRoadColor('road-madison')}`}
          />
          {/* Highway 10 */}
          <path 
            id="road-highway" 
            d={is3D && mapMode === 'elevation' ? getProjectedRoadPath('road-highway') : "M 10,340 L 390,340"} 
            fill="none" 
            className={`transition-all duration-500 stroke-2 ${getRoadColor('road-highway')}`}
          />
          {/* Cross street connectors */}
          <path 
            d={is3D && mapMode === 'elevation' ? getProjectedRoadPath('conn-1') : "M 230,80 L 130,210"} 
            fill="none" 
            stroke="rgba(71, 85, 105, 0.4)" 
            strokeWidth="1.5" 
          />
          <path 
            d={is3D && mapMode === 'elevation' ? getProjectedRoadPath('conn-2') : "M 280,220 L 260,190"} 
            fill="none" 
            stroke="rgba(71, 85, 105, 0.4)" 
            strokeWidth="1.5" 
          />
          <path 
            d={is3D && mapMode === 'elevation' ? getProjectedRoadPath('conn-3') : "M 120,390 L 360,390"} 
            fill="none" 
            stroke="rgba(71, 85, 105, 0.4)" 
            strokeWidth="1.5" 
          />

          {/* ROUTE LINE ON THE MAP (Highlight path from start to shelter) */}
          <path 
            d={is3D && mapMode === 'elevation' ? getProjectedRoutePath() : "M 150,210 L 210,130 L 230,80 L 275,103 L 310,110"} 
            fill="none" 
            stroke="#00F2FF" 
            strokeWidth="3.5" 
            filter="url(#neon-glow)" 
            strokeDasharray="5,5"
            className="animate-pulse"
          />

          {/* POINT OF INTEREST MARKERS */}
          {filteredPois.map((poi) => {
            const mapX = 200 + (poi.lng - (-74.0060)) * 6000;
            const mapY = 200 - (poi.lat - 40.7128) * 8000;
            const z = getTerrainHeight(mapX, mapY);
            const pt = project(mapX, mapY, z);

            const isSelected = selectedPoi?.id === poi.id;

            return (
              <g 
                key={poi.id} 
                transform={`translate(${pt.x}, ${pt.y})`}
                onClick={() => { setSelectedPoi(poi); setSelectedReport(null); setSelectedHazard(null); }}
                className="cursor-pointer group animate-fade-in"
              >
                {/* Glowing ripple for selected */}
                {isSelected && (
                  <circle r="14" fill="none" stroke="#007AFF" strokeWidth="1.5" className="animate-ping" />
                )}
                {/* Hover outline */}
                <circle r="11" fill="rgba(15, 23, 42, 0.85)" stroke={isSelected ? '#007AFF' : '#1E293B'} strokeWidth="1.5" />
                
                {/* Small indicator dot */}
                <circle r="3" cx="0" cy="5" fill={poi.status === 'active' ? '#10B981' : '#F59E0B'} />

                {/* Render corresponding category icons */}
                <g transform="translate(-5, -6) scale(0.5)">
                  {poi.type === 'hospital' && <Hospital className="w-5 h-5 text-red-400" />}
                  {poi.type === 'camp' && <Tent className="w-5 h-5 text-emerald-400" />}
                  {poi.type === 'water' && <Droplets className="w-5 h-5 text-cyan-400" />}
                  {poi.type === 'fuel' && <Fuel className="w-5 h-5 text-amber-500" />}
                  {poi.type === 'charging' && <Zap className="w-5 h-5 text-yellow-400" />}
                </g>
              </g>
            );
          })}

          {/* LIVE CROWD REPORTS ON MAP */}
          {activeReports.map((rep) => {
            const mapX = 200 + (rep.lng - (-74.0060)) * 6000;
            const mapY = 200 - (rep.lat - 40.7128) * 8000;
            const z = getTerrainHeight(mapX, mapY);
            const pt = project(mapX, mapY, z);
            const isSelected = selectedReport?.id === rep.id;

            return (
              <g 
                key={rep.id} 
                transform={`translate(${pt.x}, ${pt.y})`}
                onClick={() => { setSelectedReport(rep); setSelectedPoi(null); setSelectedHazard(null); }}
                className="cursor-pointer animate-fade-in"
              >
                {/* Glowing red pulse for flood reports */}
                <circle r="8" fill="rgba(239, 68, 68, 0.2)" stroke="#EF4444" strokeWidth="1.5" className="animate-pulse" />
                <path d="M 0,-4 L 3,2 L -3,2 Z" fill="#EF4444" />
                {isSelected && (
                  <circle r="12" fill="none" stroke="#EF4444" strokeWidth="1.5" className="animate-ping" />
                )}
              </g>
            );
          })}

          {/* DYNAMIC WATER DEPTH TELEMETRY STATIONS */}
          {mapMode === 'hydrology' && WATER_STATIONS.map((station) => {
            const depthStr = getWaterDepth(station.key);
            const isDry = depthStr.includes('Dry') || depthStr === '0 cm';
            return (
              <g key={station.id} transform={`translate(${station.x}, ${station.y})`}>
                {!isDry && severity !== 'sunny' && (
                  <circle r="14" fill="none" stroke="#06B6D4" strokeWidth="1.5" className="animate-ping opacity-70" />
                )}
                <circle r="5.5" fill="#06B6D4" stroke="#FFFFFF" strokeWidth="1" className="animate-pulse" />
                
                {/* foreignObject to render elegant telemetry stats */}
                <foreignObject x="8" y="-14" width="95" height="30" className="overflow-visible pointer-events-none">
                  <div className={`px-1.5 py-0.5 rounded border backdrop-blur-md shadow-lg flex flex-col text-[7.5px] font-bold leading-none ${getWaterColorClass(station.key)}`}>
                    <span className="text-[5.5px] text-slate-400 uppercase font-mono tracking-tighter truncate leading-none mb-0.5">
                      {station.name}
                    </span>
                    <span className="font-mono flex items-center gap-0.5 leading-none mt-0.5">
                      🌊 {depthStr}
                    </span>
                  </div>
                </foreignObject>
              </g>
            );
          })}

          {/* LAND PITS & LANDSLIDES MARKERS (Interactive 3D structures in elevation mode, standard 2D in hydrology) */}
          {mapMode === 'elevation' && is3D ? (
            // Full 3D rendering for hazards
            HAZARDS.map((hazard) => {
              if (hazard.type === 'pit') {
                return renderPothole3D(hazard);
              } else {
                return renderLandslide3D(hazard);
              }
            })
          ) : (
            // Regular 2D rendering for hazards in flat/hydrology views
            HAZARDS.map((hazard) => {
              const isActive = severity !== 'sunny' || hazard.severityLevel === 'critical';
              const isSelected = selectedHazard?.id === hazard.id;

              return (
                <g 
                  key={hazard.id} 
                  transform={`translate(${hazard.x}, ${hazard.y})`}
                  onClick={() => {
                    setSelectedHazard(hazard);
                    setSelectedPoi(null);
                    setSelectedReport(null);
                  }}
                  className={`cursor-pointer transition-all duration-300 ${isActive ? 'opacity-100 scale-110' : 'opacity-40 hover:opacity-70'}`}
                >
                  {/* Background Ring Alert */}
                  <circle 
                    r="9" 
                    fill={hazard.type === 'pit' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(239, 68, 68, 0.15)'} 
                    stroke={hazard.type === 'pit' ? '#F59E0B' : '#EF4444'} 
                    strokeWidth="1" 
                    className={isActive ? 'animate-pulse' : ''} 
                  />

                  {isSelected && (
                    <circle 
                      r="13" 
                      fill="none" 
                      stroke={hazard.type === 'pit' ? '#F59E0B' : '#EF4444'} 
                      strokeWidth="1.5" 
                      className="animate-ping" 
                    />
                  )}

                  {/* Inner Icon graphics */}
                  {hazard.type === 'pit' ? (
                    // Pit Collapse Crater Circle
                    <g>
                      <circle r="4.5" fill="#78350F" stroke="#F59E0B" strokeWidth="1" />
                      <circle r="1.5" fill="#020617" />
                    </g>
                  ) : (
                    // Landslide Mud Mountain Triangle
                    <g>
                      <polygon points="0,-4.5 4.5,3.5 -4.5,3.5" fill="#7F1D1D" stroke="#EF4444" strokeWidth="1" />
                      <circle cx="1" cy="2" r="0.7" fill="#EF4444" />
                      <circle cx="-1.5" cy="2" r="0.5" fill="#F87171" />
                    </g>
                  )}

                  {/* Tag Text Label */}
                  <foreignObject x="-25" y="11" width="50" height="12" className="overflow-visible pointer-events-none">
                    <div className={`text-[5px] font-mono font-bold uppercase text-center px-0.5 py-0.2 rounded border shadow-sm leading-none ${
                      hazard.type === 'pit' 
                        ? 'bg-amber-950/90 text-amber-300 border-amber-600/30' 
                        : 'bg-red-950/90 text-red-300 border-red-600/30'
                    }`}>
                      {hazard.type === 'pit' ? 'PIT SINK' : 'LANDSLIDE'}
                    </div>
                  </foreignObject>
                </g>
              );
            })
          )}

          {/* Current User location dot */}
          {(() => {
            const uPt = project(150, 210, getTerrainHeight(150, 210));
            return (
              <g transform={`translate(${uPt.x}, ${uPt.y})`} className="transition-all duration-500">
                <circle r="9" fill="rgba(59, 130, 246, 0.2)" className="animate-ping" />
                <circle r="5" fill="#3B82F6" stroke="#FFFFFF" strokeWidth="1" />
              </g>
            );
          })()}
        </svg>

        {/* Floating Scale & Time Controls (Time Slider) */}
        <div className="absolute bottom-32 inset-x-4 z-20">
          <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 backdrop-blur-md shadow-xl flex flex-col gap-1.5">
            <div className="flex justify-between items-center text-[9px] font-mono font-semibold tracking-wider text-slate-400">
              <span className="flex items-center gap-1">
                <CloudRain className="w-3.5 h-3.5 text-blue-400" />
                PREDICTIVE ELEVATION FORECAST
              </span>
              <span className="text-blue-400 font-bold bg-blue-500/10 px-1.5 py-0.5 rounded">
                {forecastTime === 0 ? 'NOW' : `+${forecastTime} HOURS`}
              </span>
            </div>

            {/* Simulated Slider */}
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[10px] text-slate-400 font-bold">Now</span>
              <input
                type="range"
                min="0"
                max="12"
                step="2"
                value={forecastTime}
                onChange={(e) => setForecastTime(Number(e.target.value))}
                className="w-full accent-blue-400 bg-slate-800 h-1 rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-[10px] text-slate-400 font-bold">12h</span>
            </div>

            {/* Slider marks */}
            <div className="flex justify-between px-7 text-[8px] font-mono text-slate-500">
              <span>+2h</span>
              <span>+4h</span>
              <span>+6h</span>
              <span>+8h</span>
              <span>+10h</span>
            </div>
          </div>
        </div>

        {/* POI DETAIL POPUP / ACTIVE STATE DETAIL */}
        <div className="absolute bottom-2 inset-x-3 z-20">
          {selectedPoi && (
            <div className="p-3.5 rounded-xl bg-slate-900/95 border border-slate-800 backdrop-blur-md shadow-2xl flex justify-between items-center transition-all duration-300">
              <div className="flex items-start gap-3 max-w-[70%]">
                <div className={`p-2 rounded-xl border ${selectedPoi.type === 'hospital' ? 'bg-red-500/10 border-red-500/20 text-red-400' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'}`}>
                  {selectedPoi.type === 'hospital' && <Hospital className="w-5 h-5" />}
                  {selectedPoi.type === 'camp' && <Tent className="w-5 h-5" />}
                  {selectedPoi.type === 'water' && <Droplets className="w-5 h-5" />}
                  {selectedPoi.type === 'fuel' && <Fuel className="w-5 h-5" />}
                  {selectedPoi.type === 'charging' && <Zap className="w-5 h-5" />}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white leading-tight truncate">{selectedPoi.name}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[9px] font-mono text-slate-400">{selectedPoi.distance} away</span>
                    <span className="text-[8px] px-1 py-0.2 rounded-md bg-white/5 font-semibold text-slate-400 uppercase">
                      Elevation: {selectedPoi.type === 'camp' ? '+14m' : '+4m'}
                    </span>
                  </div>
                  {selectedPoi.phone && (
                    <div className="text-[10px] text-slate-500 font-mono mt-1">{selectedPoi.phone}</div>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <button 
                  onClick={() => handleStartRoute(selectedPoi)}
                  className="px-3 py-1.5 rounded-lg bg-blue-500 hover:bg-blue-600 text-[10px] font-bold text-white flex items-center gap-1 shadow-lg shadow-blue-500/25 cursor-pointer"
                >
                  <Navigation className="w-3 h-3 fill-white" />
                  Route
                </button>
                <span className={`text-[8px] text-center font-mono font-bold py-0.5 rounded-md ${selectedPoi.status === 'active' ? 'text-emerald-400 bg-emerald-500/10' : 'text-amber-400 bg-amber-500/10'}`}>
                  {selectedPoi.status === 'active' ? 'FULL SERVICE' : 'LIMITED'}
                </span>
              </div>
            </div>
          )}

          {selectedReport && (
            <div className="p-3.5 rounded-xl bg-slate-900/95 border border-red-500/20 backdrop-blur-md shadow-2xl flex justify-between items-center transition-all duration-300">
              <div className="flex items-start gap-3 max-w-[70%]">
                <div className="p-2 rounded-xl bg-red-500/15 border border-red-500/30 text-red-400">
                  <AlertTriangle className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-xs font-bold text-white leading-tight">{selectedReport.label}</h4>
                    <span className="text-[8px] px-1 py-0.2 rounded bg-red-500/20 text-red-400 font-mono font-bold uppercase">VERIFIED</span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5 truncate">{selectedReport.locationName}</p>
                  <p className="text-[9px] text-slate-500 italic mt-1 leading-snug line-clamp-2">"{selectedReport.description}"</p>
                </div>
              </div>

              <div className="flex flex-col items-end shrink-0 pl-2">
                <span className="text-[11px] font-mono font-bold text-slate-300">▲ {selectedReport.upvotes} Upvotes</span>
                <span className="text-[8px] text-slate-500 mt-1">{selectedReport.timestamp}</span>
              </div>
            </div>
          )}

          {selectedHazard && (
            <div className="p-3.5 rounded-xl bg-slate-900/95 border border-amber-500/30 backdrop-blur-md shadow-2xl flex justify-between items-center transition-all duration-300">
              <div className="flex items-start gap-3 max-w-[70%]">
                <div className={`p-2 rounded-xl border ${selectedHazard.type === 'pit' ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                  {selectedHazard.type === 'pit' ? <AlertTriangle className="w-5 h-5 text-amber-400 animate-pulse" /> : <Layers className="w-5 h-5 text-red-400 animate-pulse" />}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-xs font-bold text-white leading-tight truncate">{selectedHazard.name}</h4>
                    <span className={`text-[8px] px-1 py-0.2 rounded font-mono font-bold uppercase ${
                      selectedHazard.severityLevel === 'critical' ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'
                    }`}>
                      {selectedHazard.status}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5 truncate">{selectedHazard.location}</p>
                  {selectedHazard.depth && (
                    <p className="text-[9px] font-mono text-cyan-400 mt-0.5">Estimated Depth: {selectedHazard.depth}</p>
                  )}
                  <p className="text-[9px] text-slate-500 italic mt-1 leading-snug line-clamp-2">"{selectedHazard.description}"</p>
                </div>
              </div>

              <div className="flex flex-col items-end shrink-0 pl-2">
                <span className="text-[10px] font-mono font-bold text-red-400 uppercase tracking-widest">⚠️ WARNING</span>
                <button 
                  onClick={() => onNavigate(3)}
                  className="px-2 py-1 mt-1.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[8px] font-bold text-slate-200 cursor-pointer"
                >
                  Avoid Route
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
