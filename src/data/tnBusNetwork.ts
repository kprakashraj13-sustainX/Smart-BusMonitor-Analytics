export interface BusStand {
  id: string;
  name: string;
  facilities: string[];
}

export interface BusRoute {
  id: string;
  number: string;
  source: string;
  destination: string;
  type: "TNSTC" | "SETC" | "Private";
  departureTime: string;
  arrivalTime: string;
  price: number;
}

export interface District {
  id: string;
  name: string;
  busStants: BusStand[]; // the interface in the original has a typo: `busStants`
  routes: BusRoute[];
}

const commonFacilities = ["Waiting Lounge", "Restrooms", "Food Stalls"];

export const tnBusNetwork: District[] = [
  {
    id: "ariyalur", name: "Ariyalur",
    busStants: [
      { id: "ariyalur_bs", name: "Ariyalur Bus Stand", facilities: commonFacilities },
      { id: "jayankondam_bs", name: "Jayankondam Bus Stand", facilities: commonFacilities }
    ],
    routes: [ { id: "ar-ch-1", number: "TNSTC 101", source: "Ariyalur", destination: "Chennai", type: "TNSTC", departureTime: "08:00 AM", arrivalTime: "01:00 PM", price: 300 } ]
  },
  {
    id: "chengalpattu", name: "Chengalpattu",
    busStants: [
      { id: "chengalpattu_bs", name: "Chengalpattu New Bus Stand", facilities: commonFacilities },
      { id: "tambaram_bs", name: "Tambaram Sanatorium", facilities: commonFacilities }
    ],
    routes: [ { id: "cp-ch-1", number: "SETC 102", source: "Chengalpattu", destination: "Madurai", type: "SETC", departureTime: "09:00 PM", arrivalTime: "05:00 AM", price: 700 } ]
  },
  {
    id: "chennai", name: "Chennai",
    busStants: [
      { id: "cmbt", name: "CMBT Koyambedu", facilities: [...commonFacilities, "Metro Connectivity"] },
      { id: "kcbt", name: "Kilambakkam KCBT", facilities: [...commonFacilities, "AC Waiting Hall"] },
      { id: "mmbt", name: "Madhavaram MMBT", facilities: commonFacilities }
    ],
    routes: [
      { id: "ch-md-1", number: "SETC AC Sleeper", source: "Kilambakkam KCBT", destination: "Madurai", type: "SETC", departureTime: "10:00 PM", arrivalTime: "06:00 AM", price: 950 },
      { id: "ch-cb-1", number: "Private 1X", source: "CMBT Koyambedu", destination: "Coimbatore", type: "Private", departureTime: "09:30 PM", arrivalTime: "05:30 AM", price: 1100 }
    ]
  },
  {
    id: "coimbatore", name: "Coimbatore",
    busStants: [
      { id: "gandhipuram", name: "Gandhipuram", facilities: commonFacilities },
      { id: "singanallur", name: "Singanallur", facilities: commonFacilities },
      { id: "ukkadam", name: "Ukkadam", facilities: commonFacilities }
    ],
    routes: [ { id: "cb-ch-1", number: "TNSTC Link", source: "Gandhipuram", destination: "Chennai", type: "TNSTC", departureTime: "11:00 PM", arrivalTime: "07:00 AM", price: 600 } ]
  },
  {
    id: "cuddalore", name: "Cuddalore",
    busStants: [
      { id: "cuddalore_bs", name: "Cuddalore Port BS", facilities: commonFacilities },
      { id: "chidambaram_bs", name: "Chidambaram Bus Stand", facilities: commonFacilities }
    ],
    routes: [ { id: "cu-ch-1", number: "SETC Fast", source: "Cuddalore Port BS", destination: "Chennai", type: "SETC", departureTime: "06:00 AM", arrivalTime: "10:00 AM", price: 250 } ]
  },
  {
    id: "dharmapuri", name: "Dharmapuri",
    busStants: [
      { id: "dharmapuri_bs", name: "Dharmapuri Town BS", facilities: commonFacilities },
      { id: "pennagaram_bs", name: "Pennagaram BS", facilities: commonFacilities }
    ],
    routes: [ { id: "dh-sl-1", number: "TNSTC", source: "Dharmapuri", destination: "Salem", type: "TNSTC", departureTime: "10:00 AM", arrivalTime: "11:30 AM", price: 80 } ]
  },
  {
    id: "dindigul", name: "Dindigul",
    busStants: [
      { id: "kamajar_bs", name: "Kamajar Bus Stand", facilities: commonFacilities },
      { id: "palani_bs", name: "Palani Bus Stand", facilities: commonFacilities }
    ],
    routes: [ { id: "dg-md-1", number: "TNSTC", source: "Dindigul", destination: "Madurai", type: "TNSTC", departureTime: "01:00 PM", arrivalTime: "02:30 PM", price: 100 } ]
  },
  {
    id: "erode", name: "Erode",
    busStants: [
      { id: "erode_bs", name: "Erode Central BS", facilities: commonFacilities },
      { id: "gobichettipalayam_bs", name: "Gobichettipalayam BS", facilities: commonFacilities }
    ],
    routes: [ { id: "er-cb-1", number: "TNSTC", source: "Erode Central BS", destination: "Coimbatore", type: "TNSTC", departureTime: "08:00 AM", arrivalTime: "10:30 AM", price: 120 } ]
  },
  {
    id: "kallakurichi", name: "Kallakurichi",
    busStants: [{ id: "kallakurichi_bs", name: "Kallakurichi New BS", facilities: commonFacilities }],
    routes: [ { id: "kk-ch-1", number: "SETC", source: "Kallakurichi", destination: "Chennai", type: "SETC", departureTime: "11:00 PM", arrivalTime: "04:30 AM", price: 400 } ]
  },
  {
    id: "kanchipuram", name: "Kanchipuram",
    busStants: [
      { id: "kanchipuram_bs", name: "Kanchipuram BS", facilities: commonFacilities },
      { id: "sriperumbudur_bs", name: "Sriperumbudur BS", facilities: commonFacilities }
    ],
    routes: [ { id: "kp-ch-1", number: "TNSTC City", source: "Kanchipuram BS", destination: "Chennai", type: "TNSTC", departureTime: "07:00 AM", arrivalTime: "08:30 AM", price: 70 } ]
  },
  {
    id: "kanyakumari", name: "Kanyakumari",
    busStants: [
      { id: "nagercoil_bs", name: "Nagercoil Vadasery", facilities: commonFacilities },
      { id: "kanyakumari_bs", name: "Kanyakumari BS", facilities: commonFacilities }
    ],
    routes: [ { id: "ky-ch-1", number: "SETC Ultra", source: "Kanyakumari BS", destination: "Chennai", type: "SETC", departureTime: "06:00 PM", arrivalTime: "08:00 AM", price: 1200 } ]
  },
  {
    id: "karur", name: "Karur",
    busStants: [
      { id: "karur_bs", name: "Karur New BS", facilities: commonFacilities },
      { id: "kulithalai_bs", name: "Kulithalai BS", facilities: commonFacilities }
    ],
    routes: [ { id: "kr-ma-1", number: "TNSTC", source: "Karur New BS", destination: "Madurai", type: "TNSTC", departureTime: "09:00 AM", arrivalTime: "12:00 PM", price: 180 } ]
  },
  {
    id: "krishnagiri", name: "Krishnagiri",
    busStants: [
      { id: "krishnagiri_bs", name: "Krishnagiri New BS", facilities: commonFacilities },
      { id: "hosur_bs", name: "Hosur BS", facilities: commonFacilities }
    ],
    routes: [ { id: "kg-ba-1", number: "SETC", source: "Krishnagiri", destination: "Bengaluru", type: "SETC", departureTime: "06:00 AM", arrivalTime: "08:30 AM", price: 200 } ]
  },
  {
    id: "madurai", name: "Madurai",
    busStants: [
      { id: "mattuthavani", name: "Mattuthavani MGR BS", facilities: commonFacilities },
      { id: "arapalayam", name: "Arapalayam", facilities: commonFacilities }
    ],
    routes: [ { id: "md-ch-1", number: "SETC Sleeper", source: "Mattuthavani MGR BS", destination: "Chennai", type: "SETC", departureTime: "10:30 PM", arrivalTime: "06:30 AM", price: 850 } ]
  },
  {
    id: "mayiladuthurai", name: "Mayiladuthurai",
    busStants: [
      { id: "mayiladuthurai_bs", name: "Mayiladuthurai New BS", facilities: commonFacilities },
      { id: "sirkazhi_bs", name: "Sirkazhi BS", facilities: commonFacilities }
    ],
    routes: [ { id: "my-ch-1", number: "TNSTC Fast", source: "Mayiladuthurai", destination: "Chennai", type: "TNSTC", departureTime: "11:00 PM", arrivalTime: "05:00 AM", price: 400 } ]
  },
  {
    id: "nagapattinam", name: "Nagapattinam",
    busStants: [
      { id: "nagapattinam_bs", name: "Nagapattinam New BS", facilities: commonFacilities },
      { id: "velankanni_bs", name: "Velankanni BS", facilities: commonFacilities }
    ],
    routes: [ { id: "np-tr-1", number: "TNSTC", source: "Nagapattinam", destination: "Trichy", type: "TNSTC", departureTime: "02:00 PM", arrivalTime: "05:00 PM", price: 180 } ]
  },
  {
    id: "namakkal", name: "Namakkal",
    busStants: [
      { id: "namakkal_bs", name: "Namakkal Bus Stand", facilities: commonFacilities },
      { id: "tiruchengode_bs", name: "Tiruchengode BS", facilities: commonFacilities }
    ],
    routes: [ { id: "nm-sl-1", number: "TNSTC", source: "Namakkal", destination: "Salem", type: "TNSTC", departureTime: "09:00 AM", arrivalTime: "10:00 AM", price: 50 } ]
  },
  {
    id: "nilgiris", name: "Nilgiris",
    busStants: [
      { id: "ooty_bs", name: "Ooty ATC BS", facilities: commonFacilities },
      { id: "coonoor_bs", name: "Coonoor BS", facilities: commonFacilities }
    ],
    routes: [ { id: "nl-cb-1", number: "TNSTC Hill", source: "Ooty ATC BS", destination: "Coimbatore", type: "TNSTC", departureTime: "10:00 AM", arrivalTime: "01:00 PM", price: 150 } ]
  },
  {
    id: "perambalur", name: "Perambalur",
    busStants: [{ id: "perambalur_bs", name: "Perambalur New BS", facilities: commonFacilities }],
    routes: [ { id: "pr-tr-1", number: "TNSTC", source: "Perambalur", destination: "Trichy", type: "TNSTC", departureTime: "08:00 AM", arrivalTime: "09:30 AM", price: 80 } ]
  },
  {
    id: "pudukkottai", name: "Pudukkottai",
    busStants: [
      { id: "pudukkottai_bs", name: "Pudukkottai New BS", facilities: commonFacilities },
      { id: "aranthangi_bs", name: "Aranthangi BS", facilities: commonFacilities }
    ],
    routes: [ { id: "pd-md-1", number: "TNSTC", source: "Pudukkottai", destination: "Madurai", type: "TNSTC", departureTime: "07:00 AM", arrivalTime: "10:00 AM", price: 150 } ]
  },
  {
    id: "ramanathapuram", name: "Ramanathapuram",
    busStants: [
      { id: "ramanathapuram_bs", name: "Ramanathapuram BS", facilities: commonFacilities },
      { id: "rameswaram_bs", name: "Rameswaram BS", facilities: commonFacilities }
    ],
    routes: [ { id: "rm-md-1", number: "SETC", source: "Rameswaram BS", destination: "Madurai", type: "SETC", departureTime: "06:00 AM", arrivalTime: "10:00 AM", price: 200 } ]
  },
  {
    id: "ranipet", name: "Ranipet",
    busStants: [
      { id: "ranipet_bs", name: "Ranipet New BS", facilities: commonFacilities },
      { id: "arakkonam_bs", name: "Arakkonam BS", facilities: commonFacilities }
    ],
    routes: [ { id: "rp-ch-1", number: "TNSTC", source: "Ranipet", destination: "Chennai", type: "TNSTC", departureTime: "08:00 AM", arrivalTime: "10:30 AM", price: 120 } ]
  },
  {
    id: "salem", name: "Salem",
    busStants: [
      { id: "salem_bs", name: "Salem New BS", facilities: commonFacilities },
      { id: "attur_bs", name: "Attur BS", facilities: commonFacilities }
    ],
    routes: [ { id: "sl-ch-1", number: "SETC 222", source: "Salem New BS", destination: "Chennai", type: "SETC", departureTime: "11:00 PM", arrivalTime: "05:30 AM", price: 600 } ]
  },
  {
    id: "sivaganga", name: "Sivaganga",
    busStants: [
      { id: "sivaganga_bs", name: "Sivaganga BS", facilities: commonFacilities },
      { id: "karaikudi_bs", name: "Karaikudi New BS", facilities: commonFacilities }
    ],
    routes: [ { id: "sg-md-1", number: "TNSTC", source: "Karaikudi New BS", destination: "Madurai", type: "TNSTC", departureTime: "08:00 AM", arrivalTime: "10:00 AM", price: 100 } ]
  },
  {
    id: "tenkasi", name: "Tenkasi",
    busStants: [
      { id: "tenkasi_bs", name: "Tenkasi New BS", facilities: commonFacilities },
      { id: "sengottai_bs", name: "Sengottai BS", facilities: commonFacilities }
    ],
    routes: [ { id: "tk-md-1", number: "TNSTC Express", source: "Tenkasi", destination: "Madurai", type: "TNSTC", departureTime: "09:00 PM", arrivalTime: "01:00 AM", price: 250 } ]
  },
  {
    id: "thanjavur", name: "Thanjavur",
    busStants: [
      { id: "thanjavur_bs", name: "Thanjavur New BS", facilities: commonFacilities },
      { id: "kumbakonam_bs", name: "Kumbakonam BS", facilities: commonFacilities }
    ],
    routes: [ { id: "tj-ch-1", number: "SETC Fast", source: "Thanjavur New BS", destination: "Chennai", type: "SETC", departureTime: "10:00 PM", arrivalTime: "05:00 AM", price: 500 } ]
  },
  {
    id: "theni", name: "Theni",
    busStants: [
      { id: "theni_bs", name: "Theni Karnan BS", facilities: commonFacilities },
      { id: "periyakulam_bs", name: "Periyakulam BS", facilities: commonFacilities }
    ],
    routes: [ { id: "tn-md-1", number: "TNSTC Link", source: "Theni Karnan BS", destination: "Madurai", type: "TNSTC", departureTime: "07:00 AM", arrivalTime: "09:00 AM", price: 90 } ]
  },
  {
    id: "thoothukudi", name: "Thoothukudi",
    busStants: [
      { id: "thoothukudi_bs", name: "Thoothukudi New BS", facilities: commonFacilities },
      { id: "kovilpatti_bs", name: "Kovilpatti BS", facilities: commonFacilities }
    ],
    routes: [ { id: "tt-ch-1", number: "SETC Ultra", source: "Thoothukudi New BS", destination: "Chennai", type: "SETC", departureTime: "08:00 PM", arrivalTime: "06:00 AM", price: 850 } ]
  },
  {
    id: "tiruchirappalli", name: "Tiruchirappalli",
    busStants: [
      { id: "trichy_central", name: "Trichy Central BS", facilities: commonFacilities },
      { id: "chatram_bs", name: "Chatram BS", facilities: commonFacilities }
    ],
    routes: [ { id: "tr-ch-1", number: "SETC Super Fast", source: "Trichy Central BS", destination: "Chennai", type: "SETC", departureTime: "11:00 PM", arrivalTime: "05:00 AM", price: 450 } ]
  },
  {
    id: "tirunelveli", name: "Tirunelveli",
    busStants: [
      { id: "tirunelveli_bs", name: "Tirunelveli New BS (Vannarpettai)", facilities: commonFacilities },
      { id: "palayamkottai_bs", name: "Palayamkottai BS", facilities: commonFacilities }
    ],
    routes: [ { id: "tv-ch-1", number: "Private AC", source: "Tirunelveli New BS", destination: "Chennai", type: "Private", departureTime: "09:30 PM", arrivalTime: "07:30 AM", price: 1100 } ]
  },
  {
    id: "tirupathur", name: "Tirupathur",
    busStants: [
      { id: "tirupathur_bs", name: "Tirupathur BS", facilities: commonFacilities },
      { id: "ambur_bs", name: "Ambur BS", facilities: commonFacilities }
    ],
    routes: [ { id: "tp-vl-1", number: "TNSTC", source: "Tirupathur", destination: "Vellore", type: "TNSTC", departureTime: "08:00 AM", arrivalTime: "10:30 AM", price: 120 } ]
  },
  {
    id: "tiruppur", name: "Tiruppur",
    busStants: [
      { id: "tiruppur_bs", name: "Tiruppur New BS", facilities: commonFacilities },
      { id: "palladam_bs", name: "Palladam BS", facilities: commonFacilities }
    ],
    routes: [ { id: "tu-cb-1", number: "TNSTC City", source: "Tiruppur New BS", destination: "Coimbatore", type: "TNSTC", departureTime: "07:00 AM", arrivalTime: "08:30 AM", price: 60 } ]
  },
  {
    id: "tiruvallur", name: "Tiruvallur",
    busStants: [
      { id: "tiruvallur_bs", name: "Tiruvallur BS", facilities: commonFacilities },
      { id: "avadi_bs", name: "Avadi BS", facilities: commonFacilities }
    ],
    routes: [ { id: "tvl-ch-1", number: "MTC Link", source: "Tiruvallur", destination: "Chennai", type: "TNSTC", departureTime: "06:00 AM", arrivalTime: "07:30 AM", price: 40 } ]
  },
  {
    id: "tiruvannamalai", name: "Tiruvannamalai",
    busStants: [
      { id: "tiruvannamalai_bs", name: "Tiruvannamalai Central BS", facilities: commonFacilities },
      { id: "polur_bs", name: "Polur BS", facilities: commonFacilities }
    ],
    routes: [ { id: "tvm-ch-1", number: "SETC", source: "Tiruvannamalai", destination: "Chennai", type: "SETC", departureTime: "05:00 AM", arrivalTime: "09:00 AM", price: 200 } ]
  },
  {
    id: "tiruvarur", name: "Tiruvarur",
    busStants: [
      { id: "tiruvarur_bs", name: "Tiruvarur BS", facilities: commonFacilities },
      { id: "mannargudi_bs", name: "Mannargudi BS", facilities: commonFacilities }
    ],
    routes: [ { id: "tvr-tj-1", number: "TNSTC Local", source: "Tiruvarur", destination: "Thanjavur", type: "TNSTC", departureTime: "09:00 AM", arrivalTime: "10:30 AM", price: 70 } ]
  },
  {
    id: "vellore", name: "Vellore",
    busStants: [
      { id: "vellore_bs", name: "Vellore New BS", facilities: commonFacilities },
      { id: "gudiyatham_bs", name: "Gudiyatham BS", facilities: commonFacilities }
    ],
    routes: [ { id: "vl-ch-1", number: "SETC AC", source: "Vellore New BS", destination: "Chennai", type: "SETC", departureTime: "07:00 AM", arrivalTime: "10:00 AM", price: 250 } ]
  },
  {
    id: "viluppuram", name: "Viluppuram",
    busStants: [
      { id: "viluppuram_bs", name: "Viluppuram New BS", facilities: commonFacilities },
      { id: "tindivanam_bs", name: "Tindivanam BS", facilities: commonFacilities }
    ],
    routes: [ { id: "vp-ch-1", number: "SETC Fast", source: "Viluppuram", destination: "Chennai", type: "SETC", departureTime: "06:00 AM", arrivalTime: "09:00 AM", price: 180 } ]
  },
  {
    id: "virudhunagar", name: "Virudhunagar",
    busStants: [
      { id: "virudhunagar_bs", name: "Virudhunagar BS", facilities: commonFacilities },
      { id: "sivakasi_bs", name: "Sivakasi BS", facilities: commonFacilities }
    ],
    routes: [ { id: "vn-md-1", number: "TNSTC", source: "Virudhunagar", destination: "Madurai", type: "TNSTC", departureTime: "08:00 AM", arrivalTime: "09:30 AM", price: 80 } ]
  }
];
