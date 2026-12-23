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
