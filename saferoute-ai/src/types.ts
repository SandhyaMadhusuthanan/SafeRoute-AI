export type RoadStatus = 'safe' | 'warning' | 'dangerous';

export interface IncidentReport {
  id: string;
  type: 'flood' | 'blockage' | 'tree' | 'power' | 'water';
  label: string;
  locationName: string;
  lat: number;
  lng: number;
  imageUrl?: string;
  status: 'pending' | 'verified' | 'resolved';
  timestamp: string;
  upvotes: number;
  description: string;
}

export interface SensorNode {
  id: string;
  name: string;
  location: string;
  waterLevel: number; // in meters or cm
  rainfall: number; // mm/hr
  status: 'online' | 'warning' | 'offline';
  battery: number; // percentage
  solarOutput: number; // W
  history: number[]; // past 6 water levels
  rainfallHistory: number[]; // past 6 hours rain
}

export interface RouteStep {
  instruction: string;
  distance: string;
  icon: 'straight' | 'left' | 'right' | 'alert';
  isHazard: boolean;
}

export interface PoiMarker {
  id: string;
  name: string;
  type: 'hospital' | 'camp' | 'water' | 'fuel' | 'charging';
  lat: number;
  lng: number;
  distance: string;
  status: 'active' | 'full' | 'limited';
  phone?: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  avatar: string;
  status: 'safe' | 'transit' | 'danger';
  location: string;
  lastUpdated: string;
  battery: number;
  phone?: string;
  deviceType?: 'smartphone' | 'feature_phone' | 'landline';
  relation?: string;
  subscribedDisasters?: ('flood' | 'cyclone' | 'tsunami' | 'landslide')[];
}
