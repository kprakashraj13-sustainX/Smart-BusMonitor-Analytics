const fs = require('fs');
const path = require('path');

const districtsData = [
  { name: 'Ariyalur', coords: [11.1400, 79.0786], stands: ['Ariyalur Bus Stand', 'Jayankondam Bus Stand'] },
  { name: 'Chengalpattu', coords: [12.6939, 79.9756], stands: ['Chengalpattu New Bus Stand', 'Tambaram Sanatorium'] },
  { name: 'Chennai', coords: [13.0827, 80.2707], stands: ['CMBT Koyambedu', 'Kilambakkam KCBT', 'Madhavaram MMBT'] },
  { name: 'Coimbatore', coords: [11.0168, 76.9558], stands: ['Gandhipuram', 'Singanallur', 'Ukkadam'] },
  { name: 'Cuddalore', coords: [11.7480, 79.7714], stands: ['Cuddalore Port BS', 'Chidambaram Bus Stand'] },
  { name: 'Dharmapuri', coords: [12.1211, 78.1582], stands: ['Dharmapuri Town BS', 'Pennagaram BS'] },
  { name: 'Dindigul', coords: [10.3673, 77.9803], stands: ['Kamajar Bus Stand', 'Palani Bus Stand'] },
  { name: 'Erode', coords: [11.3410, 77.7172], stands: ['Erode Central BS', 'Gobichettipalayam BS'] },
  { name: 'Kallakurichi', coords: [11.7383, 78.9639], stands: ['Kallakurichi New BS'] },
  { name: 'Kanchipuram', coords: [12.8185, 79.6946], stands: ['Kanchipuram BS', 'Sriperumbudur BS'] },
  { name: 'Kanyakumari', coords: [8.0883, 77.5385], stands: ['Nagercoil Vadasery', 'Kanyakumari BS'] },
  { name: 'Karur', coords: [10.9504, 78.0833], stands: ['Karur New BS', 'Kulithalai BS'] },
  { name: 'Krishnagiri', coords: [12.5186, 78.2137], stands: ['Krishnagiri New BS', 'Hosur BS'] },
  { name: 'Madurai', coords: [9.9252, 78.1198], stands: ['Mattuthavani MGR BS', 'Arapalayam'] },
  { name: 'Mayiladuthurai', coords: [11.1085, 79.6534], stands: ['Mayiladuthurai New BS', 'Sirkazhi BS'] },
  { name: 'Nagapattinam', coords: [10.7656, 79.8424], stands: ['Nagapattinam New BS', 'Velankanni BS'] },
  { name: 'Namakkal', coords: [11.2189, 78.1673], stands: ['Namakkal Bus Stand', 'Tiruchengode BS'] },
  { name: 'Nilgiris', coords: [11.3996, 76.7118], stands: ['Ooty ATC BS', 'Coonoor BS'] },
  { name: 'Perambalur', coords: [11.2342, 78.8803], stands: ['Perambalur New BS'] },
  { name: 'Pudukkottai', coords: [10.3797, 78.8208], stands: ['Pudukkottai New BS', 'Aranthangi BS'] },
  { name: 'Ramanathapuram', coords: [9.3639, 78.8320], stands: ['Ramanathapuram BS', 'Rameswaram BS'] },
  { name: 'Ranipet', coords: [12.9272, 79.3333], stands: ['Ranipet New BS', 'Arakkonam BS'] },
  { name: 'Salem', coords: [11.6643, 78.1460], stands: ['Salem New BS', 'Attur BS'] },
  { name: 'Sivaganga', coords: [9.8433, 78.4809], stands: ['Sivaganga BS', 'Karaikudi New BS'] },
  { name: 'Tenkasi', coords: [8.9604, 77.3152], stands: ['Tenkasi New BS', 'Sengottai BS'] },
  { name: 'Thanjavur', coords: [10.7867, 79.1378], stands: ['Thanjavur New BS', 'Kumbakonam BS'] },
  { name: 'Theni', coords: [10.0104, 77.4768], stands: ['Theni Karnan BS', 'Periyakulam BS'] },
  { name: 'Thoothukudi', coords: [8.7642, 78.1348], stands: ['Thoothukudi New BS', 'Kovilpatti BS'] },
  { name: 'Tiruchirappalli', coords: [10.7905, 78.7047], stands: ['Trichy Central BS', 'Chatram BS'] },
  { name: 'Tirunelveli', coords: [8.7139, 77.7567], stands: ['Tirunelveli New BS (Vannarpettai)', 'Palayamkottai BS'] },
  { name: 'Tirupathur', coords: [12.4930, 78.5663], stands: ['Tirupathur BS', 'Ambur BS', 'Vaniyambadi BS'] },
  { name: 'Tiruppur', coords: [11.1085, 77.3411], stands: ['Tiruppur New BS', 'Palladam BS'] },
  { name: 'Tiruvallur', coords: [13.1436, 79.9071], stands: ['Tiruvallur BS', 'Avadi BS'] },
  { name: 'Tiruvannamalai', coords: [12.2312, 79.0577], stands: ['Tiruvannamalai Central BS', 'Polur BS'] },
  { name: 'Tiruvarur', coords: [10.7719, 79.6360], stands: ['Tiruvarur BS', 'Mannargudi BS'] },
  { name: 'Vellore', coords: [12.9165, 79.1325], stands: ['Vellore New BS', 'Gudiyatham BS'] },
  { name: 'Viluppuram', coords: [11.9401, 79.4861], stands: ['Viluppuram New BS', 'Tindivanam BS'] },
  { name: 'Virudhunagar', coords: [9.5872, 77.9514], stands: ['Virudhunagar BS', 'Sivakasi BS', 'Rajapalayam BS'] }
];

