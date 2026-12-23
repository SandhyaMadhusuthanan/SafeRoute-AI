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
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row overflow-x-hidden font-sans select-none antialiased">
      
      {/* LEFT/MAIN INTERACTIVE AREA: Dynamic smartphone mockup showcasing SafeRoute AI */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border-r border-slate-900 relative">
        {/* Subtle grid pattern behind mockup */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.06),transparent)] pointer-events-none" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />

        {/* Global Weather control widget above mockup */}
        <div className="mb-6 z-20 flex flex-col items-center w-full max-w-[345px]">
          <div className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-2.5">
            Smart City Simulator Panel
          </div>
          <div className="flex flex-col gap-2.5 w-full p-3 rounded-2xl bg-slate-900/90 border border-slate-800/80 backdrop-blur-md shadow-xl">
            {/* Weather State */}
            <div className="flex gap-1.5">
              <button
                onClick={() => setSeverity('sunny')}
                className={`flex-1 px-1 py-1 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${severity === 'sunny' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-400 hover:text-white bg-slate-950/40 border border-slate-800/50'}`}
              >
                <Sun className="w-3 h-3" />
                Sunny
              </button>
              <button
                onClick={() => setSeverity('rainy')}
                className={`flex-1 px-1 py-1 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${severity === 'rainy' ? 'bg-amber-500 text-white shadow-lg' : 'text-slate-400 hover:text-white bg-slate-950/40 border border-slate-800/50'}`}
              >
                <CloudRain className="w-3 h-3" />
                Rainy
              </button>
              <button
                onClick={() => setSeverity('severe')}
                className={`flex-1 px-1 py-1 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${severity === 'severe' ? 'bg-rose-600 text-white shadow-lg animate-pulse' : 'text-slate-400 hover:text-white bg-slate-950/40 border border-slate-800/50'}`}
              >
                <ShieldAlert className="w-3 h-3" />
                Severe
              </button>
            </div>

            {/* Region Selector */}
            <div className="border-t border-slate-800/60 pt-2 flex flex-col gap-1.5">
              <div className="flex justify-between items-center text-[8px] font-mono text-slate-400 px-0.5">
                <span>📍 MULTI-LANGUAGE REGION SIMULATOR</span>
                <span className="text-cyan-400 animate-pulse">ACTIVE GPS</span>
              </div>
              <div className="grid grid-cols-6 gap-1">
                {[
                  { key: 'chennai', name: 'Chennai', lang: 'Tamil', flag: '🇮🇳' },
                  { key: 'mumbai', name: 'Mumbai', lang: 'Marathi', flag: '🇮🇳' },
                  { key: 'kolkata', name: 'Kolkata', lang: 'Bengali', flag: '🇮🇳' },
                  { key: 'delhi', name: 'Delhi', lang: 'Hindi', flag: '🇮🇳' },
                  { key: 'kochi', name: 'Kochi', lang: 'Malylm', flag: '🇮🇳' },
                  { key: 'english', name: 'Global', lang: 'English', flag: '🌐' },
                ].map((reg) => (
                  <button
                    key={reg.key}
                    onClick={() => {
                      setCurrentRegion(reg.key as RegionKey);
                      setIsUserSafe(false); // Reset safe status to let user explore broadcasting from another city!
                    }}
                    className={`py-1 rounded border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${currentRegion === reg.key ? 'bg-blue-600 border-blue-500 text-white shadow-md shadow-blue-500/20' : 'bg-slate-950/60 border-slate-800/60 text-slate-400 hover:text-slate-200'}`}
                  >
                    <span className="text-[10px]">{reg.flag}</span>
                    <span className="text-[8px] font-bold truncate max-w-full leading-none">{reg.name}</span>
                    <span className="text-[6px] opacity-60 font-mono tracking-tighter">{reg.lang}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* HIGH RES SMARTPHONE WRAPPER */}
        <div className="relative w-[345px] h-[705px] rounded-[52px] bg-slate-900 p-3 border-[10px] border-slate-800 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8),0_0_0_1px_rgba(255,255,255,0.05),0_0_40px_rgba(59,130,246,0.1)] flex flex-col z-20">
          
          {/* Internal Mobile Phone Top Bezel / Notch */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-32 h-6 rounded-full bg-slate-950 flex items-center justify-between px-3 z-50 border border-white/5">
            <span className="w-2 h-2 rounded-full bg-blue-500/40 animate-pulse" />
            <div className="w-10 h-1 rounded-full bg-slate-800" />
            <span className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-800" />
          </div>

          {/* Internal Screen Area */}
          <div className="flex-1 rounded-[42px] overflow-hidden bg-slate-950 relative flex flex-col border border-white/5">
            
            {/* Status bar */}
            <div className="h-10 px-6 pt-2 flex justify-between items-end text-[10px] font-mono font-bold text-slate-300 z-40 bg-slate-950">
              <span>{currentTime}</span>
              <div className="flex items-center gap-1.5">
                <span className="text-[8px] bg-slate-900 px-1 py-0.2 rounded text-cyan-400 border border-cyan-400/20">5G Lidar</span>
                <span className="w-2.5 h-2.5 rounded-sm bg-slate-400/20 flex items-center justify-center text-[7px]">⚡</span>
                <div className="flex items-center gap-0.5">
                  <div className="w-5 h-2.5 rounded-sm border border-slate-400 p-0.5 flex items-center">
                    <div className="bg-emerald-400 h-full w-4/5 rounded-2xs" />
                  </div>
                </div>
              </div>
            </div>

            {/* Simulated Live Frame Content */}
            <div className="flex-1 relative overflow-hidden">
              {renderSmartphoneScreen()}
            </div>

            {/* Bottom Safe Indicator Stripe */}
            <div className="h-6 flex justify-center items-center bg-slate-950 z-40">
              <div className="w-28 h-1 rounded-full bg-slate-700/60" />
            </div>
          </div>
        </div>

        {/* Screen Selector Tab-Bar underneath phone mock */}
        <div className="mt-6 z-20 max-w-[500px] w-full flex flex-col items-center">
          <div className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-2.5">
            Screen Selection
          </div>
          <div className="grid grid-cols-6 gap-1 bg-slate-900/90 border border-slate-800 p-1.5 rounded-2xl w-full text-center">
            {[
              { id: 1, label: 'S1: HOME', icon: <Home className="w-3.5 h-3.5" /> },
              { id: 2, label: 'S2: MAP', icon: <Map className="w-3.5 h-3.5" /> },
              { id: 3, label: 'S3: NAV', icon: <Navigation className="w-3.5 h-3.5" /> },
              { id: 4, label: 'S4: LOG', icon: <AlertTriangle className="w-3.5 h-3.5" /> },
              { id: 5, label: 'S5: SOS', icon: <Flame className="w-3.5 h-3.5" /> },
              { id: 6, label: 'S6: IOT', icon: <Activity className="w-3.5 h-3.5" /> }
            ].map((btn) => (
              <button
                key={btn.id}
                onClick={() => setActiveScreen(btn.id)}
                className={`flex flex-col items-center gap-1 py-2 rounded-xl transition-all cursor-pointer ${activeScreen === btn.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}`}
              >
                {btn.icon}
                <span className="text-[8px] font-bold font-mono tracking-tighter">{btn.label}</span>
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* RIGHT SIDEBAR: Presentation & Business Pitch Deck for Judges / Investors */}
      <div className="w-full md:w-[450px] bg-slate-900 border-l border-slate-800 p-5 flex flex-col shrink-0 overflow-y-auto">
        
        {/* Pitch Branding */}
        <div className="mb-6 flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-500/20">
              <Award className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-tight text-white uppercase">SafeRoute AI</h2>
              <p className="text-[10px] text-slate-400 font-medium">Business Competition Pitch Suite</p>
            </div>
          </div>

          <span className="text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 px-2.5 py-1 rounded-full flex items-center gap-1.5 animate-pulse">
            ★ NATIONAL GRADE
          </span>
        </div>

        {/* Pitch Deck Sub-Navigation */}
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-950 rounded-xl mb-5">
          <button
            onClick={() => setPresentationTab('pitch')}
            className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${presentationTab === 'pitch' ? 'bg-slate-800 text-white border border-white/5' : 'text-slate-400 hover:text-slate-200'}`}
          >
            🚀 Pitch Deck
          </button>
          <button
            onClick={() => setPresentationTab('mesh')}
            className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${presentationTab === 'mesh' ? 'bg-slate-800 text-white border border-white/5' : 'text-slate-400 hover:text-slate-200'}`}
          >
            📡 Resilient Mesh
          </button>
          <button
            onClick={() => setPresentationTab('financials')}
            className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${presentationTab === 'financials' ? 'bg-slate-800 text-white border border-white/5' : 'text-slate-400 hover:text-slate-200'}`}
          >
            📊 Financial Model
          </button>
          <button
            onClick={() => setPresentationTab('prompts')}
            className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${presentationTab === 'prompts' ? 'bg-slate-800 text-white border border-white/5' : 'text-slate-400 hover:text-slate-200'}`}
          >
            🎨 Art Prompts
          </button>
        </div>

        {/* CONTENT TABS */}
        
        {/* TAB 1: PITCH DECK SLIDE OUTLINE */}
        {presentationTab === 'pitch' && (
          <div className="flex flex-col gap-4 animate-fade-in">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest font-mono">
              Investor Presentation Slides
            </h3>

            <div className="flex flex-col gap-3">
              {[
                {
                  num: '01',
                  title: 'The Disaster Blindspot',
                  desc: 'Traditional city maps assume dry streets. When heavy rain starts, current navigation networks direct citizens into submerged flood-traps, causing vehicle losses and emergency blockades.'
                },
                {
                  num: '02',
                  title: 'The SafeRoute System',
                  desc: 'SafeRoute AI combines high-fidelity Digital Elevation Models (DEM) with live mesh-networking IoT solar depth sensors to forecast water levels up to 12 hours dynamically.'
                },
                {
                  num: '03',
                  title: 'Decentralized Edge Mesh',
                  desc: 'In extreme situations where cellular networks crash, SafeRoute beacons act as peer-to-peer Wi-Fi stations to keep emergency evacuation navigation fully accessible offline.'
                },
                {
                  num: '04',
                  title: 'Crowd-LiDAR Incident Mapping',
                  desc: 'Citizens use our gesture-safe live reporting to alert the grid. The app utilizes native camera LiDAR algorithms to automatically estimate water depth, validating crowd inputs.'
                },
                {
                  num: '05',
                  title: 'Value Proposition & TAM',
                  desc: 'A scalable SaaS platform for municipal smart-cities and insurance giants. TAM of $14.2 Billion globally with a modern B2G subscription model for early integration.'
                }
              ].map((slide) => (
                <div key={slide.num} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80 flex gap-3 hover:border-slate-700 transition-all">
                  <span className="text-xl font-mono font-black text-blue-500 shrink-0">{slide.num}</span>
                  <div>
                    <h4 className="text-xs font-bold text-white leading-snug">{slide.title}</h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed mt-1">{slide.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: RESILIENT OFFLINE MESH & SMS */}
        {presentationTab === 'mesh' && (
          <div className="flex flex-col gap-4 animate-fade-in text-slate-200">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest font-mono">
              Offline Mesh & Multi-Layer System
            </h3>

            <div className="p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/20">
              <h4 className="text-xs font-bold text-amber-400 mb-1">💡 The Resiliency Value Proposition</h4>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                During extreme floods, cyclones, or power surges, standard cellular towers are the first infrastructure elements to fail. SafeRoute AI deploys a zero-trust multi-layer routing architecture to guarantee emergency services stay fully available.
              </p>
            </div>

            {/* Levels stack */}
            <div className="flex flex-col gap-2.5">
              <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest">
                5-Layer Communication Net
              </span>
              {[
                { level: 'Level 1', name: 'Standard Internet', badge: 'Broadband/Fiber', desc: 'Primary fast transit route for updates and 3D topographic live maps.' },
                { level: 'Level 2', name: 'Mobile Cellular Data', badge: '5G/4G LTE', desc: 'Fast client-side telemetry ingestion & sensor syncing under normal operation.' },
                { level: 'Level 3', name: 'Offline Cellular SMS', badge: 'GSM / SMS Alerts', desc: 'Alert broadcasts and key-value reporting for non-smartphone feature phones and button phone users.' },
                { level: 'Level 4', name: 'Peer-to-Peer Mesh Network', badge: 'Wi-Fi Direct / BLE', desc: 'Smartphones and solar beacons chain together peer-to-peer to bounce SOS signals out of zero-coverage areas.' },
                { level: 'Level 5', name: 'LoRa Emergency Network', badge: 'Sub-GHz RF Long-Range', desc: 'Low-power, multi-kilometer radio transceivers deployed at schools and shelters to bridge critical nodes over vast distances.' }
              ].map((item, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex flex-col gap-1 hover:border-slate-700 transition-all">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="font-bold text-cyan-400">{item.level} — {item.name}</span>
                    <span className="px-1.5 py-0.2 rounded bg-slate-900 border border-slate-800 text-slate-400 text-[8px] uppercase">{item.badge}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-normal">{item.desc}</p>
                </div>
              ))}
            </div>

            {/* Feature phone inclusion card */}
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex gap-3">
              <div className="p-2 rounded-lg bg-teal-500/10 border border-teal-500/20 text-teal-400 shrink-0 self-start">
                <MessageSquare className="w-4 h-4 text-teal-400" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Feature Phone Inclusivity</h4>
                <p className="text-[10px] text-slate-400 leading-relaxed mt-1">
                  By assigning custom single-word commands like <span className="font-mono text-amber-400 font-bold">FLOOD</span>, <span className="font-mono text-amber-400 font-bold">SOS</span>, <span className="font-mono text-amber-400 font-bold">MEDICAL</span>, and <span className="font-mono text-amber-400 font-bold">RESCUE</span>, users with legacy button phones can broadcast coordinates simply and be tracked instantly.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: FINANCIAL MODEL TABLE */}
        {presentationTab === 'financials' && (
          <div className="flex flex-col gap-4 animate-fade-in">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest font-mono">
                Hardware & SaaS Unit Economics
              </h3>
              <DollarSign className="w-4 h-4 text-emerald-400" />
            </div>

            {/* IoT Sensor cost sheet */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80">
              <div className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-2">
                IoT Node Component cost breakdown
              </div>
              <div className="flex flex-col gap-2 text-xs font-sans">
                <div className="flex justify-between items-center py-1 border-b border-slate-900">
                  <span className="text-slate-400">Solar Panel & Battery Pack</span>
                  <span className="font-mono font-semibold text-white">$14.50</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-900">
                  <span className="text-slate-400">Water Depth Spectrometer</span>
                  <span className="font-mono font-semibold text-white">$18.00</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-900">
                  <span className="text-slate-400">Lora/Mesh Wi-Fi Radio</span>
                  <span className="font-mono font-semibold text-white">$9.50</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-slate-400 font-bold text-teal-400">Total Hardware Unit Cost</span>
                  <span className="font-mono font-bold text-emerald-400">$42.00</span>
                </div>
              </div>
            </div>

            {/* Financial Projections chart */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80">
              <div className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-2">
                3-Year Fiscal Forecast Summary
              </div>
              <div className="flex flex-col gap-2 text-xs font-sans">
                <div className="flex justify-between items-center py-1 border-b border-slate-900">
                  <span className="text-slate-400">Year 1 R&D (10 Municipalities)</span>
                  <span className="font-mono text-white">$142,000</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-900">
                  <span className="text-slate-400">Year 2 Expansion (SaaS licensing)</span>
                  <span className="font-mono text-white">$680,000</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-slate-400 font-bold text-cyan-400">Year 3 Projected Net Revenue</span>
                  <span className="font-mono font-bold text-emerald-400">$2.40 Million</span>
                </div>
              </div>
            </div>

            {/* Competitive advantages info */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80">
              <div className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                Key Competitive Advantage
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                Unlike general routing databases (Google Maps / Waze) which require functional cell tower backhauls, our dual-channel mesh keeps local communities safe entirely off-grid during hyper-critical storm surge situations.
              </p>
            </div>
          </div>
        )}

        {/* TAB 3: ART GENERATION PROMPTS (High-quality copier) */}
        {presentationTab === 'prompts' && (
          <div className="flex flex-col gap-4 animate-fade-in">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest font-mono">
                Judge Mockup Prompts
              </h3>
              <Copy className="w-4 h-4 text-slate-400" />
            </div>
            
            <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
              Copy these custom-engineered Midjourney / DALL-E 3 prompts to immediately generate stunning 4K screen mockups to enrich your pitch deck slide assets!
            </p>

            <div className="flex flex-col gap-3">
              {AI_PROMPTS.map((item) => (
                <div key={item.id} className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex flex-col justify-between hover:border-slate-700 transition-all">
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-bold text-white font-mono leading-tight">{item.title}</span>
                    <button
                      onClick={() => handleCopyPrompt(item.prompt, item.id)}
                      className="text-slate-400 hover:text-white p-1 rounded hover:bg-white/5 active:scale-90 transition-all shrink-0 cursor-pointer"
                    >
                      {copiedPromptId === item.id ? (
                        <span className="text-[9px] text-emerald-400 font-bold flex items-center gap-1">
                          <Check className="w-3 h-3 text-emerald-400" />
                          Copied!
                        </span>
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                  
                  <p className="text-[10px] text-slate-400 mt-2 font-serif italic line-clamp-3 leading-relaxed">
                    "{item.prompt}"
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer info about SafeRoute AI */}
        <div className="mt-auto border-t border-slate-800 pt-4 flex justify-between items-center text-[10px] font-mono text-slate-500">
          <span>SafeRoute AI Prototype v2.4</span>
          <span>© 2026 Emergency Tech</span>
        </div>

      </div>

    </div>
  );
}
