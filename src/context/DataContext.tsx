import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  getBusSchedules, getPassengerTravel, getTicketBookings, getBusBreakdowns,
  BusSchedule, PassengerTravel, TicketBooking, BusBreakdown, CITIES
} from '@/services/csvDataService';

interface DataContextType {
  busSchedules: BusSchedule[];
  passengerTravel: PassengerTravel[];
  ticketBookings: TicketBooking[];
  busBreakdowns: BusBreakdown[];
  loading: boolean;
  selectedCity: string;
  setSelectedCity: (city: string) => void;
}

const DataContext = createContext<DataContextType | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [busSchedules, setBusSchedules] = useState<BusSchedule[]>([]);
  const [passengerTravel, setPassengerTravel] = useState<PassengerTravel[]>([]);
  const [ticketBookings, setTicketBookings] = useState<TicketBooking[]>([]);
  const [busBreakdowns, setBusBreakdowns] = useState<BusBreakdown[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCity, setSelectedCity] = useState<string>(CITIES[0]);

  useEffect(() => {
    Promise.all([
      getBusSchedules(),
      getPassengerTravel(),
      getTicketBookings(),
      getBusBreakdowns(),
    ]).then(([schedules, travel, bookings, breakdowns]) => {
      setBusSchedules(schedules);
      setPassengerTravel(travel);
      setTicketBookings(bookings);
      setBusBreakdowns(breakdowns);
      setLoading(false);
    });
  }, []);

  return (
    <DataContext.Provider value={{
      busSchedules, passengerTravel, ticketBookings, busBreakdowns,
      loading, selectedCity, setSelectedCity
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
