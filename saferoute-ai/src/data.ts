import { IncidentReport, SensorNode, PoiMarker, FamilyMember, RouteStep } from './types';

export const INITIAL_REPORTS: IncidentReport[] = [
  {
    id: 'rep-1',
    type: 'flood',
    label: 'Flooded Road',
    locationName: 'Downtown Main St (Underpass)',
    lat: 40.7128,
    lng: -74.0060,
    status: 'verified',
    timestamp: '12 mins ago',
    upvotes: 42,
    description: 'Flash flooding at the underpass, water level approx 45cm and rising. Smaller sedans cannot pass.'
  },
  {
    id: 'rep-2',
    type: 'blockage',
    label: 'Road Block',
    locationName: 'River Road (Northbound)',
    lat: 40.7250,
    lng: -74.0150,
    status: 'verified',
    timestamp: '24 mins ago',
    upvotes: 29,
    description: 'Debris from overflowing riverbanks blocking both lanes.'
  },
  {
    id: 'rep-3',
    type: 'tree',
    label: 'Fallen Tree',
    locationName: 'Oak Ave & 12th St',
    lat: 40.7180,
    lng: -73.9980,
    status: 'resolved',
    timestamp: '1 hour ago',
    upvotes: 15,
    description: 'Large oak tree fell blocking the bicycle lane. Now cleared by community emergency response.'
  },
  {
    id: 'rep-4',
    type: 'power',
    label: 'Power Outage',
    locationName: 'Metro Grid Sector 4',
    lat: 40.7050,
    lng: -74.0090,
    status: 'verified',
    timestamp: '45 mins ago',
    upvotes: 56,
    description: 'Transformer blown near Sector 4 sub-station. Traffic lights are out.'
  }
];

export const INITIAL_SENSORS: SensorNode[] = [
  {
    id: 'SNS-402',
    name: 'Downtown Pier Sensor',
    location: 'Main St Canal Inlet',
    waterLevel: 1.45,
    rainfall: 14.5,
    status: 'online',
    battery: 94,
    solarOutput: 18.5,
    history: [0.6, 0.8, 1.0, 1.2, 1.35, 1.45],
    rainfallHistory: [5.2, 7.8, 10.1, 12.0, 14.0, 14.5]
  },
  {
    id: 'SNS-108',
    name: 'River Underpass Gauge',
    location: 'River Rd Bridge',
    waterLevel: 2.82,
    rainfall: 22.1,
    status: 'warning',
    battery: 88,
    solarOutput: 12.2,
    history: [1.1, 1.5, 2.0, 2.3, 2.6, 2.82],
    rainfallHistory: [8.5, 12.0, 16.2, 19.5, 21.0, 22.1]
  },
  {
    id: 'SNS-215',
    name: 'South Canal SmartGate',
    location: 'Gate #3 Drainage Canal',
    waterLevel: 0.85,
    rainfall: 4.2,
    status: 'online',
    battery: 18,
    solarOutput: 4.8,
    history: [0.7, 0.72, 0.75, 0.78, 0.82, 0.85],
    rainfallHistory: [2.0, 2.5, 3.1, 3.6, 4.0, 4.2]
  },
  {
    id: 'SNS-330',
    name: 'East Highway Sensor',
    location: 'Hwy 10 East Bound',
    waterLevel: 0.12,
    rainfall: 0.0,
    status: 'offline',
    battery: 0,
    solarOutput: 0,
    history: [0.12, 0.12, 0.12, 0.12, 0.12, 0.12],
    rainfallHistory: [0, 0, 0, 0, 0, 0]
  }
];

export const POI_MARKERS: PoiMarker[] = [
  {
    id: 'poi-1',
    name: 'City General Hospital (ER Open)',
    type: 'hospital',
    lat: 40.7110,
    lng: -74.0130,
    distance: '0.8 km',
    status: 'active',
    phone: '+1 (555) 911-3040'
  },
  {
    id: 'poi-2',
    name: 'St. Jude Relief Shelter',
    type: 'camp',
    lat: 40.7230,
    lng: -73.9920,
    distance: '1.4 km',
    status: 'active',
    phone: '+1 (555) 321-4900'
  },
  {
    id: 'poi-3',
    name: 'Safe Water Dispenser Point B',
    type: 'water',
    lat: 40.7150,
    lng: -74.0040,
    distance: '0.4 km',
    status: 'active'
  },
  {
    id: 'poi-4',
    name: 'Sinopec Electric/Fuel Station',
    type: 'fuel',
    lat: 40.7020,
    lng: -74.0110,
    distance: '1.9 km',
    status: 'limited'
  },
  {
    id: 'poi-5',
    name: 'Solar Power Charging Dome',
    type: 'charging',
    lat: 40.7190,
    lng: -74.0080,
    distance: '1.1 km',
    status: 'active'
  }
];

export const ROUTE_STEPS: RouteStep[] = [
  {
    instruction: 'Depart from Current Location (124 Main St)',
    distance: '0.1 km',
    icon: 'straight',
    isHazard: false
  },
  {
    instruction: 'AI REROUTE: Turn RIGHT onto Grand Ave (Bypassing heavy flooding on Main St underpass)',
    distance: '1.2 km',
    icon: 'right',
    isHazard: true
  },
  {
    instruction: 'Turn LEFT onto Madison Boulevard (Elevation: +14m - High Ground Area)',
    distance: '0.6 km',
    icon: 'left',
    isHazard: false
  },
  {
    instruction: 'Arrive safely at Saint Jude Relief Shelter (High Ground)',
    distance: '0.1 km',
    icon: 'straight',
    isHazard: false
  }
];

export const FAMILY_MEMBERS: FamilyMember[] = [
  {
    id: 'fam-1',
    name: 'Sarah (Mother)',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    status: 'safe',
    location: 'St. Jude Shelter (High Ground)',
    lastUpdated: '2 mins ago',
    battery: 89,
    deviceType: 'smartphone',
    phone: '+1 (555) 304-4912',
    relation: 'Mother'
  },
  {
    id: 'fam-2',
    name: 'Marcus (Father)',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    status: 'transit',
    location: 'Driving near Sector 5 (Rerouting)',
    lastUpdated: 'Just now',
    battery: 64,
    deviceType: 'smartphone',
    phone: '+1 (555) 492-2094',
    relation: 'Father'
  },
  {
    id: 'fam-3',
    name: 'Chloe (Sister)',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    status: 'safe',
    location: 'State University Dorms (Safe)',
    lastUpdated: '14 mins ago',
    battery: 98,
    deviceType: 'smartphone',
    phone: '+1 (555) 283-9182',
    relation: 'Sister'
  },
  {
    id: 'fam-4',
    name: 'Grandpa George',
    avatar: '',
    status: 'safe',
    location: 'Residential Sector 2 (Landline Connected)',
    lastUpdated: '1 hour ago',
    battery: 100,
    deviceType: 'landline',
    phone: '+1 (555) 928-1039',
    relation: 'Grandfather',
    subscribedDisasters: ['flood', 'landslide', 'tsunami', 'cyclone']
  },
  {
    id: 'fam-5',
    name: 'Grandma Margaret',
    avatar: '',
    status: 'safe',
    location: 'Suburban Zone B (Feature Phone Only)',
    lastUpdated: '35 mins ago',
    battery: 78,
    deviceType: 'feature_phone',
    phone: '+1 (555) 831-2940',
    relation: 'Grandmother',
    subscribedDisasters: ['flood', 'cyclone']
  }
];