// Helper to write CSV
function writeCsv(filename, headers, rows) {
  const filePath = path.join(__dirname, '..', 'public', 'data', filename);
  const csvContent = [
    headers.join(','),
    ...rows.map(row => headers.map(header => `"${(row[header] || '').toString().replace(/"/g, '""')}"`).join(','))
  ].join('\n');
  fs.writeFileSync(filePath, csvContent);
  console.log(`Generated ${filename} with ${rows.length} rows.`);
}

// Random helpers
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomChoice = (arr) => arr[randomInt(0, arr.length - 1)];

const firstNames = ['Arun', 'Ramesh', 'Karthik', 'Suresh', 'Priya', 'Deepa', 'Sneha', 'Meena', 'Ganesh', 'Kumar', 'Vijay', 'Vignesh', 'Aarthi', 'Rajesh', 'Anitha'];
const generateName = () => `${randomChoice(firstNames)} ${String.fromCharCode(65 + randomInt(0, 25))}.`;
const generateDate = (start, end) => new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime())).toISOString().split('T')[0];
const pad = (n) => n.toString().padStart(2, '0');
const generateTime = () => `${pad(randomInt(0, 23))}:${pad(randomInt(0, 5) * 10)}`;

const BUSTYPES = ["TNSTC", "SETC", "Private"];
const TICKET_TYPES = ["Regular", "AC Sleeper", "Semi Sleeper"];
const PAYMENTS = ["UPI", "Card", "Cash"];
const GENDERS = ["Male", "Female"];
const BREAKDOWN_REASONS = ["Engine Failure", "Flat Tire", "Brake Issue", "Battery Dead", "Overheating"];

// 1. Bus Schedule
const schedules = [];
for (let i = 0; i < 500; i++) {
  const districtFrom = randomChoice(districtsData);
  const busStand = randomChoice(districtFrom.stands);
  let districtTo = randomChoice(districtsData);
  while (districtTo.name === districtFrom.name) districtTo = randomChoice(districtsData);
  
  schedules.push({
    District: districtFrom.name,
    BusStand: busStand,
    BusName: randomChoice(BUSTYPES) + ' Express',
    From: districtFrom.name,
    To: districtTo.name,
    BusNo: `TN ${pad(randomInt(1, 99))} ${String.fromCharCode(65+randomInt(0,25))}${String.fromCharCode(65+randomInt(0,25))} ${pad(randomInt(1000, 9999))}`,
    Time: generateTime()
  });
}
writeCsv('bus_schedule.csv', ['District','BusStand','BusName','From','To','BusNo','Time'], schedules);

