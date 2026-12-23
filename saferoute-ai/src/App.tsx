import React, { useState, useEffect } from 'react';
import { 
  Home, Map, Compass, Navigation, AlertTriangle, ShieldAlert, Activity, Users, Flame, 
  Smartphone, Award, DollarSign, Cpu, Copy, Check, CloudRain, Sun, Play, Pause, RefreshCw, Layers, MessageSquare,
  ShieldCheck, MapPin, Radio, Heart, BellRing, Share2
} from 'lucide-react';
import { IncidentReport, SensorNode, PoiMarker, FamilyMember } from './types';
import { INITIAL_REPORTS, INITIAL_SENSORS, POI_MARKERS, FAMILY_MEMBERS } from './data';
import { REGION_TRANSLATIONS, RegionKey } from './translations';

import ScreenHome from './components/ScreenHome';
import ScreenMap from './components/ScreenMap';
import ScreenNav from './components/ScreenNav';
import ScreenReport from './components/ScreenReport';
import ScreenSOS from './components/ScreenSOS';
import ScreenCommunity from './components/ScreenCommunity';

export default function App() {
  // Mobile UI States
  const [activeScreen, setActiveScreen] = useState<number>(1);
  const [severity, setSeverity] = useState<'sunny' | 'rainy' | 'severe'>('rainy');
  const [activeReports, setActiveReports] = useState<IncidentReport[]>(INITIAL_REPORTS);
  const [sensors, setSensors] = useState<SensorNode[]>(INITIAL_SENSORS);
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>(FAMILY_MEMBERS);
  const [selectedDestination, setSelectedDestination] = useState<PoiMarker | null>(POI_MARKERS[1]);
  
  // Localization & Safety States
  const [currentRegion, setCurrentRegion] = useState<RegionKey>('chennai');
  const [isUserSafe, setIsUserSafe] = useState<boolean>(false);
  const [isBroadcastingSafe, setIsBroadcastingSafe] = useState<boolean>(false);
  const [safeSubscribersCount, setSafeSubscribersCount] = useState<number>(441);
  
  // Showcase States
  const [presentationTab, setPresentationTab] = useState<'pitch' | 'mesh' | 'financials' | 'prompts'>('pitch');
  const [copiedPromptId, setCopiedPromptId] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<string>('09:41');

  // Realistic Smartphone clock ticking
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12;
      setCurrentTime(`${hours}:${minutes} ${ampm}`);
    };
    updateClock();
    const interval = setInterval(updateClock, 10000);
    return () => clearInterval(interval);
  }, []);

  // Sync state helpers
  const handleAddReport = (newReport: IncidentReport) => {
    setActiveReports((prev) => [newReport, ...prev]);
  };

  const handleUpvoteReport = (id: string) => {
    setActiveReports((prev) => 
      prev.map((rep) => rep.id === id ? { ...rep, upvotes: rep.upvotes + 1 } : rep)
    );
  };

  const handleToggleFamilyStatus = (id: string) => {
    const statusCycle: ('safe' | 'transit' | 'danger')[] = ['safe', 'transit', 'danger'];
    setFamilyMembers((prev) => 
      prev.map((member) => {
        if (member.id === id) {
          const nextIndex = (statusCycle.indexOf(member.status) + 1) % statusCycle.length;
          const nextStatus = statusCycle[nextIndex];
          
          let nextLocation = member.location;
          if (nextStatus === 'safe') nextLocation = 'St. Jude Shelter (High Ground)';
          if (nextStatus === 'transit') nextLocation = 'Rerouting with SafeRoute Guidance';
          if (nextStatus === 'danger') nextLocation = 'Impassable Flooded Intersection';

          return {
            ...member,
            status: nextStatus,
            location: nextLocation
          };
        }
        return member;
      })
    );
  };

  const handlePingSensor = (id: string) => {
    setSensors((prev) => 
      prev.map((sensor) => {
        if (sensor.id === id) {
          // Temporarily bump level to simulate mesh response
          const newHistory = [...sensor.history.slice(1), sensor.waterLevel + 0.1];
          return {
            ...sensor,
            battery: Math.min(100, sensor.battery + 2),
            history: newHistory,
            waterLevel: Number((sensor.waterLevel + 0.05).toFixed(2))
          };
        }
        return sensor;
      })
    );
  };

  // Prompts for Copier
  const AI_PROMPTS = [
    {
      id: 'screen1',
      title: 'Screen 1 – Home Dashboard Prompt',
      prompt: "Mobile App UI/UX design, Screen 1 - Home Dashboard for 'SafeRoute AI' disaster management platform. Futuristic dark mode interface with deep navy backdrop. Large glassmorphism card titled 'Flood Risk Summary' containing elegant 3D wave telemetry, glow-in-the-dark warning indicators. Command center grid buttons in glowing neon blue, electric orange, and pulsing emergency red. Microscopic rain droplets overlaying frosted glass elements, high-resolution smartphone mockup, premium, 8k quality, professional pitch-deck visual style --v 6.0"
    },
    {
      id: 'screen2',
      title: 'Screen 2 – Live Flood Map Prompt',
      prompt: "Mobile App UI, Live 3D Topographic City Map for 'SafeRoute AI', dark-themed grid with roads represented as glowing fiber optic lines. Green for clear, yellow for puddling, and pulsing bright red for impassable closed avenues. Translucent neon-blue overlay indicating Digital Elevation Model flood risk zones with high contrast. Shiny navigation tabs reading Sunny Mode, Rainy Season, and SEVERE. Futuristic glass-panel widgets with floating hospitals, shelters, and water source icons, 4k resolution, military-grade interface design"
    },
    {
      id: 'screen3',
      title: 'Screen 3 – Safe Route Navigation Prompt',
      prompt: "Mobile App UI/UX, Guardian Navigation Screen, vertical split UI with 70% immersive 3D perspective city map and 30% floating frosted glass route details box. A neon cyan trajectory path curves masterfully around dark blue topographic flood polygons. Floating red bubble alert with warning sign reading 'Rerouting: Bridge flooding detected by sensor #402'. Estimated travel times, glowing emergency SOS floating action button on bottom, sleek, Apple-style premium aesthetics, extremely detailed"
    },
    {
      id: 'screen4',
      title: 'Screen 4 – Report Incident Prompt',
      prompt: "Mobile App UI, Incident Reporting Form, gesture-based high-stress interactive interface. Clean layout of 3D modern icons: Flooded Road, Blockage, Fallen Tree, Power Outage, Water Contamination. Live camera preview block enclosed in a dynamic cyan-glowing LIDAR target tracking layout estimating water level height. Glowing slide-to-send broadcast button at the bottom using a warning orange-to-amber gradient, extremely intuitive, high contrast"
    },
    {
      id: 'screen5',
      title: 'Screen 5 – SOS Emergency Center Prompt',
      prompt: "Mobile App UI, Premium Futuristic SOS Emergency Panel for disaster response. Massive, breathing ruby-red circular SOS button at the center with outer pulse ripples and a 5-second glowing circular countdown ring. Text stating 'Broadcasting Live Location to Rescue Team Alpha'. Interactive dashboard showing nearby rescue squads, physical siren/beacon haptic switches, family member geofencing indicators, hyper-secure and reassuring interface"
    },
    {
      id: 'screen6',
      title: 'Screen 6 – Community & Sensor Network Prompt',
      prompt: "Mobile App UI, Smart City IoT Disaster Management Dashboard. Multi-panel technical layout detailing solar-powered flood telemetry nodes. Grids with online green indicators, low-battery warning yellow panels, and water-submerged offline red icons. Minimalist gradient line-charts depicting river water level trends and rain accumulations (mm/hr). High-contrast blueprint color-theme, clean monospaced typography, suitable for governmental presentations and investors"
    }
  ];

  const handleCopyPrompt = (promptText: string, promptId: string) => {
    navigator.clipboard.writeText(promptText);
    setCopiedPromptId(promptId);
    setTimeout(() => setCopiedPromptId(null), 2500);
  };

  // Render proper screen inside smartphone
  const renderSmartphoneScreen = () => {
    switch (activeScreen) {
      case 1:
        return (
          <ScreenHome 
            onNavigate={setActiveScreen} 
            severity={severity} 
            activeReportsCount={activeReports.length}
            onTriggerSOSDirectly={() => { setActiveScreen(5); }}
            currentRegion={currentRegion}
            isUserSafe={isUserSafe}
            onSetUserSafe={setIsUserSafe}
            isBroadcastingSafe={isBroadcastingSafe}
            setIsBroadcastingSafe={setIsBroadcastingSafe}
          />
        );
      case 2:
        return (
          <ScreenMap 
            severity={severity} 
            setSeverity={setSeverity} 
            activeReports={activeReports} 
            onNavigate={setActiveScreen}
            onSetSelectedDestination={setSelectedDestination}
          />
        );
      case 3:
        return (
          <ScreenNav 
            onNavigate={setActiveScreen} 
            selectedDestination={selectedDestination}
          />
        );
      case 4:
        return (
          <ScreenReport 
            onAddReport={handleAddReport} 
            activeReports={activeReports}
            onUpvoteReport={handleUpvoteReport}
          />
        );
      case 5:
        return (
          <ScreenSOS 
            onNavigate={setActiveScreen} 
            familyMembers={familyMembers}
            onToggleFamilyStatus={handleToggleFamilyStatus}
            currentRegion={currentRegion}
            isUserSafe={isUserSafe}
            onSetUserSafe={setIsUserSafe}
            isBroadcastingSafe={isBroadcastingSafe}
            setIsBroadcastingSafe={setIsBroadcastingSafe}
            severity={severity}
            onAddFamilyMember={(member) => setFamilyMembers((prev) => [...prev, member])}
          />
        );
      case 6:
        return (
          <ScreenCommunity 
            sensors={sensors}
            onTriggerMaintenance={handlePingSensor}
          />
        );
      default:
        return <div className="p-4 text-center">Screen Not Found</div>;
    }
  };


  return (
    <main className="saferoute-app min-h-[100dvh] w-full bg-slate-950 text-slate-100 antialiased">
      <div className="app-shell mx-auto flex min-h-[100dvh] w-full max-w-[520px] flex-col overflow-hidden bg-slate-950">
        {/* Compact app header: no desktop pitch panel or fake phone frame */}
        <header className="app-header z-20 shrink-0 border-b border-slate-800/80 bg-slate-950/95 px-3 pb-3 pt-[max(env(safe-area-inset-top),12px)]">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-500/20">
                <ShieldCheck className="h-5 w-5 text-white" />
              </div>
              <div className="min-w-0">
                <h1 className="truncate text-sm font-extrabold tracking-tight text-white">SafeRoute AI</h1>
                <p className="text-[10px] text-slate-400">Predict. Protect. Navigate.</p>
              </div>
            </div>
            <span className="shrink-0 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-2 py-1 text-[9px] font-mono font-bold text-cyan-300">
              {currentTime}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5" aria-label="Weather simulation">
            <button
              type="button"
              onClick={() => setSeverity('sunny')}
              aria-pressed={severity === 'sunny'}
              className={`flex min-h-10 items-center justify-center gap-1 rounded-lg px-2 py-2 text-[11px] font-bold transition-colors ${severity === 'sunny' ? 'bg-emerald-600 text-white' : 'border border-slate-800 bg-slate-900 text-slate-400'}`}
            >
              <Sun className="h-3.5 w-3.5" /> Sunny
            </button>
            <button
              type="button"
              onClick={() => setSeverity('rainy')}
              aria-pressed={severity === 'rainy'}
              className={`flex min-h-10 items-center justify-center gap-1 rounded-lg px-2 py-2 text-[11px] font-bold transition-colors ${severity === 'rainy' ? 'bg-amber-500 text-white' : 'border border-slate-800 bg-slate-900 text-slate-400'}`}
            >
              <CloudRain className="h-3.5 w-3.5" /> Rainy
            </button>
            <button
              type="button"
              onClick={() => setSeverity('severe')}
              aria-pressed={severity === 'severe'}
              className={`flex min-h-10 items-center justify-center gap-1 rounded-lg px-2 py-2 text-[11px] font-bold transition-colors ${severity === 'severe' ? 'bg-rose-600 text-white' : 'border border-slate-800 bg-slate-900 text-slate-400'}`}
            >
              <ShieldAlert className="h-3.5 w-3.5" /> Severe
            </button>
          </div>

          <div className="mt-3">
            <div className="mb-1.5 flex items-center justify-between gap-2 text-[9px] font-mono uppercase tracking-wide text-slate-500">
              <span>Region & language</span>
              <span className="shrink-0 text-cyan-400">GPS demo</span>
            </div>
            <div className="region-scroller flex gap-1.5 overflow-x-auto pb-1">
              {[
                { key: 'chennai', name: 'Chennai', lang: 'Tamil' },
                { key: 'mumbai', name: 'Mumbai', lang: 'Marathi' },
                { key: 'kolkata', name: 'Kolkata', lang: 'Bengali' },
                { key: 'delhi', name: 'Delhi', lang: 'Hindi' },
                { key: 'kochi', name: 'Kochi', lang: 'Malayalam' },
                { key: 'english', name: 'Global', lang: 'English' },
              ].map((reg) => (
                <button
                  key={reg.key}
                  type="button"
                  onClick={() => {
                    setCurrentRegion(reg.key as RegionKey);
                    setIsUserSafe(false);
                  }}
                  aria-pressed={currentRegion === reg.key}
                  className={`flex min-w-[66px] shrink-0 flex-col items-center justify-center rounded-lg border px-2 py-1.5 text-center ${currentRegion === reg.key ? 'border-blue-500 bg-blue-600 text-white' : 'border-slate-800 bg-slate-900 text-slate-400'}`}
                >
                  <span className="text-[10px] font-bold">{reg.name}</span>
                  <span className="text-[8px] opacity-70">{reg.lang}</span>
                </button>
              ))}
            </div>
          </div>
        </header>

        {/* The selected feature occupies the available phone viewport */}
        <section className="app-content min-h-0 flex-1 overflow-y-auto overscroll-contain" aria-live="polite">
          {renderSmartphoneScreen()}
        </section>

        {/* Thumb-friendly navigation, with safe-area padding for iPhones */}
        <nav className="app-bottom-nav z-30 grid shrink-0 grid-cols-6 gap-1 border-t border-slate-800 bg-slate-950/98 px-1.5 pb-[max(env(safe-area-inset-bottom),8px)] pt-2" aria-label="Main navigation">
          {[
            { id: 1, label: 'Home', icon: <Home className="h-4 w-4" /> },
            { id: 2, label: 'Map', icon: <Map className="h-4 w-4" /> },
            { id: 3, label: 'Route', icon: <Navigation className="h-4 w-4" /> },
            { id: 4, label: 'Report', icon: <AlertTriangle className="h-4 w-4" /> },
            { id: 5, label: 'SOS', icon: <Flame className="h-4 w-4" /> },
            { id: 6, label: 'Sensors', icon: <Activity className="h-4 w-4" /> },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveScreen(item.id)}
              aria-label={item.label}
              aria-current={activeScreen === item.id ? 'page' : undefined}
              className={`flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-0.5 py-1 text-[9px] font-bold transition-colors ${activeScreen === item.id ? 'bg-blue-600 text-white' : 'text-slate-400 active:bg-slate-800'}`}
            >
              {item.icon}
              <span className="max-w-full truncate">{item.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </main>
  );
}
