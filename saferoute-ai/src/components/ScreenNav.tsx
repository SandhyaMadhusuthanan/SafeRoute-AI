import React, { useState, useEffect } from 'react';
import { 
  Navigation, AlertTriangle, ShieldCheck, Compass, Clock, MapPin, ChevronRight, 
  Activity, BellRing, Heart, Footprints, Bike, Car, Siren 
} from 'lucide-react';
import { RouteStep, PoiMarker } from '../types';
import { POI_MARKERS } from '../data';

interface ScreenNavProps {
  onNavigate: (screen: number) => void;
  selectedDestination: PoiMarker | null;
}

type VehicleMode = 'walking' | 'bike' | 'car' | 'emergency';

interface VehicleModeConfig {
  id: VehicleMode;
  label: string;
  icon: React.ComponentType<any>;
  time: string;
  distance: string;
  safety: string;
  safetyColor: string;
  pathD: string;
  strokeColor: string;
  bypassBanner: string;
  arrowPositions: { x: number; y: number; rotate: number }[];
  steps: RouteStep[];
}

const VEHICLE_MODES: Record<VehicleMode, VehicleModeConfig> = {
  walking: {
    id: 'walking',
    label: 'Walking',
    icon: Footprints,
    time: '35 mins',
    distance: '1.8 km',
    safety: 'Grade A+ (Safe Walks)',
    safetyColor: 'text-emerald-400',
    pathD: 'M 200,280 C 200,220 120,200 150,150 C 180,100 240,80 300,40',
    strokeColor: '#22D3EE', // Cyan
    bypassBanner: 'Pedestrian Skywalk Priority: Routed via elevated walkways, avoiding ankle-deep pooling.',
    arrowPositions: [
      { x: 200, y: 260, rotate: 0 },
      { x: 170, y: 190, rotate: -45 },
      { x: 200, y: 110, rotate: 35 },
      { x: 270, y: 60, rotate: 60 }
    ],
    steps: [
      {
        instruction: 'Depart from 124 Main St - Enter elevated pedestrian skywalkway',
        distance: '0.1 km',
        icon: 'straight',
        isHazard: false
      },
      {
        instruction: 'AI WALK SAFE: Turn RIGHT onto Grand Ave. Avoid sewer-grate pooling zones.',
        distance: '0.9 km',
        icon: 'right',
        isHazard: false
      },
      {
        instruction: 'Cross Madison Pedestrian Overpass (Elevation: +16m - High Ground Barrier)',
        distance: '0.7 km',
        icon: 'straight',
        isHazard: true
      },
      {
        instruction: 'Arrive safely at Saint Jude Relief Shelter via wheelchair-accessible dry ramp',
        distance: '0.1 km',
        icon: 'straight',
        isHazard: false
      }
    ]
  },
  bike: {
    id: 'bike',
    label: 'Cycling',
    icon: Bike,
    time: '18 mins',
    distance: '1.9 km',
    safety: 'Grade B+ (Slippage Warning)',
    safetyColor: 'text-teal-400',
    pathD: 'M 200,280 C 180,240 110,180 170,120 C 200,80 260,60 300,40',
    strokeColor: '#10B981', // Emerald
    bypassBanner: 'Bicycle Path Safeguard: Prioritizes paved flood-barrier walls. Avoids canal trails.',
    arrowPositions: [
      { x: 190, y: 250, rotate: -15 },
      { x: 140, y: 170, rotate: -45 },
      { x: 195, y: 100, rotate: 45 },
      { x: 280, y: 50, rotate: 60 }
    ],
    steps: [
      {
        instruction: 'Depart 124 Main St - Ride in high-level dedicated cycle lane',
        distance: '0.2 km',
        icon: 'straight',
        isHazard: false
      },
      {
        instruction: 'AI CYCLING ROUTE: Turn RIGHT onto Grand Ave. Steer clear of curb-water currents.',
        distance: '1.0 km',
        icon: 'right',
        isHazard: true
      },
      {
        instruction: 'Dismount and push bike through Madison High Ridge dry scenic path',
        distance: '0.6 km',
        icon: 'straight',
        isHazard: false
      },
      {
        instruction: 'Arrive at Saint Jude Relief Shelter secure bicycle checkstation',
        distance: '0.1 km',
        icon: 'straight',
        isHazard: false
      }
    ]
  },
  car: {
    id: 'car',
    label: 'Car Mode',
    icon: Car,
    time: '12 mins',
    distance: '2.3 km',
    safety: 'Grade B (Clearance Check)',
    safetyColor: 'text-sky-400',
    pathD: 'M 200,280 C 200,200 130,140 180,80 C 200,50 250,40 300,40',
    strokeColor: '#3B82F6', // Blue
    bypassBanner: 'Clearance Mode active: Bypasses all underpasses.Madison high ground flyover cleared.',
    arrowPositions: [
      { x: 200, y: 250, rotate: 0 },
      { x: 160, y: 170, rotate: -45 },
      { x: 180, y: 90, rotate: 45 },
      { x: 250, y: 42, rotate: 90 }
    ],
    steps: [
      {
        instruction: 'Depart from 124 Main St - Proceed Northbound',
        distance: '0.1 km',
        icon: 'straight',
        isHazard: false
      },
      {
        instruction: 'AI CAR REROUTE: Turn RIGHT onto Grand Ave. Main St underpass flooded (45cm depth).',
        distance: '1.4 km',
        icon: 'right',
        isHazard: true
      },
      {
        instruction: 'Turn LEFT onto Madison Boulevard (+14m elevation flyover - fully passable for sedans)',
        distance: '0.7 km',
        icon: 'left',
        isHazard: false
      },
      {
        instruction: 'Arrive at Saint Jude Relief Shelter Southern Driveway Entrance',
        distance: '0.1 km',
        icon: 'straight',
        isHazard: false
      }
    ]
  },
  emergency: {
    id: 'emergency',
    label: 'Sirens / Rescue',
    icon: Siren,
    time: '6 mins',
    distance: '1.5 km',
    safety: 'Grade A (Priority Path)',
    safetyColor: 'text-amber-400',
    pathD: 'M 200,280 L 200,160 L 250,110 L 300,40',
    strokeColor: '#F59E0B', // Amber
    bypassBanner: 'Priority Response: SmartGate automated override activated. Bypasses civilian blocks.',
    arrowPositions: [
      { x: 200, y: 240, rotate: 0 },
      { x: 200, y: 160, rotate: 0 },
      { x: 240, y: 120, rotate: 45 },
      { x: 285, y: 55, rotate: 50 }
    ],
    steps: [
      {
        instruction: 'Depart from 124 Main St with active smart siren beacon',
        distance: '0.1 km',
        icon: 'straight',
        isHazard: false
      },
      {
        instruction: 'AI RESCUE CORRIDOR: Proceed straight past temporary road-block safety barrier',
        distance: '0.8 km',
        icon: 'straight',
        isHazard: false
      },
      {
        instruction: 'Mesh Broadcast Trigger: South Canal SmartGate lowered automatically. Proceed past canal.',
        distance: '0.5 km',
        icon: 'straight',
        isHazard: true
      },
      {
        instruction: 'Arrive immediately at Saint Jude Emergency Command Center Main Responder Gate',
        distance: '0.1 km',
        icon: 'straight',
        isHazard: false
      }
    ]
  }
};