// 2. Passenger Travel
const passengers = [];
const today = new Date();
const lastMonth = new Date(today);
lastMonth.setMonth(today.getMonth() - 1);

for (let i = 0; i < 2000; i++) {
  const districtFrom = randomChoice(districtsData);
  const districtTo = randomChoice(districtsData);
  
  passengers.push({
    PassengerID: `P${10000 + i}`,
    PassengerName: generateName(),
    Age: randomInt(18, 65).toString(),
    Gender: randomChoice(GENDERS),
    DistrictFrom: districtFrom.name,
    DistrictTo: districtTo.name,
    BusName: randomChoice(BUSTYPES),
    BusNo: `TN ${pad(randomInt(1, 99))} X ${pad(randomInt(1000, 9999))}`,
    SeatNo: randomInt(1, 40).toString(),
    TicketType: randomChoice(TICKET_TYPES),
    Fare: randomInt(150, 1500).toString(),
    PaymentMethod: randomChoice(PAYMENTS),
    TravelDate: generateDate(lastMonth, today),
    TravelTime: generateTime()
  });
}
writeCsv('passenger_travel.csv', Object.keys(passengers[0]), passengers);

// 3. Ticket Booking
const bookings = [];
for (let i = 0; i < 1500; i++) {
  const districtFrom = randomChoice(districtsData);
  const districtTo = randomChoice(districtsData);
  const travelDate = new Date(today.getTime() + Math.random() * 10 * 24 * 60 * 60 * 1000); // 10 days in future
  const bookingDate = new Date(travelDate.getTime() - Math.random() * 5 * 24 * 60 * 60 * 1000); 
  
  bookings.push({
    BookingID: `B${20000 + i}`,
    PassengerName: generateName(),
    DistrictFrom: districtFrom.name,
    DistrictTo: districtTo.name,
    BusName: randomChoice(BUSTYPES),
    BusNo: `TN ${pad(randomInt(1, 99))} Z ${pad(randomInt(1000, 9999))}`,
    SeatNo: randomInt(1, 40).toString(),
    TicketType: randomChoice(TICKET_TYPES),
    Fare: randomInt(150, 1500).toString(),
    PaymentMethod: randomChoice(PAYMENTS),
    BookingDate: bookingDate.toISOString().split('T')[0],
    TravelDate: travelDate.toISOString().split('T')[0],
    TravelTime: generateTime(),
    Status: Math.random() > 0.1 ? 'Confirmed' : 'Cancelled'
  });
}
writeCsv('ticket_booking.csv', Object.keys(bookings[0]), bookings);

// 4. Bus Breakdown
const breakdowns = [];
for (let i = 0; i < 300; i++) {
  const district = randomChoice(districtsData);
  breakdowns.push({
    RecordID: `BR${3000 + i}`,
    District: district.name,
    BusStand: randomChoice(district.stands),
    BusNo: `TN ${pad(randomInt(1, 99))} F ${pad(randomInt(1000, 9999))}`,
    RouteFrom: district.name,
    RouteTo: randomChoice(districtsData).name,
    BreakdownLocation: `${district.name} Highway KM ${randomInt(1, 50)}`,
    Date: generateDate(lastMonth, today),
    Time: generateTime(),
    Reason: randomChoice(BREAKDOWN_REASONS),
    ReplacementBus: `TN ${pad(randomInt(1, 99))} R ${pad(randomInt(1000, 9999))}`,
    Status: Math.random() > 0.3 ? 'Resolved' : 'Pending'
  });
}
writeCsv('bus_breakdown.csv', Object.keys(breakdowns[0]), breakdowns);

console.log("All TN District Mock Data Generated Successfully!");
