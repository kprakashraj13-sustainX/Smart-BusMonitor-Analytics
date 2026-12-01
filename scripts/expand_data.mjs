import fs from 'fs';
import Papa from 'papaparse';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '../public/data');

const NEW_DISTRICTS = ['Kanyakumari', 'Thanjavur', 'Dindigul', 'Karur', 'Nagercoil'];
const NEW_BUS_STANDS = {
  'Kanyakumari': ['Central Bus Stand', 'Vivekananda Stand', 'Beach Terminus', 'Agastheeshwaram Depot'],
  'Thanjavur': ['Old Bus Stand', 'New Bus Stand', 'Medical College Stand', 'Vallam Depot'],
  'Dindigul': ['Kamparayapatti Stand', 'Palani Road Terminus', 'Railway Station Depot'],
  'Karur': ['Main Bus Stand', 'Pasupathipalayam', 'Vengamedu Depot'],
  'Nagercoil': ['Anna Bus Stand', 'Vadasery Bus Stand', 'Kottar Depot', 'Christopher Stand']
};
const BUS_NAMES = ['SETC Super Deluxe', 'TNSTC Ordinary', 'City Express', 'Mofussil Luxury', 'Night Rider', 'AC Sleeper', 'Ultra Deluxe', 'Town Bus', 'RedBus Connect'];
const REASONS = ['Engine Overheating', 'Flat Tire', 'Brake Failure', 'Electrical Issue', 'Transmission Fault', 'Accident', 'Coolant Leak', 'A/C Malfunction'];
const STATUSES = ['Reported', 'Mechanic En Route', 'Under Repair', 'Bus Replaced', 'Resolved'];

// Helpers
const rIdx = (arr) => Math.floor(Math.random() * arr.length);
const rItem = (arr) => arr[rIdx(arr)];
const rNum = (min, max) => Math.floor(Math.random() * (max - min + 1) + min);
const rDate = () => {
  const d = new Date(Date.now() - rNum(0, 30) * 24 * 60 * 60 * 1000);
  return d.toISOString().split('T')[0];
};
const rTime = () => `${String(rNum(5, 22)).padStart(2, '0')}:${String(rNum(0, 59)).padStart(2, '0')}`;

const generateId = (prefix) => `${prefix}${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

async function processCSV(filename, generator, countPerDistrict) {
  const filePath = path.join(DATA_DIR, filename);
  const text = fs.readFileSync(filePath, 'utf-8');
  const parsed = Papa.parse(text, { header: true, skipEmptyLines: true });
  
  if (parsed.errors.length) {
    console.error(`Errors in ${filename}:`, parsed.errors);
  }

  const existingData = parsed.data;
  console.log(`Original ${filename}: ${existingData.length} rows`);

  for (const district of NEW_DISTRICTS) {
    for (let i = 0; i < countPerDistrict; i++) {
      existingData.push(generator(district));
    }
  }

  const newCsv = Papa.unparse(existingData);
  fs.writeFileSync(filePath, newCsv, 'utf-8');
  console.log(`Updated ${filename}: ${existingData.length} rows\n`);
}

async function run() {
  console.log('Generating additional data for 5 new districts...');

  // 1. Bus Schedule (30 per district)
  await processCSV('bus_schedule.csv', (district) => ({
    District: district,
    BusStand: rItem(NEW_BUS_STANDS[district]),
    BusName: rItem(BUS_NAMES),
    From: district,
    To: Math.random() > 0.5 ? rItem(NEW_DISTRICTS.filter(d => d !== district)) : 'Chennai',
    BusNo: `TN ${rNum(60, 99)} N ${rNum(1000, 9999)}`,
    Time: rTime()
  }), 30);

  const schedulesFile = fs.readFileSync(path.join(DATA_DIR, 'bus_schedule.csv'), 'utf-8');
  const schedules = Papa.parse(schedulesFile, { header: true, skipEmptyLines: true }).data;

  // 2. Passenger Travel (60 per district)
  await processCSV('passenger_travel.csv', (district) => {
    const s = rItem(schedules.filter(s => s.District === district)) || rItem(schedules);
    return {
      PassengerID: generateId('P'),
      PassengerName: `Passenger_${rNum(100, 9000)}`,
      Age: String(rNum(18, 75)),
      Gender: rItem(['Male', 'Female', 'Other']),
      DistrictFrom: Math.random() > 0.5 ? district : s.To,
      DistrictTo: Math.random() > 0.5 ? s.To : district,
      BusName: s.BusName,
      BusNo: s.BusNo,
      SeatNo: String(rNum(1, 45)),
      TicketType: rItem(['Standard', 'Premium', 'Concession']),
      Fare: String(rNum(50, 800)),
      PaymentMethod: rItem(['UPI', 'Card', 'Cash', 'Wallet']),
      TravelDate: rDate(),
      TravelTime: s.Time
    };
  }, 60);

  // 3. Ticket Booking (40 per district)
  await processCSV('ticket_booking.csv', (district) => {
    const s = rItem(schedules.filter(s => s.District === district)) || rItem(schedules);
    return {
      BookingID: generateId('B'),
      PassengerName: `Booker_${rNum(100, 9000)}`,
      DistrictFrom: district,
      DistrictTo: s.To,
      BusName: s.BusName,
      BusNo: s.BusNo,
      SeatNo: String(rNum(1, 45)),
      TicketType: rItem(['Standard', 'Premium']),
      Fare: String(rNum(100, 800)),
      PaymentMethod: rItem(['UPI', 'Card', 'NetBanking']),
      BookingDate: rDate(),
      TravelDate: rDate(),
      TravelTime: s.Time,
      Status: rItem(['Confirmed', 'Confirmed', 'Cancelled', 'Pending'])
    };
  }, 40);

  // 4. Bus Breakdown (10 per district)
  await processCSV('bus_breakdown.csv', (district) => {
    const s = rItem(schedules.filter(s => s.District === district)) || rItem(schedules);
    const status = rItem(STATUSES);
    return {
      RecordID: generateId('BR'),
      District: district,
      BusStand: s.BusStand,
      BusNo: s.BusNo,
      RouteFrom: s.From,
      RouteTo: s.To,
      BreakdownLocation: `${district} Highway ${rNum(1, 10)} km milestone`,
      Date: rDate(),
      Time: rTime(),
      Reason: rItem(REASONS),
      ReplacementBus: status === 'Bus Replaced' ? `TN ${rNum(60, 99)} N ${rNum(1000, 9999)}` : '',
      Status: status
    };
  }, 10);

  console.log('Data generation complete!');
}

run();