export default function ScreenNav({ onNavigate, selectedDestination }: ScreenNavProps) {
  const [selectedMode, setSelectedMode] = useState<VehicleMode>('car');
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  
  const destination = selectedDestination || POI_MARKERS[1]; // Fallback to shelter
  const currentModeConfig = VEHICLE_MODES[selectedMode];

  // Auto-advance step simulation for visual premium feedback
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setCurrentStepIndex((prev) => (prev + 1) % currentModeConfig.steps.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isPlaying, currentModeConfig]);

  // Handle arrow position mapping smoothly
  const currentArrowPos = currentModeConfig.arrowPositions[currentStepIndex] || { x: 200, y: 250, rotate: 0 };

  return (
    <div className="relative flex flex-col h-full bg-slate-950 text-slate-100 overflow-hidden select-none">
      
      {/* Top GPS HUD & Mode Picker */}
      <div className="absolute top-4 inset-x-3 z-30 flex flex-col gap-2">
        {/* Navigation Status Overlay */}
        <div className="p-3 bg-slate-900/95 border border-slate-800 backdrop-blur-md rounded-xl shadow-xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 animate-pulse">
              <Navigation className="w-5 h-5 fill-cyan-400/20" />
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">
                AI GUIDED NAVIGATION
              </div>
              <div className="text-xs font-bold text-white max-w-[160px] truncate">
                To: {destination.name}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end shrink-0 pl-2">
            <div className="flex items-center gap-1 text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span className="text-xs font-bold">98% Safe</span>
            </div>
            <span className="text-[9px] text-slate-500 font-mono mt-0.5">High-Ground Route</span>
          </div>
        </div>

        {/* Vehicle Safety Mode Selector Tab-Bar */}
        <div className="grid grid-cols-4 gap-1 p-1 bg-slate-900/95 border border-slate-800/80 backdrop-blur-md rounded-xl shadow-lg">
          {(Object.keys(VEHICLE_MODES) as VehicleMode[]).map((modeKey) => {
            const config = VEHICLE_MODES[modeKey];
            const ModeIcon = config.icon;
            const isSelected = selectedMode === modeKey;
            return (
              <button
                key={modeKey}
                onClick={() => {
                  setSelectedMode(modeKey);
                  setCurrentStepIndex(0);
                }}
                className={`flex flex-col items-center gap-1 py-1.5 rounded-lg transition-all cursor-pointer ${
                  isSelected 
                    ? 'bg-cyan-500/15 border border-cyan-500/40 text-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.15)]' 
                    : 'text-slate-400 border border-transparent hover:text-slate-200'
                }`}
              >
                <ModeIcon className="w-4 h-4 shrink-0" />
                <span className="text-[8px] font-mono font-bold uppercase tracking-tight">{config.label.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>

        {/* Dynamic Warning Alert Bar (Updating based on active Mode) */}
        <div className="p-2 px-3 bg-rose-950/45 border border-rose-500/20 backdrop-blur-md rounded-xl flex items-center gap-2 text-[10px] text-rose-300 animate-pulse shadow-md">
          <BellRing className="w-3.5 h-3.5 shrink-0 text-rose-400" />
          <span className="font-sans leading-tight">
            <strong>{currentModeConfig.label} Guard:</strong> {currentModeConfig.bypassBanner}
          </span>
        </div>
      </div>

      {/* Navigation Map Interface (Upper 55%) */}
      <div className="relative flex-1 w-full bg-slate-950">
        
        {/* SVG Perspective Navigation Vector */}
        <svg 
          viewBox="0 0 400 300" 
          className="w-full h-full object-cover"
          style={{ background: '#020617' }}
        >
          <defs>
            <pattern id="nav-grid" width="25" height="25" patternUnits="userSpaceOnUse">
              <path d="M 25 0 L 0 0 0 25" fill="none" stroke="rgba(51, 65, 85, 0.15)" strokeWidth="0.5" />
            </pattern>
            <linearGradient id="neon-teal-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#00F2FF" />
              <stop offset="100%" stopColor="#3B82F6" />
            </linearGradient>
            <filter id="neon-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <rect width="100%" height="100%" fill="url(#nav-grid)" />

          {/* Flooded High-Risk areas on the perspective sides */}
          <path d="M -20,200 L 120,200 L 140,300 L -20,300 Z" fill="rgba(30, 58, 138, 0.45)" stroke="rgba(59, 130, 246, 0.3)" strokeWidth="1" />
          <text x="25" y="240" fill="rgba(96, 165, 250, 0.5)" fontSize="9" fontFamily="monospace" fontWeight="bold">FLOOD ZONE</text>
          
          {/* Elevation topography curves */}
          <path d="M 250,20 C 310,80 340,150 350,260" fill="none" stroke="rgba(16, 185, 129, 0.1)" strokeWidth="2" />
          <text x="290" y="80" fill="rgba(16, 185, 129, 0.3)" fontSize="8" fontFamily="monospace">ELEVATION +14M</text>

          {/* Perspective Roads lines */}
          {/* Main Road */}
          <path d="M 200,300 L 200,20" fill="none" stroke="rgba(71, 85, 105, 0.2)" strokeWidth="35" strokeLinecap="round" />
          <path d="M 200,300 L 200,20" fill="none" stroke="#334155" strokeWidth="2" strokeDasharray="10,8" />

          {/* Curved Route line dynamically changing based on selected vehicle mode */}
          <path 
            d={currentModeConfig.pathD} 
            fill="none" 
            stroke={currentModeConfig.strokeColor} 
            strokeWidth="8" 
            strokeLinecap="round"
            filter="url(#neon-glow)"
            className="animate-pulse"
            style={{ transition: 'all 800ms ease-in-out' }}
          />

          {/* Dynamic Navigation Arrow Marker */}
          <g 
            transform={`translate(${currentArrowPos.x}, ${currentArrowPos.y}) rotate(${currentArrowPos.rotate})`} 
            className="transition-all duration-[1200ms] ease-in-out"
          >
            {/* Glowing arrow aura with color matching active mode */}
            <polygon points="0,-18 10,8 -10,8" fill={currentModeConfig.strokeColor + '66'} filter="url(#neon-glow)" />
            <polygon points="0,-15 8,5 -8,5" fill={currentModeConfig.strokeColor} stroke="#FFFFFF" strokeWidth="1.5" />
          </g>

          {/* Destination Flag Marker */}
          <g transform="translate(300, 40)">
            <circle r="12" fill="rgba(16, 185, 129, 0.2)" stroke="#10B981" strokeWidth="1.5" className="animate-ping" />
            <circle r="7" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.5" />
            <path d="M 0,-3 L 2,0 L -2,0 Z" fill="#FFFFFF" />
          </g>
        </svg>

        {/* Small Compass Float */}
        <div className="absolute right-4 bottom-2 z-20 flex flex-col items-center justify-center w-8 h-8 rounded-full bg-slate-900/80 border border-slate-800 text-slate-300">
          <Compass className="w-4 h-4 text-cyan-400" />
        </div>

        {/* Play/Pause Simulator Control */}
        <button 
          onClick={() => setIsPlaying(!isPlaying)}
          className="absolute left-4 bottom-2 z-20 px-2.5 py-1 rounded bg-slate-900/90 border border-slate-800 text-[9px] font-mono font-bold text-slate-300 flex items-center gap-1 cursor-pointer"
        >
          <span className={`w-1.5 h-1.5 rounded-full ${isPlaying ? 'bg-cyan-400 animate-pulse' : 'bg-slate-500'}`} />
          {isPlaying ? 'PAUSE ROUTE SIM' : 'RESUME SIM'}
        </button>
      </div>

      {/* Floating Immediate SOS Trigger (Bottom Right of Map) */}
      <div className="absolute right-4 top-[54%] z-30">
        <button 
          onClick={() => onNavigate(5)}
          className="w-14 h-14 rounded-full bg-gradient-to-tr from-rose-600 to-red-500 flex flex-col items-center justify-center text-white border border-red-400/40 shadow-[0_4px_25px_rgba(239,68,68,0.5)] active:scale-95 transition-all animate-pulse"
        >
          <span className="text-[11px] font-black tracking-tighter uppercase font-sans">SOS</span>
          <span className="text-[6px] font-bold text-rose-200 uppercase tracking-widest font-mono">Rescue</span>
        </button>
      </div>

      {/* Navigation Detail Sheet (Bottom 42%) */}
      <div className="bg-slate-900 border-t border-slate-800 p-4 rounded-t-3xl z-20 flex flex-col shadow-[0_-8px_30px_rgba(0,0,0,0.5)] h-[42%] max-h-[290px]">
        
        {/* Navigation Info Stats (Time, Distance, Speed) */}
        <div className="grid grid-cols-3 gap-2 mb-3.5 font-sans shrink-0">
          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/40 text-center">
            <div className="text-[8px] font-mono text-slate-500 uppercase tracking-wider">Est. Duration</div>
            <div className="text-xs font-bold text-white mt-0.5 flex items-center justify-center gap-1">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              {currentModeConfig.time}
            </div>
          </div>
          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/40 text-center">
            <div className="text-[8px] font-mono text-slate-500 uppercase tracking-wider">Distance</div>
            <div className="text-xs font-bold text-white mt-0.5 flex items-center justify-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-cyan-400" />
              {currentModeConfig.distance}
            </div>
          </div>
          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/40 text-center">
            <div className="text-[8px] font-mono text-slate-500 uppercase tracking-wider">Safety Rating</div>
            <div className={`text-xs font-bold ${currentModeConfig.safetyColor} mt-0.5 flex items-center justify-center gap-0.5`}>
              <ShieldCheck className="w-3.5 h-3.5" />
              {currentModeConfig.safety.split(' ')[0]}
            </div>
          </div>
        </div>

        {/* Turn-by-Turn Card Ticker */}
        <div className="flex flex-col flex-1 overflow-y-auto pr-1">
          <div className="text-[9px] font-bold uppercase text-slate-400 mb-2 font-mono tracking-wider">
            {currentModeConfig.label} Navigation Steps
          </div>

          <div className="flex flex-col gap-2 pb-2">
            {currentModeConfig.steps.map((step, idx) => {
              const isCurrent = currentStepIndex === idx;
              return (
                <div 
                  key={idx}
                  onClick={() => setCurrentStepIndex(idx)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex justify-between items-center ${
                    isCurrent 
                      ? 'bg-cyan-950/20 border-cyan-500/40' 
                      : 'bg-slate-950/40 border-slate-800/40 opacity-55'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg text-xs ${
                      step.icon === 'right' 
                        ? 'bg-cyan-500/10 text-cyan-400' 
                        : step.icon === 'left' 
                        ? 'bg-blue-500/10 text-blue-400' 
                        : 'bg-slate-800 text-slate-300'
                    }`}>
                      {step.icon === 'right' && '➔'}
                      {step.icon === 'left' && '➔'}
                      {step.icon === 'straight' && '▲'}
                    </div>
                    <div>
                      <div className={`text-xs font-bold leading-tight ${isCurrent ? 'text-cyan-300' : 'text-slate-200'}`}>
                        {step.instruction}
                      </div>
                      <div className="text-[9px] text-slate-400 mt-0.5">Distance: {step.distance}</div>
                    </div>
                  </div>

                  {step.isHazard && (
                    <span className="text-[8px] font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded uppercase font-mono tracking-wide shrink-0 ml-2 animate-pulse">
                      Bypass
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
