import React, { useState } from 'react';
import { Activity, Radio, Sun, Battery, CloudRain, ShieldCheck, Heart, AlertTriangle, Users, BookOpen } from 'lucide-react';
import { SensorNode } from '../types';
import { INITIAL_SENSORS } from '../data';

interface ScreenCommunityProps {
  sensors: SensorNode[];
  onTriggerMaintenance: (id: string) => void;
}

export default function ScreenCommunity({ sensors, onTriggerMaintenance }: ScreenCommunityProps) {
  const [selectedSensor, setSelectedSensor] = useState<SensorNode>(sensors[0]);

  // Volunteers state simulation
  const volunteerHubs = [
    { school: 'State Engineering College', students: 142, status: 'Active Monitoring', level: 'High Ground Node' },
    { school: 'Metro Tech High School', students: 89, status: 'Standby Alert', level: 'Level 2 Station' },
    { school: 'Downtown Community Center', students: 210, status: 'Rescue Logistics', level: 'Level 1 shelter' }
  ];

  return (
    <div className="relative flex flex-col h-full bg-slate-950 text-slate-100 overflow-y-auto select-none pb-6">
      
      {/* Top Header */}
      <div className="px-5 pt-8 pb-3 border-b border-slate-900 flex justify-between items-center bg-slate-950/80 sticky top-0 z-30 backdrop-blur-md">
        <div>
          <h2 className="text-base font-bold tracking-tight text-white flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-teal-400" />
            Sensor & Community Network
          </h2>
          <p className="text-[10px] text-slate-400">IoT Telemetry & Volunteer Hubs</p>
        </div>

        <div className="px-2 py-0.5 rounded bg-teal-500/10 border border-teal-500/20 text-[9px] font-mono text-teal-400 flex items-center gap-1.5">
          <Radio className="w-3.5 h-3.5 animate-spin-slow" />
          <span>MESH LINKED</span>
        </div>
      </div>

      <div className="p-4 flex flex-col gap-4">
        
        {/* Main Smart Grid Stats */}
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-slate-900/55 p-2.5 rounded-xl border border-slate-800 text-center">
            <span className="text-[8px] font-mono text-slate-500 uppercase block">ACTIVE NODES</span>
            <span className="text-sm font-bold text-teal-400 block mt-0.5">
              {sensors.filter(s => s.status === 'online').length} / {sensors.length}
            </span>
          </div>

          <div className="bg-slate-900/55 p-2.5 rounded-xl border border-slate-800 text-center">
            <span className="text-[8px] font-mono text-slate-500 uppercase block">AVG BATTERY</span>
            <span className="text-sm font-bold text-white block mt-0.5">82%</span>
          </div>

          <div className="bg-slate-900/55 p-2.5 rounded-xl border border-slate-800 text-center">
            <span className="text-[8px] font-mono text-slate-500 uppercase block">VOLUNTEERS</span>
            <span className="text-sm font-bold text-emerald-400 block mt-0.5">441</span>
          </div>
        </div>

        {/* 1. Solar IoT Node Status Matrix */}
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2 font-mono">
            1. Solar-Powered Sensor Status Grid
          </label>
          
          <div className="grid grid-cols-2 gap-2.5">
            {sensors.map((sensor) => {
              const isSelected = selectedSensor.id === sensor.id;
              return (
                <div
                  key={sensor.id}
                  onClick={() => setSelectedSensor(sensor)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between h-24 ${isSelected ? 'bg-teal-950/20 border-teal-500 shadow-[0_0_12px_rgba(20,184,166,0.15)]' : 'bg-slate-900/40 border-slate-900 hover:border-slate-800'}`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[9px] font-bold text-white block">{sensor.id}</span>
                      <span className="text-[8px] text-slate-500 block truncate max-w-[90px]">{sensor.location}</span>
                    </div>
                    
                    <span className={`w-2 h-2 rounded-full ${sensor.status === 'online' ? 'bg-emerald-400' : sensor.status === 'warning' ? 'bg-amber-400 animate-pulse' : 'bg-rose-500'}`} />
                  </div>

                  {/* Node power indicators */}
                  <div className="flex justify-between items-end mt-2">
                    <div className="flex items-center gap-1 text-[9px] font-mono text-slate-400">
                      <Sun className="w-3.5 h-3.5 text-yellow-500" />
                      <span>{sensor.solarOutput}W</span>
                    </div>

                    <div className="flex items-center gap-1 text-[9px] font-mono text-slate-400">
                      <Battery className={`w-3.5 h-3.5 ${sensor.battery < 20 ? 'text-red-500 animate-pulse' : 'text-slate-400'}`} />
                      <span>{sensor.battery}%</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. Water Elevation & Rainfall Live Trend Charts */}
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800/80 shadow-xl">
          <div className="flex justify-between items-start mb-3 font-mono">
            <div>
              <span className="text-[8px] text-teal-400 uppercase font-bold tracking-widest">{selectedSensor.id} TELEMETRY</span>
              <h3 className="text-xs font-bold text-white leading-tight mt-0.5">{selectedSensor.name}</h3>
            </div>
            
            <button
              onClick={() => onTriggerMaintenance(selectedSensor.id)}
              className="px-2 py-0.5 rounded bg-white/5 border border-white/10 hover:border-teal-500/30 text-[8px] font-bold text-slate-300 active:scale-95 transition-all cursor-pointer"
            >
              PING DEVICE
            </button>
          </div>

          {/* WATER LEVEL CHART (Using custom vector SVG) */}
          <div className="mb-4">
            <div className="flex justify-between text-[9px] font-mono text-slate-400 mb-1.5">
              <span>WATER ACCUMULATION HISTORY</span>
              <span className="text-cyan-400 font-bold">{selectedSensor.waterLevel}m Depth</span>
            </div>

            {/* Custom SVG Line Chart */}
            <div className="h-20 bg-slate-950 rounded-lg p-2.5 relative border border-slate-800/40 overflow-hidden">
              <svg viewBox="0 0 100 30" className="w-full h-full" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="chart-glow" x1="0%" y1="100%" x2="0%" y2="0%">
                    <stop offset="0%" stopColor="rgba(6, 182, 212, 0.05)" />
                    <stop offset="100%" stopColor="rgba(6, 182, 212, 0.4)" />
                  </linearGradient>
                </defs>
                {/* Under Fill */}
                <polygon 
                  points={`0,30 ${selectedSensor.history.map((val, idx) => `${idx * 20},${30 - (val / 3) * 20}`).join(' ')} 100,30`} 
                  fill="url(#chart-glow)" 
                />
                {/* Chart line */}
                <polyline 
                  fill="none" 
                  stroke="#00F2FF" 
                  strokeWidth="1.5" 
                  points={selectedSensor.history.map((val, idx) => `${idx * 20},${30 - (val / 3) * 20}`).join(' ')} 
                />
                {/* Grid guidelines */}
                <line x1="0" y1="10" x2="100" y2="10" stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" strokeDasharray="2,2" />
                <line x1="0" y1="20" x2="100" y2="20" stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" strokeDasharray="2,2" />
              </svg>
              {/* Y-axis metrics floating */}
              <div className="absolute left-2 inset-y-1 flex flex-col justify-between text-[7px] font-mono text-slate-600 pointer-events-none">
                <span>3.0m</span>
                <span>1.5m</span>
                <span>0.0m</span>
              </div>
            </div>
          </div>

          {/* RAINFALL INTENSITY CHART */}
          <div>
            <div className="flex justify-between text-[9px] font-mono text-slate-400 mb-1.5">
              <span>PRECIPIATION (RAIN RATE)</span>
              <span className="text-teal-400 font-bold">{selectedSensor.rainfall} mm/hr</span>
            </div>

            {/* Custom SVG Bar Chart */}
            <div className="h-16 bg-slate-950 rounded-lg p-2 relative border border-slate-800/40 overflow-hidden">
              <svg viewBox="0 0 100 30" className="w-full h-full" preserveAspectRatio="none">
                {selectedSensor.rainfallHistory.map((val, idx) => {
                  const barHeight = (val / 30) * 22;
                  return (
                    <rect 
                      key={idx}
                      x={8 + idx * 16} 
                      y={30 - barHeight} 
                      width="8" 
                      height={barHeight} 
                      fill={selectedSensor.status === 'online' ? '#14B8A6' : '#F59E0B'} 
                      rx="1" 
                    />
                  );
                })}
              </svg>
              {/* Rainfall grid metric */}
              <div className="absolute right-2 top-2 text-[7px] font-mono text-slate-500">
                Peak: 30 mm/h
              </div>
            </div>
          </div>
        </div>

        {/* 3. Community Volunteer Network & College Stations */}
        <div>
          <div className="flex justify-between items-center mb-2 px-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              3. Smart City Backup Monitor Hubs
            </label>
            <span className="text-[9px] text-teal-400 font-semibold flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-teal-400" />
              Fully Guarded
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {volunteerHubs.map((hub, idx) => (
              <div 
                key={idx}
                className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex justify-between items-center"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-white">{hub.school}</h5>
                    <p className="text-[10px] text-slate-400 mt-0.5">{hub.level}</p>
                  </div>
                </div>

                <div className="flex flex-col items-end shrink-0 pl-2">
                  <span className="text-xs font-bold text-white">{hub.students} Students</span>
                  <span className="text-[8px] font-mono text-slate-500 uppercase mt-1">{hub.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SafeRoute Emergency Mesh Instruction Card */}
        <div className="p-3.5 rounded-xl bg-gradient-to-r from-blue-950/20 to-teal-950/20 border border-teal-500/10 text-center flex flex-col items-center">
          <Heart className="w-5 h-5 text-teal-400 animate-pulse" />
          <h4 className="text-[11px] font-bold text-white mt-1">Join the Decentralized Shield</h4>
          <p className="text-[9px] text-slate-400 leading-relaxed mt-1 max-w-[260px]">
            Each solar-powered monitoring beacon functions as a local Wi-Fi mesh node. Even when cells fail, SafeRoute stays live.
          </p>
        </div>

      </div>
    </div>
  );
}
