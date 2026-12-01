import Papa from 'papaparse';

export interface BusSchedule {
  District: string;
  BusStand: string;
  BusName: string;
  From: string;
  To: string;
  BusNo: string;
  Time: string;
}

export interface PassengerTravel {
  PassengerID: string;
  PassengerName: string;
  Age: string;
  Gender: string;
  DistrictFrom: string;
  DistrictTo: string;
  BusName: string;
  BusNo: string;
  SeatNo: string;
  TicketType: string;
  Fare: string;
  PaymentMethod: string;
  TravelDate: string;
  TravelTime: string;
}

export interface TicketBooking {
  BookingID: string;
  PassengerName: string;
  DistrictFrom: string;
  DistrictTo: string;
  BusName: string;
  BusNo: string;
  SeatNo: string;
  TicketType: string;
  Fare: string;
  PaymentMethod: string;
  BookingDate: string;
  TravelDate: string;
  TravelTime: string;
  Status: string;
}

export interface BusBreakdown {
  RecordID: string;
  District: string;
  BusStand: string;
  BusNo: string;
  RouteFrom: string;
  RouteTo: string;
  BreakdownLocation: string;
  Date: string;
  Time: string;
  Reason: string;
  ReplacementBus: string;
  Status: string;
}

async function loadCSV<T>(path: string): Promise<T[]> {
  const response = await fetch(path);
  const text = await response.text();
  const result = Papa.parse<T>(text, { header: true, skipEmptyLines: true });
  return result.data;
}

let busScheduleCache: BusSchedule[] | null = null;
let passengerTravelCache: PassengerTravel[] | null = null;
let ticketBookingCache: TicketBooking[] | null = null;
let busBreakdownCache: BusBreakdown[] | null = null;

export async function getBusSchedules(): Promise<BusSchedule[]> {
  if (!busScheduleCache) {
    busScheduleCache = await loadCSV<BusSchedule>('/data/bus_schedule.csv');
  }
  return busScheduleCache;
}

export async function getPassengerTravel(): Promise<PassengerTravel[]> {
  if (!passengerTravelCache) {
    passengerTravelCache = await loadCSV<PassengerTravel>('/data/passenger_travel.csv');
  }
  return passengerTravelCache;
}

export async function getTicketBookings(): Promise<TicketBooking[]> {
  if (!ticketBookingCache) {
    ticketBookingCache = await loadCSV<TicketBooking>('/data/ticket_booking.csv');
  }
  return ticketBookingCache;
}

export async function getBusBreakdowns(): Promise<BusBreakdown[]> {
  if (!busBreakdownCache) {
    busBreakdownCache = await loadCSV<BusBreakdown>('/data/bus_breakdown.csv');
  }
  return busBreakdownCache;
}

export function getDistrictsFromSchedules(data: BusSchedule[]): string[] {
  return [...new Set(data.map(d => d.District))].sort();
}

export function getBusStandsForDistrict(data: BusSchedule[], district: string): string[] {
  return [...new Set(data.filter(d => d.District === district).map(d => d.BusStand))].sort();
}

export function getRoutesForBusStand(data: BusSchedule[], district: string, busStand: string): BusSchedule[] {
  return data.filter(d => d.District === district && d.BusStand === busStand);
}

export const CITIES = [
  'Ariyalur', 'Chengalpattu', 'Chennai', 'Coimbatore', 'Cuddalore', 'Dharmapuri',
  'Dindigul', 'Erode', 'Kallakurichi', 'Kanchipuram', 'Kanyakumari', 'Karur',
  'Krishnagiri', 'Madurai', 'Mayiladuthurai', 'Nagapattinam', 'Namakkal', 'Nilgiris',
  'Perambalur', 'Pudukkottai', 'Ramanathapuram', 'Ranipet', 'Salem', 'Sivaganga',
  'Tenkasi', 'Thanjavur', 'Theni', 'Thoothukudi', 'Tiruchirappalli', 'Tirunelveli',
  'Tirupathur', 'Tiruppur', 'Tiruvallur', 'Tiruvannamalai', 'Tiruvarur', 'Vellore',
  'Viluppuram', 'Virudhunagar'
];

export const CITY_COORDS: Record<string, [number, number]> = {
  Ariyalur: [11.1400, 79.0786],
  Chengalpattu: [12.6939, 79.9756],
  Chennai: [13.0827, 80.2707],
  Coimbatore: [11.0168, 76.9558],
  Cuddalore: [11.7480, 79.7714],
  Dharmapuri: [12.1211, 78.1582],
  Dindigul: [10.3673, 77.9803],
  Erode: [11.3410, 77.7172],
  Kallakurichi: [11.7383, 78.9639],
  Kanchipuram: [12.8185, 79.6946],
  Kanyakumari: [8.0883, 77.5385],
  Karur: [10.9504, 78.0833],
  Krishnagiri: [12.5186, 78.2137],
  Madurai: [9.9252, 78.1198],
  Mayiladuthurai: [11.1085, 79.6534],
  Nagapattinam: [10.7656, 79.8424],
  Namakkal: [11.2189, 78.1673],
  Nilgiris: [11.3996, 76.7118],
  Perambalur: [11.2342, 78.8803],
  Pudukkottai: [10.3797, 78.8208],
  Ramanathapuram: [9.3639, 78.8320],
  Ranipet: [12.9272, 79.3333],
  Salem: [11.6643, 78.1460],
  Sivaganga: [9.8433, 78.4809],
  Tenkasi: [8.9604, 77.3152],
  Thanjavur: [10.7867, 79.1378],
  Theni: [10.0104, 77.4768],
  Thoothukudi: [8.7642, 78.1348],
  Tiruchirappalli: [10.7905, 78.7047],
  Tirunelveli: [8.7139, 77.7567],
  Tirupathur: [12.4930, 78.5663],
  Tiruppur: [11.1085, 77.3411],
  Tiruvallur: [13.1436, 79.9071],
  Tiruvannamalai: [12.2312, 79.0577],
  Tiruvarur: [10.7719, 79.6360],
  Vellore: [12.9165, 79.1325],
  Viluppuram: [11.9401, 79.4861],
  Virudhunagar: [9.5872, 77.9514]
};

export function clearCache() {
  busScheduleCache = null;
  passengerTravelCache = null;
  ticketBookingCache = null;
  busBreakdownCache = null;
}
