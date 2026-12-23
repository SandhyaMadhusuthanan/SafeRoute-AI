import React, { useState, useEffect } from 'react';
import { 
  Flame, ShieldAlert, Phone, MapPin, Share2, Users, AlertTriangle, Radio, Volume2, 
  ShieldCheck, MessageSquare, Wifi, Layers, Sun, Cpu, Zap, HeartHandshake, CheckCircle2,
  Plus, Trash2, X, Check, PhoneCall, Smartphone, Bell, RefreshCw
} from 'lucide-react';
import { FamilyMember } from '../types';
import { REGION_TRANSLATIONS, RegionKey } from '../translations';

interface ScreenSOSProps {
  onNavigate: (screen: number) => void;
  familyMembers: FamilyMember[];
  onToggleFamilyStatus: (id: string) => void;
  currentRegion: RegionKey;
  isUserSafe: boolean;
  onSetUserSafe: (safe: boolean) => void;
  isBroadcastingSafe: boolean;
  setIsBroadcastingSafe: (broadcasting: boolean) => void;
  severity: 'sunny' | 'rainy' | 'severe';
  onAddFamilyMember: (member: FamilyMember) => void;
}

export default function ScreenSOS({ 
  onNavigate, 
  familyMembers, 
  onToggleFamilyStatus,
  currentRegion,
  isUserSafe,
  onSetUserSafe,
  isBroadcastingSafe,
  setIsBroadcastingSafe,
  severity,
  onAddFamilyMember
}: ScreenSOSProps) {
  const [sosCountdown, setSosCountdown] = useState<number>(5);
  const [sosActive, setSosActive] = useState<boolean>(false);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [sirenEnabled, setSirenEnabled] = useState<boolean>(false);
  const [beaconEnabled, setBeaconEnabled] = useState<boolean>(true);
  const [rescueStatus, setRescueStatus] = useState<'idle' | 'dispatching' | 'enroute' | 'arrived'>('idle');

  // Tab State
  const [activeTab, setActiveTab] = useState<'emergency' | 'family'>('emergency');

  // Offline Mesh Simulation States
  const [offlineMeshActive, setOfflineMeshActive] = useState<boolean>(true);
  const [selectedSmsCode, setSelectedSmsCode] = useState<string | null>(null);
  const [meshHops, setMeshHops] = useState<string[]>([]);
  const [hopIndex, setHopIndex] = useState<number>(-1);
  const [relaying, setRelaying] = useState<boolean>(false);

  // Registration Form States
  const [newName, setNewName] = useState<string>('');
  const [newRelation, setNewRelation] = useState<string>('Grandparent');
  const [newPhone, setNewPhone] = useState<string>('');
  const [newDeviceType, setNewDeviceType] = useState<'feature_phone' | 'landline'>('feature_phone');
  const [selectedDisasters, setSelectedDisasters] = useState<('flood' | 'cyclone' | 'tsunami' | 'landslide')[]>(['flood']);

  // Simulation Overlay States
  const [activeSimulationRelative, setActiveSimulationRelative] = useState<FamilyMember | null>(null);
  const [simulationStep, setSimulationStep] = useState<number>(0); // 0: idle, 1: connecting, 2: active ringing/receiving, 3: completed
  const [simulationConsoleLogs, setSimulationConsoleLogs] = useState<string[]>([]);
  const [isAnsweringCall, setIsAnsweringCall] = useState<boolean>(false);

  // Automated notification state for when a disaster is simulated
  const [activeDisasterAlert, setActiveDisasterAlert] = useState<string | null>(null);
  const [newRegistrationToast, setNewRegistrationToast] = useState<string | null>(null);

  // Filter lists based on devices
  const smartphoneMembers = familyMembers.filter(m => !m.deviceType || m.deviceType === 'smartphone');
  const legacyMembers = familyMembers.filter(m => m.deviceType === 'feature_phone' || m.deviceType === 'landline');

  // Trigger automatic notifications to feature phones/landlines on severity change!
  useEffect(() => {
    if (severity === 'severe') {
      const activeNonSmartMembers = familyMembers.filter(m => m.deviceType === 'feature_phone' || m.deviceType === 'landline');
      if (activeNonSmartMembers.length > 0) {
        setActiveDisasterAlert(
          `🚨 SafeBridge BROADCAST: Severe disaster warning triggered offline. Emergency SMS sent to ${activeNonSmartMembers.filter(m => m.deviceType === 'feature_phone').map(m => m.name).join(', ') || '0 relatives'} & automated voice telephone calls dialed to ${activeNonSmartMembers.filter(m => m.deviceType === 'landline').map(m => m.name).join(', ') || '0 landlines'}!`
        );
      }
    } else {
      setActiveDisasterAlert(null);
    }
  }, [severity, familyMembers]);

  // Sync SOS state and alert legacy devices
  useEffect(() => {
    if (sosActive) {
      const activeNonSmartMembers = familyMembers.filter(m => m.deviceType === 'feature_phone' || m.deviceType === 'landline');
      if (activeNonSmartMembers.length > 0) {
        setActiveDisasterAlert(
          `📡 SOS MESH DISPATCH: Encrypted distress signals routed to ${activeNonSmartMembers.filter(m => m.deviceType === 'feature_phone').length} button phones (SMS alert) & urgent siren-ringtones broadcasted to ${activeNonSmartMembers.filter(m => m.deviceType === 'landline').length} telephone lines!`
        );
      }
    }
  }, [sosActive, familyMembers]);

  // Auto-advance SMS Relay steps
  useEffect(() => {
    if (relaying && hopIndex < 4 && hopIndex >= 0) {
      const timer = setTimeout(() => {
        setHopIndex((prev) => prev + 1);
      }, 1200);
      return () => clearTimeout(timer);
    } else if (hopIndex === 4) {
      setRelaying(false);
    }
  }, [hopIndex, relaying]);

  const handleSimulateSmsCode = (code: string) => {
    setSelectedSmsCode(code);
    setRelaying(true);
    setHopIndex(0);
    
    const hops = [
      `Feature phone user broadcasts SMS code "${code}" from a zero-internet zone`,
      `SafeRoute peer-to-peer mesh node (nearby volunteer's device) intercepts and replicates message`,
      "Solar-powered emergency communication hub (at school) broadcasts payload long-range via LoRa",
      "Volunteer node relays to connected cellular tower or emergency command hub",
      `Central Rescue Dispatch registers "${code}" code with precise location telemetry!`
    ];
    setMeshHops(hops);
  };

  // SOS Countdown Timer effect
  useEffect(() => {
    let interval: any;
    if (timerRunning && sosCountdown > 0) {
      interval = setInterval(() => {
        setSosCountdown((prev) => prev - 1);
      }, 1000);
    } else if (sosCountdown === 0 && timerRunning) {
      setTimerRunning(false);
      setSosActive(true);
      setRescueStatus('dispatching');
    }
    return () => clearInterval(interval);
  }, [timerRunning, sosCountdown]);

  // Simulate Rescue Team Progress once SOS is triggered
  useEffect(() => {
    if (rescueStatus === 'dispatching') {
      const timer = setTimeout(() => {
        setRescueStatus('enroute');
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [rescueStatus]);

  const handleTriggerSOS = () => {
    if (sosActive) {
      setSosActive(false);
      setSosCountdown(5);
      setRescueStatus('idle');
      setTimerRunning(false);
    } else {
      setSosCountdown(5);
      setTimerRunning(true);
    }
  };

  // Register Relative Handler
  const handleRegisterRelative = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) {
      alert("Please provide both a Name and a Phone/Telephone number.");
      return;
    }

    const newMember: FamilyMember = {
      id: `fam-custom-${Date.now()}`,
      name: newName,
      avatar: '',
      status: 'safe',
      location: newDeviceType === 'feature_phone' 
        ? 'Feature phone linked on SafeBridge L4 GSM' 
        : 'Registered traditional telephone line',
      lastUpdated: 'Just registered',
      battery: newDeviceType === 'feature_phone' ? 88 : 100,
      deviceType: newDeviceType,
      phone: newPhone,
      relation: newRelation,
      subscribedDisasters: selectedDisasters
    };

    onAddFamilyMember(newMember);

    // Show success toast
    setNewRegistrationToast(`Success! Registered ${newName} on legacy SafeBridge.`);
    
    // Reset inputs
    setNewName('');
    setNewPhone('');
    setSelectedDisasters(['flood']);
  };

  // Toggle disaster checkboxes
  const toggleDisaster = (type: 'flood' | 'cyclone' | 'tsunami' | 'landslide') => {
    if (selectedDisasters.includes(type)) {
      setSelectedDisasters(prev => prev.filter(d => d !== type));
    } else {
      setSelectedDisasters(prev => [...prev, type]);
    }
  };

  // Initiate Simulation overlay
  const handleStartSimulation = (member: FamilyMember) => {
    setActiveSimulationRelative(member);
    setSimulationStep(1); // Connecting
    setIsAnsweringCall(false);
    setSimulationConsoleLogs([
      `⚡ [0.0s] SafeRoute Gateway initiating legacy SafeBridge protocol...`,
      `📡 [0.8s] Querying multi-hop P2P mesh network for active towers...`,
      `📶 [1.5s] Cellular Towers offline. Routing via Level 4 Local Mesh & LoRa...`
    ]);

    setTimeout(() => {
      setSimulationStep(2); // Ringing / Delivered
      if (member.deviceType === 'feature_phone') {
        setSimulationConsoleLogs(prev => [
          ...prev,
          `📱 [2.4s] GSM SMS packet successfully built for Legacy Button Phone.`,
          `📩 [3.1s] Deliberately transmitted over peer P2P mesh and offline GSM frequency!`,
          `✨ [4.0s] Delivered message successfully to ${member.name}'s handset.`
        ]);
        setSimulationStep(3); // Completed for SMS
      } else {
        setSimulationConsoleLogs(prev => [
          ...prev,
          `☎️ [2.4s] Relaying dial-pulse tone to traditional telephone line: ${member.phone}`,
          `🔔 [3.1s] LANDLINE PHONE RINGING! Simulated high-voltage physical bell triggered...`
        ]);
      }
    }, 2000);
  };

  const handleAnswerLandlineCall = () => {
    setIsAnsweringCall(true);
    setSimulationConsoleLogs(prev => [
      ...prev,
      `🎙️ [Voice call Answered] Handset lifted. Initiating SafeRoute TTS voice synthesizer...`,
      `🗣️ [Voice Broadcast] "This is an automated SafeRoute emergency call. A severe disaster hazard has been detected in your region. Please seek high ground or proceed to your nearest shelter. Stay safe."`,
      `🏁 [Call Completed] Voice broadcast delivered & handset hung up.`
    ]);
    setTimeout(() => {
      setSimulationStep(3); // Completed
    }, 4500);
  };

  return (
    <div className="relative flex flex-col h-full bg-slate-950 text-slate-100 overflow-y-auto select-none pb-6">
      
      {/* Top Header */}
      <div className="px-5 pt-8 pb-3 border-b border-slate-900 flex justify-between items-center bg-slate-950/80 sticky top-0 z-30 backdrop-blur-md">
        <div>
          <h2 className="text-base font-bold tracking-tight text-white flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-rose-500 animate-pulse" />
            SOS Emergency Center
          </h2>
          <p className="text-[10px] text-slate-400">
            {offlineMeshActive ? 'Offline Peer-to-Peer Mesh Routing' : 'Broadcasting via Multi-Net Mesh Protocol'}
          </p>
        </div>

        {offlineMeshActive ? (
          <div className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-[9px] font-mono font-bold text-amber-400 flex items-center gap-1">
            <Radio className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span>MESH ACTIVE</span>
          </div>
        ) : (
          <div className="px-2.5 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-[9px] font-mono font-bold text-rose-400 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
            <span>RESCUE LINK ACTIVE</span>
          </div>
        )}
      </div>

      {/* Primary Tab Selector Option */}
      <div className="mx-4 mt-3 grid grid-cols-2 p-1 bg-slate-900 border border-slate-800 rounded-xl z-20 shrink-0">
        <button
          onClick={() => setActiveTab('emergency')}
          className={`py-1.5 rounded-lg text-[10px] font-extrabold tracking-wide uppercase transition-all flex items-center justify-center gap-1 cursor-pointer ${activeTab === 'emergency' ? 'bg-rose-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <Flame className="w-3.5 h-3.5" />
          Emergency SOS
        </button>
        <button
          onClick={() => setActiveTab('family')}
          className={`py-1.5 rounded-lg text-[10px] font-extrabold tracking-wide uppercase transition-all flex items-center justify-center gap-1 cursor-pointer ${activeTab === 'family' ? 'bg-cyan-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <Users className="w-3.5 h-3.5" />
          Family Registry
        </button>
      </div>

      {/* Dynamic automated alert notification bar */}
      {activeDisasterAlert && (
        <div className="mx-4 mt-2.5 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[9.5px] font-mono text-amber-300 font-bold leading-normal animate-pulse">
          {activeDisasterAlert}
        </div>
      )}

      {/* Registration Success Toast */}
      {newRegistrationToast && (
        <div className="mx-4 mt-2.5 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-[10px] text-emerald-400 font-mono font-bold flex items-center gap-1.5 shadow-lg animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 animate-bounce" />
          <span>{newRegistrationToast}</span>
          <button onClick={() => setNewRegistrationToast(null)} className="ml-auto text-emerald-400 hover:text-emerald-200">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {activeTab === 'emergency' ? (
        /* TAB 1: SOS EMERGENCY CENTER PANEL */
        <div className="p-4 flex flex-col gap-4">
          
          {/* Pulsing Central SOS Button Frame */}
          <div className="p-5 rounded-2xl bg-gradient-to-b from-rose-950/40 to-slate-900/60 border border-rose-500/20 flex flex-col items-center justify-center text-center relative overflow-hidden">
            <div className="absolute w-44 h-44 rounded-full bg-rose-500/5 filter blur-2xl pointer-events-none" />

            {timerRunning ? (
              /* Countdown Active State */
              <div className="flex flex-col items-center py-6 animate-pulse">
                <div className="text-[52px] font-black font-mono text-rose-500 leading-none">
                  {sosCountdown}
                </div>
                <p className="text-[10px] text-rose-300 font-mono tracking-widest uppercase mt-3">
                  HOLD SHIELD TO CANCEL
                </p>
                <button 
                  onClick={() => { setTimerRunning(false); setSosCountdown(5); }}
                  className="mt-4 px-4 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-[10px] font-bold hover:bg-slate-700 transition-all cursor-pointer"
                >
                  Abort Broadcast
                </button>
              </div>
            ) : sosActive ? (
              /* SOS BROADCASTING ACTIVATED STATE */
              <div className="flex flex-col items-center py-4">
                <div className="w-24 h-24 rounded-full bg-rose-500/20 border-2 border-rose-500 flex items-center justify-center animate-ping absolute pointer-events-none" />
                <button
                  onClick={handleTriggerSOS}
                  className="w-20 h-20 rounded-full bg-gradient-to-tr from-rose-700 to-red-500 text-white flex flex-col items-center justify-center border border-red-400/40 shadow-[0_0_40px_rgba(239,68,68,0.4)] cursor-pointer"
                >
                  <Radio className="w-7 h-7 text-white animate-bounce" />
                  <span className="text-[10px] font-black mt-1">CANCEL</span>
                </button>

                <div className="mt-4 text-center">
                  <span className="text-[9px] font-mono bg-rose-500/20 text-rose-400 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider animate-pulse inline-block">
                    BROADCASTING EMERGENCY TELEMETRY
                  </span>
                  <p className="text-xs text-white font-bold mt-2">Rescue Team Alpha Dispatched</p>
                  <p className="text-[10px] text-slate-400 mt-1 max-w-[240px] leading-snug">
                    Precision GPS coordinate 40.7128°N, 74.0060°W has been received by nearest responders.
                  </p>
                </div>
              </div>
            ) : (
              /* IDLE READY STATE */
              <div className="flex flex-col items-center py-4">
                <button
                  onClick={handleTriggerSOS}
                  className="w-24 h-24 rounded-full bg-gradient-to-tr from-red-600 via-rose-600 to-red-500 text-white flex flex-col items-center justify-center border-4 border-red-500/20 shadow-[0_4px_30px_rgba(239,68,68,0.3)] hover:scale-105 active:scale-95 transition-all cursor-pointer group"
                >
                  <span className="text-lg font-black tracking-widest font-sans group-hover:scale-110 transition-transform">SOS</span>
                  <span className="text-[8px] font-bold text-rose-200 uppercase tracking-widest font-mono">Press & Hold</span>
                </button>

                <p className="text-xs font-bold text-white mt-4">SafeRoute Immediate Distress</p>
                <p className="text-[10px] text-slate-400 mt-1 max-w-[250px] leading-snug">
                  One-tap alerts nearest smart city dispatch centers, civilian boat volunteers, and family circle.
                </p>
              </div>
            )}
          </div>

          {/* Live Rescue Tracking Panel (Appears if SOS is active) */}
          {sosActive && (
            <div className="p-3.5 rounded-xl bg-slate-900 border border-blue-500/20 shadow-lg animate-fade-in">
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-2">
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                  </span>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                    Live Dispatch Stream
                  </h4>
                </div>
                <span className="text-[9px] font-mono text-blue-400 font-bold uppercase">
                  {rescueStatus === 'dispatching' ? 'ASSIGNING UNIT' : 'UNIT EN-ROUTE'}
                </span>
              </div>

              {/* Step Milestones */}
              <div className="flex items-center justify-between px-2 relative">
                <div className="absolute left-6 right-6 top-3 h-[2px] bg-slate-800 -z-10" />
                
                <div className="flex flex-col items-center gap-1">
                  <div className="w-6 h-6 rounded-full bg-blue-500 text-white text-[9px] font-bold flex items-center justify-center">1</div>
                  <span className="text-[8px] text-slate-400">Distress Received</span>
                </div>

                <div className="flex flex-col items-center gap-1">
                  <div className={`w-6 h-6 rounded-full text-white text-[9px] font-bold flex items-center justify-center ${rescueStatus !== 'dispatching' ? 'bg-blue-500' : 'bg-slate-800 text-slate-500 animate-pulse'}`}>2</div>
                  <span className="text-[8px] text-slate-400">Unit Assigned</span>
                </div>

                <div className="flex flex-col items-center gap-1">
                  <div className={`w-6 h-6 rounded-full text-white text-[9px] font-bold flex items-center justify-center ${rescueStatus === 'enroute' ? 'bg-blue-500 animate-pulse' : 'bg-slate-800 text-slate-500'}`}>3</div>
                  <span className="text-[8px] text-slate-400">0.8km Away</span>
                </div>
              </div>
            </div>
          )}

          {/* Offline Mesh & SMS Relay Simulator Panel */}
          <div className="p-3.5 rounded-xl bg-slate-900 border border-amber-500/10 shadow-lg flex flex-col gap-3">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-1.5">
                <Radio className="w-4 h-4 text-amber-400 animate-pulse" />
                <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                  Offline Mesh & SMS Simulator
                </h4>
              </div>
              
              <div className="flex items-center gap-2">
                <span className="text-[8px] font-mono font-bold text-slate-400">P2P CELL OUTAGE</span>
                <button
                  onClick={() => setOfflineMeshActive(!offlineMeshActive)}
                  className={`w-9 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${offlineMeshActive ? 'bg-amber-500' : 'bg-slate-800'}`}
                >
                  <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${offlineMeshActive ? 'translate-x-4' : 'translate-x-0'}`} />
                </button>
              </div>
            </div>

            <p className="text-[10px] text-slate-400 leading-relaxed">
              SafeRoute functions even when cell towers crash. Smartphone & basic feature phone users form a decentralized peer-to-peer relay net.
            </p>

            {offlineMeshActive && (
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800/60 flex flex-col gap-3 animate-fade-in">
                <div>
                  <span className="text-[8px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-1.5">
                    Multi-Layer Resilient Net
                  </span>
                  <div className="grid grid-cols-5 gap-1 text-[8px] font-mono font-bold text-center">
                    <div className="p-1 rounded bg-slate-900 text-slate-600 border border-slate-950">
                      <span className="block text-[7px] text-slate-600">L1</span>
                      <span>INTNET</span>
                      <span className="block text-[6px] text-red-500 mt-0.5">DOWN</span>
                    </div>
                    <div className="p-1 rounded bg-slate-900 text-slate-600 border border-slate-950">
                      <span className="block text-[7px] text-slate-600">L2</span>
                      <span>CELL</span>
                      <span className="block text-[6px] text-red-500 mt-0.5">DOWN</span>
                    </div>
                    <div className="p-1 rounded bg-amber-500/10 text-amber-400 border border-amber-500/25">
                      <span className="block text-[7px] text-amber-500/70">L3</span>
                      <span>SMS</span>
                      <span className="block text-[6px] text-amber-400 mt-0.5">ROUTED</span>
                    </div>
                    <div className="p-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
                      <span className="block text-[7px] text-emerald-500/70">L4</span>
                      <span>MESH</span>
                      <span className="block text-[6px] text-emerald-400 mt-0.5">ENGAGED</span>
                    </div>
                    <div className="p-1 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/25">
                      <span className="block text-[7px] text-cyan-500/70">L5</span>
                      <span>LORA</span>
                      <span className="block text-[6px] text-cyan-400 mt-0.5">ACTIVE</span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-900 pt-2.5">
                  <span className="text-[8px] font-mono font-bold text-slate-500 uppercase tracking-widest block mb-1.5">
                    Simulate Feature Phone SMS Codes
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {['FLOOD', 'SOS', 'MEDICAL', 'RESCUE', 'FOOD', 'WATER'].map((code) => (
                      <button
                        key={code}
                        onClick={() => handleSimulateSmsCode(code)}
                        className={`py-1 px-1.5 rounded text-[9px] font-bold font-mono border transition-all cursor-pointer ${selectedSmsCode === code ? 'bg-amber-500/20 border-amber-400 text-amber-300' : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'}`}
                      >
                        *{code}*
                      </button>
                    ))}
                  </div>
                </div>

                {selectedSmsCode && (
                  <div className="border-t border-slate-900 pt-2.5 flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[8px] font-mono font-bold text-amber-400 uppercase tracking-widest">
                        Live SMS Hop-by-Hop Relay Stream
                      </span>
                      {relaying && <span className="text-[7px] text-amber-500 animate-pulse font-mono font-bold">RELAYING...</span>}
                    </div>

                    <div className="flex flex-col gap-1.5 pl-1.5 border-l border-amber-500/20">
                      {[0, 1, 2, 3, 4].map((stepIdx) => {
                        const isActive = hopIndex >= stepIdx;
                        const isCurrent = hopIndex === stepIdx;
                        return (
                          <div 
                            key={stepIdx} 
                            className={`text-[9px] font-mono transition-opacity duration-300 flex items-start gap-1.5 ${isActive ? 'text-slate-200' : 'text-slate-600'}`}
                          >
                            <span className={`w-3.5 h-3.5 rounded-full shrink-0 flex items-center justify-center font-bold text-[7px] mt-0.5 ${isCurrent ? 'bg-amber-500 text-slate-950 animate-pulse' : isActive ? 'bg-amber-500/20 text-amber-400 border border-amber-500/20' : 'bg-slate-900 text-slate-600'}`}>
                              {stepIdx + 1}
                            </span>
                            <span className={isCurrent ? 'text-amber-300 font-medium' : ''}>
                              {meshHops[stepIdx] || 'Initial connection sequence...'}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {hopIndex === 4 && (
                      <div className="mt-1 p-2 rounded bg-emerald-500/10 border border-emerald-500/20 text-[9px] text-emerald-400 font-mono font-bold flex items-center gap-1 animate-fade-in">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>Rescue Station acknowledged & tracking via LoRa relay!</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Interactive "I'm SAFE" Toggle inside SOS Screen */}
          <div className="p-3.5 rounded-xl bg-slate-900 border border-emerald-500/20 shadow-lg flex flex-col gap-2 animate-fade-in">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-1.5">
                <HeartHandshake className="w-4 h-4 text-emerald-400" />
                <h4 className="text-xs font-bold text-white uppercase tracking-wider font-sans">
                  {REGION_TRANSLATIONS[currentRegion].imSafeBtn}
                </h4>
              </div>
              {isUserSafe ? (
                <span className="text-[8px] font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400 animate-bounce" />
                  SECURED
                </span>
              ) : isBroadcastingSafe ? (
                <span className="text-[8px] font-mono bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded-full font-bold animate-pulse">
                  TRANSMITTING...
                </span>
              ) : (
                <span className="text-[8px] font-mono bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full">
                  UNREPORTED
                </span>
              )}
            </div>
            
            <p className="text-[10px] text-slate-400 leading-normal">
              {isUserSafe 
                ? REGION_TRANSLATIONS[currentRegion].imSafeBroadcast
                : `Tap below to transmit localization to all subscribers and family over the SafeRoute L4 peer P2P mesh.`}
            </p>

            <button
              onClick={() => {
                if (!isUserSafe) {
                  setIsBroadcastingSafe(true);
                } else {
                  onSetUserSafe(false);
                }
              }}
              disabled={isBroadcastingSafe}
              className={`w-full py-2 px-3 rounded-lg text-xs font-bold font-sans flex items-center justify-center gap-1.5 transition-all cursor-pointer ${isUserSafe ? 'bg-slate-800 text-emerald-400 border border-emerald-500/30' : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 hover:opacity-90'}`}
            >
              {isUserSafe ? "Reset Safe Status" : `Broadcast: ${REGION_TRANSLATIONS[currentRegion].imSafeBtn}`}
            </button>
          </div>

          {/* Family Safety Circle (Smartphones only) */}
          <div>
            <div className="flex justify-between items-center mb-2 px-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                Active Smartphone Circle ({smartphoneMembers.length})
              </label>
              <span className="text-[9px] text-slate-500 font-mono">GPS Sync Active</span>
            </div>

            <div className="flex flex-col gap-2">
              {smartphoneMembers.map((member) => (
                <div 
                  key={member.id}
                  onClick={() => onToggleFamilyStatus(member.id)}
                  className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all cursor-pointer flex justify-between items-center"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      {member.avatar ? (
                        <img src={member.avatar} alt={member.name} className="w-9 h-9 rounded-full object-cover border border-slate-700" />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-xs text-white">
                          {member.name.split(' ').map(n => n[0]).join('')}
                        </div>
                      )}
                      <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-slate-900 ${member.status === 'safe' ? 'bg-emerald-400' : member.status === 'transit' ? 'bg-amber-400' : 'bg-rose-500 animate-pulse'}`} />
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-white">{member.name}</h5>
                      <p className="text-[10px] text-slate-400 mt-0.5 truncate max-w-[170px]">{member.location}</p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end shrink-0 pl-2">
                    <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-md ${member.status === 'safe' ? 'bg-emerald-500/10 text-emerald-400' : member.status === 'transit' ? 'bg-amber-500/10 text-amber-400' : 'bg-rose-500/10 text-rose-400'}`}>
                      {member.status === 'safe' ? 'SECURED' : member.status === 'transit' ? 'REROUTING' : 'IMPASSABLE'}
                    </span>
                    <span className="text-[8px] text-slate-500 mt-1 font-mono">{member.battery}% Battery</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Nearby Rescue Resources */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2 font-mono">
              Rescue Dispatch Stations
            </label>
            <div className="flex gap-2 overflow-x-auto pb-1">
              <div className="p-3 rounded-xl bg-slate-900/40 border border-slate-800/80 min-w-[140px] shrink-0 flex flex-col justify-between">
                <div>
                  <span className="text-[8px] font-mono text-emerald-400 block font-bold">ALPHA BOAT PATROL</span>
                  <span className="text-xs font-bold text-white block mt-1">Civilian Response</span>
                </div>
                <span className="text-[9px] text-slate-400 mt-3 block">0.4 km away</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/40 border border-slate-800/80 min-w-[140px] shrink-0 flex flex-col justify-between">
                <div>
                  <span className="text-[8px] font-mono text-red-400 block font-bold">METRO DISTRICT CO. 4</span>
                  <span className="text-xs font-bold text-white block mt-1">State Fire & Rescue</span>
                </div>
                <span className="text-[9px] text-slate-400 mt-3 block">0.8 km away</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/40 border border-slate-800/80 min-w-[140px] shrink-0 flex flex-col justify-between">
                <div>
                  <span className="text-[8px] font-mono text-cyan-400 block font-bold">DRONE SURVEY TEAM 3</span>
                  <span className="text-xs font-bold text-white block mt-1">Smart City Air Patrol</span>
                </div>
                <span className="text-[9px] text-slate-400 mt-3 block">1.5 km away</span>
              </div>
            </div>
          </div>

          {/* Physical Signaling Hardware Controls */}
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2 font-mono">
              Hardware Beacon Signaling
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => setSirenEnabled(!sirenEnabled)}
                className={`p-2.5 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${sirenEnabled ? 'border-red-500 bg-red-500/10 text-white' : 'border-slate-800 bg-slate-900/30 text-slate-400'}`}
              >
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4" />
                  <span className="text-[11px] font-bold">Audio Siren</span>
                </div>
                <span className="text-[8px] font-mono uppercase">{sirenEnabled ? 'ON' : 'OFF'}</span>
              </button>

              <button 
                onClick={() => setBeaconEnabled(!beaconEnabled)}
                className={`p-2.5 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${beaconEnabled ? 'border-cyan-500 bg-cyan-500/10 text-white' : 'border-slate-800 bg-slate-900/30 text-slate-400'}`}
              >
                <div className="flex items-center gap-2">
                  <Radio className="w-4 h-4" />
                  <span className="text-[11px] font-bold">LIDAR Ping</span>
                </div>
                <span className="text-[8px] font-mono uppercase">{beaconEnabled ? 'ON' : 'OFF'}</span>
              </button>
            </div>
          </div>

        </div>
      ) : (
        /* TAB 2: FAMILY REGISTRATION PANEL (Smartphone to Feature Phone / Landline Bridge) */
        <div className="p-4 flex flex-col gap-4 animate-fade-in">
          
          {/* Concept Header Explainer */}
          <div className="p-3.5 rounded-xl bg-gradient-to-r from-cyan-950/40 to-slate-900/80 border border-cyan-500/10 text-[10.5px] text-slate-300 leading-relaxed">
            <span className="text-[8.5px] font-mono font-bold text-cyan-400 uppercase tracking-wider block mb-1">💡 SafeBridge Gateway Inclusivity</span>
            Parents, grandparents, or elderly relatives who use <strong className="text-white">legacy button phones (feature phones)</strong> or <strong className="text-white">telephone landlines</strong> do not have GPS. Use this portal to register their numbers so during floods, cyclones, landslides, or tsunamis, SafeRoute automatically sends offline SMS or dials their line with physical siren-ringtones and voice safety transcripts.
          </div>

          {/* Registration Form */}
          <form onSubmit={handleRegisterRelative} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col gap-3">
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5 uppercase font-mono tracking-wide">
              <Plus className="w-4 h-4 text-cyan-400" />
              Register Legacy Device
            </h4>

            {/* Relative Name */}
            <div className="flex flex-col gap-1">
              <label className="text-[8px] font-mono text-slate-400 uppercase">Relative's Full Name</label>
              <input
                type="text"
                placeholder="e.g. Grandfather Robert"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-600 focus:border-cyan-500 outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              {/* Relationship */}
              <div className="flex flex-col gap-1">
                <label className="text-[8px] font-mono text-slate-400 uppercase">Relationship</label>
                <select
                  value={newRelation}
                  onChange={(e) => setNewRelation(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-xs text-white focus:border-cyan-500 outline-none"
                >
                  <option value="Grandfather">Grandfather</option>
                  <option value="Grandmother">Grandmother</option>
                  <option value="Father">Father</option>
                  <option value="Mother">Mother</option>
                  <option value="Uncle">Uncle</option>
                  <option value="Aunt">Aunt</option>
                  <option value="Other Relative">Other Relative</option>
                </select>
              </div>

              {/* Phone or Telephone */}
              <div className="flex flex-col gap-1">
                <label className="text-[8px] font-mono text-slate-400 uppercase">Device Type</label>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => setNewDeviceType('feature_phone')}
                    className={`flex-1 py-1 px-1.5 rounded text-[9px] font-bold border transition-all cursor-pointer flex items-center justify-center gap-1 ${newDeviceType === 'feature_phone' ? 'bg-amber-500/10 border-amber-500/30 text-amber-300' : 'bg-slate-950 border-slate-800 text-slate-400'}`}
                  >
                    <Smartphone className="w-3 h-3" />
                    Feature
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewDeviceType('landline')}
                    className={`flex-1 py-1 px-1.5 rounded text-[9px] font-bold border transition-all cursor-pointer flex items-center justify-center gap-1 ${newDeviceType === 'landline' ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300' : 'bg-slate-950 border-slate-800 text-slate-400'}`}
                  >
                    <Phone className="w-3 h-3" />
                    Landline
                  </button>
                </div>
              </div>
            </div>

            {/* Phone Number */}
            <div className="flex flex-col gap-1">
              <label className="text-[8px] font-mono text-slate-400 uppercase">
                {newDeviceType === 'feature_phone' ? 'Feature Phone SMS Number' : 'Telephone / Landline Number'}
              </label>
              <input
                type="text"
                placeholder={newDeviceType === 'feature_phone' ? 'e.g. +1 (555) 019-2834' : 'e.g. +1 (555) 928-1022'}
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-600 focus:border-cyan-500 outline-none font-mono"
              />
            </div>

            {/* Disaster alert subscriptions */}
            <div className="flex flex-col gap-1">
              <label className="text-[8px] font-mono text-slate-400 uppercase block mb-1">Disaster alerts to subscribe</label>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { id: 'flood', label: '🌊 Flood', color: 'text-blue-400' },
                  { id: 'cyclone', label: '🌀 Cyclone', color: 'text-purple-400' },
                  { id: 'tsunami', label: '🌋 Tsunami', color: 'text-rose-400' },
                  { id: 'landslide', label: '⛰️ Landslide', color: 'text-amber-500' }
                ].map((item) => {
                  const isChecked = selectedDisasters.includes(item.id as any);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleDisaster(item.id as any)}
                      className={`py-1 px-1.5 rounded border text-[9.5px] font-bold text-left transition-all cursor-pointer flex items-center justify-between ${isChecked ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-950 border-slate-900 text-slate-500'}`}
                    >
                      <span className={item.color}>{item.label}</span>
                      <span className={`w-3 h-3 rounded flex items-center justify-center text-[7px] font-bold ${isChecked ? 'bg-cyan-500 text-slate-950' : 'bg-slate-950 border border-slate-800'}`}>
                        {isChecked ? '✓' : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Register submit */}
            <button
              type="submit"
              className="mt-1 w-full py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-slate-950 font-bold text-xs shadow-md shadow-cyan-500/10 cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5 text-slate-950" />
              Register Legacy Member
            </button>
          </form>

          {/* Legacy Relatives List */}
          <div>
            <div className="flex justify-between items-center mb-2 px-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                SafeBridge Devices ({legacyMembers.length})
              </label>
              <span className="text-[8px] text-cyan-400 font-mono font-bold animate-pulse">📶 STANDBY READY</span>
            </div>

            <div className="flex flex-col gap-2">
              {legacyMembers.map((member) => (
                <div 
                  key={member.id}
                  className="p-3 rounded-xl bg-slate-900 border border-slate-800/80 hover:border-slate-700/60 transition-all flex flex-col gap-2.5"
                >
                  <div className="flex justify-between items-start">
                    {/* User profile */}
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-black text-xs text-white">
                        {member.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h5 className="text-xs font-black text-white">{member.name}</h5>
                          <span className="text-[8px] bg-slate-950 text-slate-400 px-1.5 py-0.2 rounded border border-slate-800 font-mono">{member.relation}</span>
                        </div>
                        <p className="text-[9.5px] text-slate-500 font-mono mt-0.5">{member.phone}</p>
                      </div>
                    </div>

                    {/* Device Badge */}
                    {member.deviceType === 'feature_phone' ? (
                      <span className="text-[8px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                        <Smartphone className="w-2.5 h-2.5" />
                        FEATURE PHONE
                      </span>
                    ) : (
                      <span className="text-[8px] font-mono font-bold bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                        <Phone className="w-2.5 h-2.5" />
                        TELEPHONE / LANDLINE
                      </span>
                    )}
                  </div>

                  {/* Subscriptions tags */}
                  <div className="flex flex-wrap gap-1.5 border-t border-slate-950 pt-2 items-center">
                    <span className="text-[8px] font-mono text-slate-500 uppercase tracking-wider shrink-0 mr-1">Alerts:</span>
                    {member.subscribedDisasters && member.subscribedDisasters.length > 0 ? (
                      member.subscribedDisasters.map((dis) => (
                        <span key={dis} className="text-[8px] font-mono bg-slate-950 text-slate-400 px-1.5 py-0.5 rounded border border-slate-900 font-bold uppercase">
                          {dis === 'flood' ? '🌊 Flood' : dis === 'cyclone' ? '🌀 Cyclone' : dis === 'tsunami' ? '🌋 Tsunami' : '⛰️ Landslide'}
                        </span>
                      ))
                    ) : (
                      <span className="text-[8px] font-mono text-slate-600">No active subscriptions</span>
                    )}

                    {/* Test alert execution button */}
                    <button
                      onClick={() => handleStartSimulation(member)}
                      className="ml-auto text-[8.5px] font-mono font-bold text-cyan-400 hover:text-cyan-300 bg-cyan-500/5 hover:bg-cyan-500/10 border border-cyan-500/15 px-2 py-0.5 rounded cursor-pointer transition-all flex items-center gap-1 shrink-0"
                    >
                      <Bell className="w-2.5 h-2.5" />
                      Test Signal
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* Retro Simulator Overlay Modal */}
      {activeSimulationRelative && (
        <div className="absolute inset-0 bg-slate-950/95 z-50 p-5 flex flex-col justify-between animate-fade-in">
          {/* Header */}
          <div className="flex justify-between items-start border-b border-slate-900 pb-3">
            <div>
              <span className="text-[8px] font-mono font-bold text-cyan-400 uppercase tracking-widest block">SafeBridge Real-time Simulator</span>
              <h4 className="text-xs font-extrabold text-white uppercase tracking-wider mt-0.5">Alert Broadcast Testing</h4>
            </div>
            <button 
              onClick={() => { setActiveSimulationRelative(null); setSimulationStep(0); }}
              className="p-1 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Interactive Phone Graphics frame */}
          <div className="flex-1 flex flex-col items-center justify-center py-6">
            {activeSimulationRelative.deviceType === 'feature_phone' ? (
              /* NOKIA FEATURE BUTTON PHONE GRAPHIC */
              <div className="w-[170px] h-[310px] rounded-[24px] bg-slate-800 p-2.5 border-4 border-slate-700 shadow-2xl flex flex-col justify-between relative overflow-hidden">
                <div className="absolute top-1 left-1/2 -translate-x-1/2 w-14 h-1.5 rounded-full bg-slate-900" />
                
                {/* Backlit Pixelated Screen */}
                <div className="bg-emerald-500 text-emerald-950 p-2 rounded-lg font-mono text-[9px] h-[125px] border border-emerald-600 flex flex-col justify-between leading-tight shadow-inner mt-2">
                  {simulationStep === 1 ? (
                    <div className="flex flex-col items-center justify-center h-full gap-1">
                      <RefreshCw className="w-5 h-5 text-emerald-950 animate-spin" />
                      <span className="text-[8px] uppercase tracking-wider font-bold animate-pulse">Linking Mesh...</span>
                    </div>
                  ) : (
                    <div className="flex flex-col h-full justify-between">
                      <div className="flex justify-between text-[7px] border-b border-emerald-900/30 pb-0.5 mb-1 opacity-70">
                        <span>✉️ SMS ALERT</span>
                        <span>📶 P2P</span>
                      </div>
                      <div className="flex-1 overflow-y-auto text-[8.5px] font-bold pr-1 leading-snug">
                        [SafeRoute] ALERT: Flood/Cyclone warning is SEVERE in your region. Evacuate to high ground Saint Jude Shelter now!
                      </div>
                      <div className="text-[7.5px] text-right mt-1 opacity-70 border-t border-emerald-900/30 pt-0.5 font-sans font-bold">
                        OK to Dismiss
                      </div>
                    </div>
                  )}
                </div>

                {/* Simulated physical button keyboard */}
                <div className="grid grid-cols-3 gap-1.5 pt-2 text-[8px] text-slate-300 font-bold font-mono text-center">
                  <div className="col-span-3 grid grid-cols-3 gap-1 px-1 mb-1">
                    <div className="py-0.5 rounded bg-slate-700 border border-slate-600 cursor-pointer">◀</div>
                    <div className="py-0.5 rounded bg-slate-900 border border-slate-700 text-[6px] flex items-center justify-center">Nokia</div>
                    <div className="py-0.5 rounded bg-slate-700 border border-slate-600 cursor-pointer">▶</div>
                  </div>
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map(key => (
                    <div key={key} className="py-1 rounded bg-slate-700/60 border border-slate-600/30 active:bg-slate-600 hover:text-white cursor-pointer transition-colors">
                      {key}
                    </div>
                  ))}
                </div>

                <div className="text-[6.5px] font-mono text-center text-slate-500 uppercase tracking-wider">
                  Legacy GSM Emulator
                </div>
              </div>
            ) : (
              /* TRADITIONAL TELEPHONE DIAL DESK PHONE GRAPHIC */
              <div className="flex flex-col items-center justify-center w-full gap-4">
                <div className={`p-5 rounded-full border-4 border-dashed flex items-center justify-center transition-all ${simulationStep === 2 && !isAnsweringCall ? 'border-cyan-500 bg-cyan-500/10 animate-pulse' : 'border-slate-800 bg-slate-900/50'}`}>
                  <PhoneCall className={`w-12 h-12 text-cyan-400 ${simulationStep === 2 && !isAnsweringCall ? 'animate-bounce' : ''}`} />
                </div>

                <div className="text-center">
                  <h5 className="text-xs font-bold text-white font-mono">{activeSimulationRelative.name}'s Telephone</h5>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">{activeSimulationRelative.phone}</p>
                  
                  {simulationStep === 2 && !isAnsweringCall && (
                    <p className="text-[9px] text-cyan-400 font-mono font-black animate-pulse uppercase tracking-wider mt-2.5">
                      ☎️ INCOMING EMERGENCY RINGTONE CALL
                    </p>
                  )}
                </div>

                {simulationStep === 2 && !isAnsweringCall ? (
                  <button
                    onClick={handleAnswerLandlineCall}
                    className="px-6 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/20 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <PhoneCall className="w-4 h-4 text-slate-950" />
                    Answer Landline Call
                  </button>
                ) : isAnsweringCall && simulationStep !== 3 ? (
                  <div className="w-full max-w-[260px] p-3 rounded-xl bg-slate-900 border border-slate-800 flex flex-col gap-2 animate-fade-in text-left">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-1.5">
                      <span className="text-[8px] font-mono font-bold text-cyan-400 uppercase">Voice broadcast transcript</span>
                      <span className="flex h-2 w-2 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-300 italic leading-relaxed">
                      "Hello, George. This is a SafeRoute automated emergency message. A severe tsunami/cyclone threat is imminent. Seek immediate higher elevations."
                    </p>
                    <div className="flex gap-1 justify-center mt-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" style={{ animationDelay: '0s' }} />
                      <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" style={{ animationDelay: '0.2s' }} />
                      <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" style={{ animationDelay: '0.4s' }} />
                    </div>
                  </div>
                ) : (
                  <div className="p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/20 text-[9.5px] text-emerald-400 font-mono font-bold flex items-center gap-1.5 animate-fade-in">
                    <Check className="w-3.5 h-3.5" />
                    <span>Voice ringtone broadcasted & finished successfully!</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Console Log Tracker */}
          <div className="bg-slate-950 border border-slate-900 rounded-xl p-3 h-[130px] font-mono text-[8px] text-slate-400 overflow-y-auto flex flex-col gap-1 text-left leading-normal">
            {simulationConsoleLogs.map((log, lIdx) => (
              <div key={lIdx} className={log.includes('[Voice Broadcast]') ? 'text-cyan-300 font-bold' : log.includes('Grandma Margaret') || log.includes('Grand George') ? 'text-emerald-400 font-bold' : ''}>
                {log}
              </div>
            ))}
          </div>

          {/* Actions footer */}
          <button
            onClick={() => { setActiveSimulationRelative(null); setSimulationStep(0); }}
            className="w-full py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 font-bold hover:text-white cursor-pointer active:scale-95 transition-all"
          >
            Close Live Test Panel
          </button>
        </div>
      )}

    </div>
  );
}
