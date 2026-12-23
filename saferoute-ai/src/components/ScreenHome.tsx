import React, { useEffect, useRef, useState } from 'react';
import { 
  ShieldAlert, Navigation, MapPin, AlertTriangle, Users, Flame, Heart, CloudRain, 
  Droplets, ArrowUpRight, Activity, ShieldCheck, Radio, Share2, HeartHandshake, CheckCircle2 
} from 'lucide-react';
import { IncidentReport } from '../types';
import { REGION_TRANSLATIONS, RegionKey } from '../translations';

interface ScreenHomeProps {
  onNavigate: (screen: number) => void;
  severity: 'sunny' | 'rainy' | 'severe';
  activeReportsCount: number;
  onTriggerSOSDirectly: () => void;
  currentRegion: RegionKey;
  isUserSafe: boolean;
  onSetUserSafe: (safe: boolean) => void;
  isBroadcastingSafe: boolean;
  setIsBroadcastingSafe: (broadcasting: boolean) => void;
}

export default function ScreenHome({ 
  onNavigate, 
  severity, 
  activeReportsCount, 
  onTriggerSOSDirectly,
  currentRegion,
  isUserSafe,
  onSetUserSafe,
  isBroadcastingSafe,
  setIsBroadcastingSafe
}: ScreenHomeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [broadcastStep, setBroadcastStep] = useState<number>(0);
  const [broadcastLog, setBroadcastLog] = useState<string>('');

  // Handle Safe Broadcast multi-step simulation
  useEffect(() => {
    if (isBroadcastingSafe) {
      setBroadcastStep(1);
      setBroadcastLog('Pinging smart coordinates & resolving GPS...');
      
      const t1 = setTimeout(() => {
        setBroadcastStep(2);
        setBroadcastLog('Relaying to 5 Family Circle members (L4 Mesh)...');
      }, 900);

      const t2 = setTimeout(() => {
        setBroadcastStep(3);
        setBroadcastLog('Notifying 441 nearest App Subscribers via SMS...');
      }, 1800);

      const t3 = setTimeout(() => {
        setBroadcastStep(4);
        setBroadcastLog('Acknowledged! App team, family, & subscribers notified.');
        onSetUserSafe(true);
        setIsBroadcastingSafe(false);
      }, 2800);

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
      };
    }
  }, [isBroadcastingSafe]);

  // Background particle rain effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || 360);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 640);

    // Re-adjust on resize
    const resizeObserver = new ResizeObserver(() => {
      if (canvas && canvas.parentElement) {
        width = canvas.width = canvas.parentElement.clientWidth || 360;
        height = canvas.height = canvas.parentElement.clientHeight || 640;
      }
    });
    if (canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }

    interface Drop {
      x: number;
      y: number;
      length: number;
      speed: number;
      opacity: number;
    }

    const drops: Drop[] = [];
    const maxDrops = severity === 'sunny' ? 0 : severity === 'rainy' ? 60 : 150;

    for (let i = 0; i < maxDrops; i++) {
      drops.push({
        x: Math.random() * width,
        y: Math.random() * height - height,
        length: Math.random() * 15 + 8,
        speed: Math.random() * 8 + 6,
        opacity: Math.random() * 0.4 + 0.1,
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      if (severity === 'sunny') return;

      ctx.strokeStyle = severity === 'severe' ? 'rgba(56, 189, 248, 0.5)' : 'rgba(14, 116, 144, 0.3)';
      ctx.lineWidth = severity === 'severe' ? 1.5 : 1;
      
      for (let i = 0; i < drops.length; i++) {
        const drop = drops[i];
        ctx.beginPath();
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x + (severity === 'severe' ? -1 : 0), drop.y + drop.length);
        ctx.stroke();

        // Update position
        drop.y += drop.speed;
        // Light wind drift in severe mode
        if (severity === 'severe') {
          drop.x -= 0.5;
        }

        // Reset if off bottom
        if (drop.y > height) {
          drop.y = -drop.length;
          drop.x = Math.random() * width;
        }
      }
      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
    };
  }, [severity]);

  const getAlertDetails = () => {
    switch (severity) {
      case 'sunny':
        return {
          title: 'All Systems Normal',
          desc: 'No active flooding warnings in your metro region today.',
          color: 'border-emerald-500/30 bg-emerald-950/20 text-emerald-400',
          badge: 'bg-emerald-500/10 text-emerald-400',
          icon: <Activity className="w-5 h-5 text-emerald-400" />
        };
      case 'rainy':
        return {
          title: 'Flooding Advisory Active',
          desc: 'Elevated accumulation in low-lying roads. Drive with caution.',
          color: 'border-amber-500/30 bg-amber-950/20 text-amber-400',
          badge: 'bg-amber-500/10 text-amber-400',
          icon: <AlertTriangle className="w-5 h-5 text-amber-400 animate-pulse" />
        };
      case 'severe':
        return {
          title: 'RED ALERT: SEVERE FLOODING',
          desc: 'Extreme rainfall. High-risk zones active. Evacuate if advised!',
          color: 'border-rose-500/40 bg-rose-950/30 text-rose-400',
          badge: 'bg-rose-500/25 text-rose-400 animate-ping',
          icon: <ShieldAlert className="w-5 h-5 text-rose-400 animate-bounce" />
        };
    }
  };

  const alertDetails = getAlertDetails();

  return (
    <div className="relative flex flex-col h-full bg-slate-950 text-slate-100 font-sans overflow-y-auto overflow-x-hidden select-none pb-6">
      {/* Dynamic Rain Overlay Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-10" />

      {/* Top Ambient Glow */}
      <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-blue-900/20 to-transparent pointer-events-none" />

      {/* Hero Header */}
      <div className="px-5 pt-8 pb-3 z-20 flex flex-col">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/30 shadow-[0_0_12px_rgba(59,130,246,0.3)]">
              <ShieldAlert className="w-4 h-4 text-blue-400" />
              <span className="absolute top-0 right-0 w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
                SafeRoute <span className="text-blue-400">AI</span>
              </h1>
              <p className="text-[10px] text-slate-400 tracking-widest uppercase font-semibold">
                Predict. Protect. Navigate.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-900/60 border border-slate-800 backdrop-blur-md">
            <span className={`w-2 h-2 rounded-full ${severity === 'sunny' ? 'bg-emerald-400' : severity === 'rainy' ? 'bg-amber-400' : 'bg-red-500 animate-pulse'}`} />
            <span className="text-[10px] font-mono font-medium text-slate-300">
              {severity === 'sunny' ? 'NORMAL' : severity === 'rainy' ? 'RAIN ADVISORY' : 'SEVERE CRISIS'}
            </span>
          </div>
        </div>
      </div>

      {/* Auto-Detected Regional Node GPS bar */}
      <div className="mx-5 mb-3 z-20 p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 backdrop-blur-md flex items-center justify-between text-[11px]">
        <div className="flex items-center gap-2">
          <span className="text-base">📍</span>
          <div>
            <div className="font-bold text-white flex items-center gap-1">
              <span>{REGION_TRANSLATIONS[currentRegion].regionName}, {REGION_TRANSLATIONS[currentRegion].stateName}</span>
              <span className="text-[8px] font-mono text-cyan-400 bg-cyan-950/60 px-1 rounded border border-cyan-800/30">Auto GPS</span>
            </div>
            <div className="text-[9px] text-slate-400 font-mono">
              Interface: <span className="text-blue-300 font-bold">{REGION_TRANSLATIONS[currentRegion].langName} + English</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[8px] font-mono text-emerald-400 font-bold uppercase tracking-widest animate-pulse">● MESH READY</span>
          <span className="text-[7px] text-slate-500 font-mono mt-0.5">Dual-Lang HUD</span>
        </div>
      </div>

      {/* "I'm SAFE" Broadcast Center Widget */}
      <div className="mx-5 mb-4 z-20 p-3.5 rounded-2xl bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-emerald-500/20 shadow-xl flex flex-col relative overflow-hidden">
        <div className="absolute inset-0 bg-emerald-500/[0.01] pointer-events-none" />
        
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <HeartHandshake className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-sans">
                {REGION_TRANSLATIONS[currentRegion].imSafeBtn}
              </h3>
              <p className="text-[9px] text-slate-400">Broadcasting location to all channels</p>
            </div>
          </div>
          
          {isUserSafe ? (
            <span className="text-[8px] font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 animate-pulse" />
              SAFE SECURED
            </span>
          ) : isBroadcastingSafe ? (
            <span className="text-[8px] font-mono bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded-full font-bold flex items-center gap-1 animate-pulse">
              <Radio className="w-3 h-3 animate-spin" />
              SENDING...
            </span>
          ) : (
            <span className="text-[8px] font-mono bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded-md">
              OFFLINE
            </span>
          )}
        </div>

        {isBroadcastingSafe ? (
          <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 mb-1 flex flex-col gap-1.5">
            <div className="flex justify-between items-center text-[9px] font-mono">
              <span className="text-amber-400 font-bold uppercase tracking-wider">Relaying Safe Packet</span>
              <span className="text-slate-500">{broadcastStep} of 4</span>
            </div>
            <div className="h-1 bg-slate-900 rounded-full overflow-hidden flex">
              <div 
                className="bg-emerald-400 transition-all duration-300" 
                style={{ width: `${(broadcastStep / 4) * 100}%` }}
              />
            </div>
            <p className="text-[9px] font-mono text-slate-300">
              📟 {broadcastLog}
            </p>
          </div>
        ) : isUserSafe ? (
          <div className="bg-emerald-950/20 p-2.5 rounded-xl border border-emerald-500/20 mb-2">
            <p className="text-[10px] text-emerald-300 leading-relaxed font-sans font-medium">
              ✨ <span className="font-bold">{REGION_TRANSLATIONS[currentRegion].imSafeBroadcast}</span>
            </p>
            <div className="grid grid-cols-3 gap-1 mt-1.5 text-[7px] font-mono font-bold text-center">
              <div className="bg-emerald-500/10 text-emerald-400 p-0.5 rounded border border-emerald-500/10">
                👪 FAMILIES (5)
              </div>
              <div className="bg-emerald-500/10 text-emerald-400 p-0.5 rounded border border-emerald-500/10">
                👥 SUBSCRIBERS (441)
              </div>
              <div className="bg-emerald-500/10 text-emerald-400 p-0.5 rounded border border-emerald-500/10">
                🛡️ DISPATCH TEAM
              </div>
            </div>
          </div>
        ) : (
          <p className="text-[9.5px] text-slate-400 leading-normal mb-2">
            One-click transmits your GPS coordinates and safety status to the **App Team**, all **441 nearby subscribers**, and **Family Circle** over the off-grid mesh.
          </p>
        )}

        <div className="flex gap-1.5">
          <button
            onClick={() => setIsBroadcastingSafe(true)}
            disabled={isBroadcastingSafe}
            className={`flex-1 py-1.5 px-2.5 rounded-lg text-[10px] font-bold font-sans flex items-center justify-center gap-1.5 transition-all cursor-pointer ${isUserSafe ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-slate-950'}`}
          >
            <Share2 className="w-3 h-3" />
            {isUserSafe ? "Broadcast Status Again" : `I'm SAFE / ${REGION_TRANSLATIONS[currentRegion].imSafeBtn}`}
          </button>
          {isUserSafe && (
            <button
              onClick={() => onSetUserSafe(false)}
              className="px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-slate-700 text-[8px] text-slate-400 font-mono"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Scrolling Weather Alert Banner (Only visible if Rainy or Severe) */}
      {severity !== 'sunny' && (
        <div className="mx-5 mb-4 z-20 overflow-hidden rounded-lg bg-red-950/30 border border-red-500/20 backdrop-blur-sm">
          <div className="py-1.5 px-3 flex items-center gap-2 bg-red-900/20 text-[11px] font-medium text-red-300 animate-pulse">
            <span className="flex h-1.5 w-1.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-500"></span>
            </span>
            <span>LIVE EMERGENCY TRANSMISSION / அவசர ஒளிபரப்பு</span>
          </div>
          <div className="px-3 py-2 text-[10px] text-slate-300 font-mono flex flex-col gap-1">
            <span className="leading-snug text-white font-bold">{REGION_TRANSLATIONS[currentRegion].banner}</span>
            <span className="text-slate-400 text-[9px] italic border-t border-white/5 pt-1">
              "Emergency Broadcast #1408: Rain accumulations exceeding 50mm. Bypass low terrain."
            </span>
          </div>
        </div>
      )}

      {/* Flood Risk Summary Card */}
      <div className="px-5 mb-5 z-20">
        <div className={`p-4 rounded-xl border backdrop-blur-md transition-all duration-300 flex flex-col ${alertDetails.color}`}>
          <div className="flex justify-between items-start mb-2">
            <div className="flex items-center gap-2">
              {alertDetails.icon}
              <h3 className="text-xs font-bold tracking-tight uppercase">
                {severity === 'severe' ? REGION_TRANSLATIONS[currentRegion].alertTitle : alertDetails.title}
              </h3>
            </div>
            <span className={`text-[9px] px-1.5 py-0.5 rounded-md uppercase font-bold tracking-wider ${severity === 'sunny' ? 'bg-emerald-500/20 text-emerald-400' : severity === 'rainy' ? 'bg-amber-500/20 text-amber-400' : 'bg-red-500/20 text-red-400'}`}>
              {severity === 'sunny' ? 'Level 1' : severity === 'rainy' ? 'Level 3' : 'Level 5 Max'}
            </span>
          </div>
          
          <p className="text-xs text-slate-200 font-bold leading-normal mb-1">
            {severity === 'severe' ? REGION_TRANSLATIONS[currentRegion].alertDesc : alertDetails.desc}
          </p>
          {severity === 'severe' && (
            <p className="text-[10px] text-slate-400 italic mb-3">
              "Extreme rainfall. High-risk zones active. Evacuate if advised!"
            </p>
          )}

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/5 text-[11px] font-mono">
            <div className="bg-white/5 p-2 rounded-lg">
              <div className="text-slate-400 text-[8px] uppercase">{REGION_TRANSLATIONS[currentRegion].details.metroRisk}</div>
              <div className="text-xs font-bold mt-0.5 text-white">
                {severity === 'sunny' ? '7%' : severity === 'rainy' ? '42%' : '89% High'}
              </div>
            </div>
            <div className="bg-white/5 p-2 rounded-lg">
              <div className="text-slate-400 text-[8px] uppercase">{REGION_TRANSLATIONS[currentRegion].details.activeWarnings}</div>
              <div className="text-xs font-bold mt-0.5 text-white">
                {severity === 'sunny' ? '0 Zones' : severity === 'rainy' ? `${activeReportsCount + 2} Roadblocks` : `${activeReportsCount + 5} Evac Zones`}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Command Grid */}
      <div className="px-5 mb-5 z-20 flex flex-col">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5 px-1 flex justify-between items-center">
          <span>{REGION_TRANSLATIONS[currentRegion].details.commandCenter}</span>
          <span className="text-[9px] font-mono lowercase opacity-50">Command Center</span>
        </h4>

        <div className="grid grid-cols-2 gap-3.5">
          {/* Action 1: Live Map */}
          <button
            onClick={() => onNavigate(2)}
            className="group relative flex flex-col justify-between items-start p-4 h-32 rounded-2xl bg-gradient-to-b from-blue-950/40 to-blue-900/20 border border-blue-500/20 hover:border-blue-500/40 transition-all duration-300 text-left cursor-pointer shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:shadow-[0_4px_25px_rgba(59,130,246,0.15)] overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full filter blur-xl group-hover:bg-blue-500/10 transition-all pointer-events-none" />
            <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20">
              <MapPin className="w-5 h-5 text-blue-400" />
            </div>
            <div className="mt-4">
              <div className="flex items-center gap-1 font-semibold text-sm text-white">
                {REGION_TRANSLATIONS[currentRegion].menus.map}
                <ArrowUpRight className="w-3.5 h-3.5 text-blue-400 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">3D Topography & DEM</div>
            </div>
          </button>

          {/* Action 2: Report Incident */}
          <button
            onClick={() => onNavigate(4)}
            className="group relative flex flex-col justify-between items-start p-4 h-32 rounded-2xl bg-gradient-to-b from-orange-950/30 to-orange-900/10 border border-orange-500/15 hover:border-orange-500/40 transition-all duration-300 text-left cursor-pointer shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:shadow-[0_4px_25px_rgba(249,115,22,0.1)] overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/5 rounded-full filter blur-xl group-hover:bg-orange-500/10 transition-all pointer-events-none" />
            <div className="p-2.5 rounded-xl bg-orange-500/10 border border-orange-500/20">
              <AlertTriangle className="w-5 h-5 text-orange-400" />
            </div>
            <div className="mt-4">
              <div className="flex items-center gap-1 font-semibold text-sm text-white">
                {REGION_TRANSLATIONS[currentRegion].menus.log}
                <ArrowUpRight className="w-3.5 h-3.5 text-orange-400 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">Crowd-Sourced Logs</div>
            </div>
          </button>

          {/* Action 3: Family Safety */}
          <button
            onClick={() => onNavigate(5)}
            className="group relative flex flex-col justify-between items-start p-4 h-32 rounded-2xl bg-gradient-to-b from-emerald-950/30 to-emerald-900/10 border border-emerald-500/15 hover:border-emerald-500/40 transition-all duration-300 text-left cursor-pointer shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:shadow-[0_4px_25px_rgba(16,185,129,0.1)] overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full filter blur-xl group-hover:bg-emerald-500/10 transition-all pointer-events-none" />
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <Users className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="mt-4">
              <div className="flex items-center gap-1 font-semibold text-sm text-white">
                {REGION_TRANSLATIONS[currentRegion].menus.home}
                <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">Real-Time Geofence</div>
            </div>
          </button>

          {/* Action 4: SOS Emergency */}
          <button
            onClick={() => onNavigate(5)}
            className="group relative flex flex-col justify-between items-start p-4 h-32 rounded-2xl bg-gradient-to-b from-rose-950/40 to-rose-900/20 border border-red-500/30 hover:border-red-500/60 transition-all duration-300 text-left cursor-pointer shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:shadow-[0_4px_25px_rgba(239,68,68,0.2)] overflow-hidden animate-pulse"
          >
            <div className="absolute inset-0 bg-red-500/5 group-hover:bg-red-500/10 transition-all pointer-events-none" />
            <div className="p-2.5 rounded-xl bg-red-500/20 border border-red-500/40 shadow-[0_0_12px_rgba(239,68,68,0.3)]">
              <Flame className="w-5 h-5 text-red-400" />
            </div>
            <div className="mt-4">
              <div className="flex items-center gap-1 font-bold text-sm text-red-300">
                {REGION_TRANSLATIONS[currentRegion].menus.sos}
                <ArrowUpRight className="w-3.5 h-3.5 text-red-400 opacity-80" />
              </div>
              <div className="text-[10px] text-red-400 mt-0.5 font-medium uppercase tracking-wider font-mono">
                Rescue Dispatch
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Navigation Quick Launcher */}
      <div className="px-5 mb-5 z-20">
        <div className="flex justify-between items-center mb-2 px-1">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {REGION_TRANSLATIONS[currentRegion].details.emergencyRouting}
          </h4>
          <span className="text-[10px] text-blue-400 font-medium">SafeRoute AI Active</span>
        </div>

        <div
          onClick={() => onNavigate(3)}
          className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-blue-500/30 transition-all cursor-pointer shadow-lg group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Navigation className="w-4 h-4 animate-spin-slow" />
            </div>
            <div>
              <div className="text-xs font-bold text-white group-hover:text-cyan-400 transition-colors">
                {REGION_TRANSLATIONS[currentRegion].details.safestRoute}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                {REGION_TRANSLATIONS[currentRegion].details.bypassesPools}
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-xs font-bold text-emerald-400">98% Safe</span>
            <span className="text-[9px] text-slate-500 font-mono mt-0.5 font-bold uppercase">AI GUIDED</span>
          </div>
        </div>
      </div>

      {/* Sensor Dashboard Link */}
      <div className="px-5 mb-2 z-20">
        <div
          onClick={() => onNavigate(6)}
          className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-teal-500/30 transition-all cursor-pointer shadow-lg group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-teal-500/10 text-teal-400 border border-teal-500/20">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-white group-hover:text-teal-400 transition-colors">
                {REGION_TRANSLATIONS[currentRegion].details.iotNetwork}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                {REGION_TRANSLATIONS[currentRegion].details.solarTelemetry}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-400"></span>
            </span>
            <span className="text-[10px] text-slate-300 font-mono">Live Logs</span>
          </div>
        </div>
      </div>
    </div>
  );
}
