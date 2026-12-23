import React, { useState, useRef, useEffect } from 'react';
import { AlertTriangle, MapPin, Camera, Sparkles, CheckCircle2, ChevronRight, Activity, Users, Send } from 'lucide-react';
import { IncidentReport } from '../types';

interface ScreenReportProps {
  onAddReport: (report: IncidentReport) => void;
  activeReports: IncidentReport[];
  onUpvoteReport: (id: string) => void;
}

export default function ScreenReport({ onAddReport, activeReports, onUpvoteReport }: ScreenReportProps) {
  const [selectedType, setSelectedType] = useState<'flood' | 'blockage' | 'tree' | 'power' | 'water'>('flood');
  const [description, setDescription] = useState<string>('');
  const [address, setAddress] = useState<string>('124 Main St (Near Canal Inlet)');
  const [waterDepth, setWaterDepth] = useState<number>(35); // simulated cm
  const [cameraActive, setCameraActive] = useState<boolean>(true);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  // Custom "Slide to Send" state
  const [slideX, setSlideX] = useState<number>(0);
  const sliderRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef<boolean>(false);

  const hazardOptions = [
    { type: 'flood', label: 'Flooded Area', icon: '🌊', color: 'border-blue-500/30 text-blue-400 bg-blue-500/5' },
    { type: 'blockage', label: 'Road Block', icon: '🚧', color: 'border-amber-500/30 text-amber-400 bg-amber-500/5' },
    { type: 'tree', label: 'Fallen Tree', icon: '🌳', color: 'border-emerald-500/30 text-emerald-400 bg-emerald-500/5' },
    { type: 'power', label: 'Power Outage', icon: '⚡', color: 'border-yellow-500/30 text-yellow-400 bg-yellow-500/5' },
    { type: 'water', label: 'Water Contam.', icon: '🚰', color: 'border-cyan-500/30 text-cyan-400 bg-cyan-500/5' }
  ] as const;

  // Touch and Mouse events for Slide to Send
  const handleStart = () => {
    isDraggingRef.current = true;
  };

  const handleMove = (clientX: number) => {
    if (!isDraggingRef.current || !sliderRef.current) return;
    const rect = sliderRef.current.getBoundingClientRect();
    const maxSlide = rect.width - 52; // width minus thumb width
    let currentSlide = clientX - rect.left - 26; // offset center
    currentSlide = Math.max(0, Math.min(maxSlide, currentSlide));
    setSlideX(currentSlide);

    // If slid past 90%, trigger submit
    if (currentSlide >= maxSlide * 0.92) {
      isDraggingRef.current = false;
      setSlideX(maxSlide);
      triggerSubmit();
    }
  };

  const handleEnd = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    // Snap back
    setSlideX(0);
  };

  useEffect(() => {
    const onMouseUp = () => handleEnd();
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('touchend', onMouseUp);
    return () => {
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('touchend', onMouseUp);
    };
  }, []);

  const triggerSubmit = () => {
    const selectedOption = hazardOptions.find(o => o.type === selectedType);
    const newRep: IncidentReport = {
      id: `rep-custom-${Date.now()}`,
      type: selectedType,
      label: selectedOption?.label || 'Hazard',
      locationName: address,
      lat: 40.7128 + (Math.random() - 0.5) * 0.01,
      lng: -74.0060 + (Math.random() - 0.5) * 0.01,
      status: 'pending',
      timestamp: 'Just now',
      upvotes: 1,
      description: description || `Reported ${selectedOption?.label} with AI estimated depth of ${waterDepth}cm. SafeRoute system alerted.`
    };

    onAddReport(newRep);
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      setSlideX(0);
      setDescription('');
    }, 4000);
  };

  return (
    <div className="relative flex flex-col h-full bg-slate-950 text-slate-100 overflow-y-auto select-none pb-6">
      
      {/* Top Header */}
      <div className="px-5 pt-8 pb-3 border-b border-slate-900 flex justify-between items-center bg-slate-950/80 sticky top-0 z-30 backdrop-blur-md">
        <div>
          <h2 className="text-base font-bold tracking-tight text-white flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-orange-400" />
            Report Hazard
          </h2>
          <p className="text-[10px] text-slate-400">Community Crowd-Sourced Intelligence</p>
        </div>

        <div className="px-2 py-0.5 rounded bg-orange-500/10 border border-orange-500/20 text-[9px] font-mono text-orange-400 flex items-center gap-1.5">
          <Activity className="w-3 h-3 text-orange-400" />
          <span>STATION ACTIVE</span>
        </div>
      </div>

      {isSubmitted ? (
        /* Successful Submit Animation Frame */
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center animate-fade-in">
          <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mb-4 shadow-[0_0_20px_rgba(16,185,129,0.3)] animate-bounce">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h3 className="text-base font-bold text-white">Incident Broadcasted!</h3>
          <p className="text-xs text-slate-400 mt-2 max-w-[240px] leading-relaxed mx-auto">
            Your report was uploaded and geolocated. Nearby SafeRoute AI agents are rerouting.
          </p>
          <div className="mt-6 p-3 bg-slate-900 border border-slate-800 rounded-xl text-left max-w-[280px]">
            <div className="text-[9px] font-mono font-bold text-slate-400 uppercase">TELEMETRY ID</div>
            <div className="text-[10px] text-emerald-400 mt-0.5 font-mono truncate">SR-NODE-{Math.floor(Math.random() * 900000 + 100000)}</div>
          </div>
        </div>
      ) : (
        /* Form Content */
        <div className="p-4 flex flex-col gap-4">
          
          {/* GPS Tracking Panel */}
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-orange-400" />
              <div>
                <span className="text-[8px] font-mono text-slate-500 block">PRECISION GPS STATUS</span>
                <input 
                  type="text" 
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="text-xs font-bold text-white bg-transparent border-none p-0 focus:outline-none w-48"
                />
              </div>
            </div>
            <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
              2m Accuracy
            </span>
          </div>

          {/* 1. Select Hazard Grid */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2 font-mono">
              1. Select Hazard Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              {hazardOptions.map((opt) => {
                const isActive = selectedType === opt.type;
                return (
                  <button
                    key={opt.type}
                    onClick={() => setSelectedType(opt.type)}
                    className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition-all cursor-pointer text-left ${isActive ? 'border-orange-500 bg-orange-500/10 text-white shadow-[0_0_10px_rgba(249,115,22,0.15)]' : 'border-slate-800 bg-slate-900/40 text-slate-400 hover:text-slate-200'}`}
                  >
                    <span className="text-base shrink-0">{opt.icon}</span>
                    <span className="text-xs font-semibold">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Photo Attachment / AI Camera Viewfinder (Futuristic simulation) */}
          <div>
            <div className="flex justify-between items-center mb-2 font-mono">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                2. Live AI Camera Analysis
              </label>
              <button 
                onClick={() => setCameraActive(!cameraActive)}
                className="text-[9px] text-orange-400 font-bold"
              >
                {cameraActive ? 'SHUT DOWN CAMERA' : 'INIT CAMERA'}
              </button>
            </div>

            {cameraActive ? (
              <div className="relative h-44 rounded-xl border border-slate-800 overflow-hidden bg-slate-900 flex flex-col justify-between p-3">
                {/* Simulated Camera Viewfinder Grid */}
                <div className="absolute inset-0 border-2 border-dashed border-white/5 pointer-events-none" />
                <div className="absolute top-[50%] inset-x-0 h-[1px] bg-red-500/25 pointer-events-none" />
                
                {/* AI HUD Overlay */}
                <div className="flex justify-between items-start z-10 font-mono text-[9px]">
                  <div className="flex items-center gap-1.5 bg-slate-950/80 p-1 px-2 rounded-lg border border-white/5">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                    <span className="text-white">DEPTH_SCAN_A6</span>
                  </div>
                  <div className="flex items-center gap-1 bg-blue-500/10 text-blue-400 p-1 px-2 rounded-lg border border-blue-500/20">
                    <Sparkles className="w-3 h-3 text-blue-400 animate-spin-slow" />
                    <span>LIDAR MAPPING</span>
                  </div>
                </div>

                {/* Simulated Camera Image (Subtle contour / background shader) */}
                <div className="absolute inset-0 flex items-center justify-center opacity-40 select-none pointer-events-none">
                  <div className="text-center">
                    <div className="text-[40px] animate-pulse">🌊</div>
                    <div className="text-[8px] font-mono text-slate-500 tracking-wider">ALIGN HAZARD TO RETICLE</div>
                  </div>
                </div>

                {/* Slider to adjust water depth for the pitch demo */}
                <div className="z-10 bg-slate-950/90 border border-slate-800 p-2.5 rounded-xl backdrop-blur-md flex flex-col gap-1.5 mt-auto">
                  <div className="flex justify-between text-[9px] font-mono">
                    <span className="text-slate-400 uppercase">AI Water Elevation:</span>
                    <span className="text-cyan-400 font-bold">{waterDepth} cm (Flood: {waterDepth > 40 ? 'CRITICAL' : 'WARNING'})</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="90"
                    value={waterDepth}
                    onChange={(e) => setWaterDepth(Number(e.target.value))}
                    className="w-full accent-cyan-400 h-1 bg-slate-800 rounded appearance-none cursor-pointer"
                  />
                </div>
              </div>
            ) : (
              <div className="h-44 rounded-xl border border-slate-800/80 bg-slate-900/30 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-slate-700 transition-all">
                <Camera className="w-8 h-8 text-slate-500" />
                <span className="text-xs text-slate-400">Touch to engage AI Spectrometer Camera</span>
              </div>
            )}
          </div>

          {/* 3. Description Input */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5 font-mono">
              3. Description / Notes
            </label>
            <textarea
              placeholder="Provide extra details (e.g. fallen wires, current water speed)..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full h-16 bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-orange-500 placeholder-slate-600 font-sans resize-none"
            />
          </div>

          {/* Slide to Send Button Container */}
          <div className="mt-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2 font-mono">
              4. Slide to Validate Report
            </label>

            {/* Drag track */}
            <div 
              ref={sliderRef}
              onMouseMove={(e) => handleMove(e.clientX)}
              onTouchMove={(e) => handleMove(e.touches[0].clientX)}
              className="relative h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center overflow-hidden"
            >
              <div 
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-orange-500/20 to-orange-500/10 transition-all pointer-events-none"
                style={{ width: `${slideX + 26}px` }}
              />

              <div className="absolute text-center select-none pointer-events-none">
                <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase flex items-center justify-center gap-1 animate-pulse">
                  SLIDE RIGHT TO BROADCAST
                  <ChevronRight className="w-3.5 h-3.5 text-orange-400" />
                </span>
              </div>

              {/* Slider thumb */}
              <div
                onMouseDown={handleStart}
                onTouchStart={handleStart}
                style={{ transform: `translateX(${slideX}px)` }}
                className="absolute left-1.5 w-10 h-9 rounded-lg bg-gradient-to-tr from-orange-500 to-amber-400 text-white flex items-center justify-center shadow-lg cursor-pointer active:scale-95 transition-transform"
              >
                <Send className="w-4 h-4 fill-white" />
              </div>
            </div>
          </div>

          {/* Active Hazard Feed (Crowd validation list) */}
          <div className="mt-2 border-t border-slate-900 pt-4">
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                Recent Community Logs
              </h4>
              <div className="flex items-center gap-1 text-[9px] text-slate-400">
                <Users className="w-3 h-3 text-orange-400" />
                <span>{activeReports.length} Active Nodes</span>
              </div>
            </div>

            <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
              {activeReports.map((rep) => (
                <div key={rep.id} className="p-3 rounded-xl bg-slate-900/40 border border-slate-900 flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs">
                        {rep.type === 'flood' ? '🌊' : rep.type === 'blockage' ? '🚧' : rep.type === 'tree' ? '🌳' : rep.type === 'power' ? '⚡' : '🚰'}
                      </span>
                      <h5 className="text-xs font-bold text-white">{rep.label}</h5>
                      {rep.status === 'verified' && (
                        <span className="text-[7px] font-mono font-bold text-orange-400 bg-orange-500/10 px-1 rounded uppercase tracking-wider">VERIFIED</span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1">{rep.locationName}</p>
                    <p className="text-[9px] text-slate-500 italic mt-0.5 leading-snug">"{rep.description}"</p>
                    <span className="text-[8px] text-slate-600 block mt-1 font-mono">{rep.timestamp}</span>
                  </div>

                  <button 
                    onClick={() => onUpvoteReport(rep.id)}
                    className="flex flex-col items-center bg-slate-950 p-1.5 px-2 rounded-lg border border-slate-800 hover:border-slate-700 text-[10px] font-mono font-bold text-slate-300 active:scale-90 transition-all shrink-0 ml-1.5 cursor-pointer"
                  >
                    <span>▲</span>
                    <span className="text-xs text-white mt-0.5">{rep.upvotes}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
