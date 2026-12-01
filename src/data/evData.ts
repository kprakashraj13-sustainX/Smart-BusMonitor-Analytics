export interface EVStation {
  id: string;
  name: string;
  district: string;
  type: 'Fast DC' | 'Level 2' | 'Mixed';
  status: 'Operational' | 'Maintenance' | 'Offline';
  totalPorts: number;
  availablePorts: number;
  pricing: string;
  powerOutput: string; // e.g., '150kW'
}

export interface SmartParkingZone {
  id: string;
  name: string;
  district: string;
  totalCapacity: number;
  occupied: number;
  hasEVCharging: boolean;
  baseRatePerHour: number;
}

export const evStations: EVStation[] = [
  { id: 'ev-1', name: 'Tidel Park Eco-Hub', district: 'Chennai', type: 'Fast DC', status: 'Operational', totalPorts: 12, availablePorts: 4, pricing: '₹18/kWh', powerOutput: '150kW' },
  { id: 'ev-2', name: 'Phoenix Marketcity Charge', district: 'Chennai', type: 'Mixed', status: 'Operational', totalPorts: 20, availablePorts: 15, pricing: '₹15/kWh (L2), ₹20/kWh (DC)', powerOutput: '50kW - 120kW' },
  { id: 'ev-3', name: 'OMR Tech Corridor Node', district: 'Chennai', type: 'Fast DC', status: 'Maintenance', totalPorts: 8, availablePorts: 0, pricing: '₹18/kWh', powerOutput: '150kW' },
  { id: 'ev-4', name: 'Codissia Green Port', district: 'Coimbatore', type: 'Fast DC', status: 'Operational', totalPorts: 6, availablePorts: 2, pricing: '₹16/kWh', powerOutput: '100kW' },
  { id: 'ev-5', name: 'Gandhipuram Transit Charge', district: 'Coimbatore', type: 'Level 2', status: 'Operational', totalPorts: 15, availablePorts: 10, pricing: '₹14/kWh', powerOutput: '22kW' },
  { id: 'ev-6', name: 'Mattuthavani Rapid Charge', district: 'Madurai', type: 'Fast DC', status: 'Operational', totalPorts: 10, availablePorts: 3, pricing: '₹17/kWh', powerOutput: '120kW' },
  { id: 'ev-7', name: 'Meenakshi Temple Zone L2', district: 'Madurai', type: 'Level 2', status: 'Operational', totalPorts: 8, availablePorts: 6, pricing: '₹12/kWh', powerOutput: '22kW' },
  { id: 'ev-8', name: 'Trichy Central Eco-Port', district: 'Tiruchirappalli (Trichy)', type: 'Mixed', status: 'Operational', totalPorts: 14, availablePorts: 5, pricing: '₹16/kWh', powerOutput: '50kW - 100kW' },
  { id: 'ev-9', name: 'Salem New Bus Stand Charge', district: 'Salem', type: 'Fast DC', status: 'Offline', totalPorts: 4, availablePorts: 0, pricing: '₹18/kWh', powerOutput: '150kW' },
];

export const smartParkingZones: SmartParkingZone[] = [
  { id: 'p-1', name: 'Marina Beach Underground', district: 'Chennai', totalCapacity: 500, occupied: 450, hasEVCharging: true, baseRatePerHour: 40 },
  { id: 'p-2', name: 'T Nagar Multi-Level', district: 'Chennai', totalCapacity: 350, occupied: 340, hasEVCharging: false, baseRatePerHour: 50 },
  { id: 'p-3', name: 'RS Puram Smart Park', district: 'Coimbatore', totalCapacity: 200, occupied: 120, hasEVCharging: true, baseRatePerHour: 30 },
  { id: 'p-4', name: 'Town Hall Auto-Park', district: 'Coimbatore', totalCapacity: 150, occupied: 145, hasEVCharging: false, baseRatePerHour: 40 },
  { id: 'p-5', name: 'Periyar Stand Smart Lot', district: 'Madurai', totalCapacity: 300, occupied: 200, hasEVCharging: true, baseRatePerHour: 35 },
  { id: 'p-6', name: 'Chatram Smart Zone', district: 'Tiruchirappalli (Trichy)', totalCapacity: 180, occupied: 90, hasEVCharging: true, baseRatePerHour: 30 },
];
