import { useData } from '@/context/DataContext';
import { AppLayout } from '@/components/AppLayout';
import { CitySelector } from '@/components/CitySelector';
import { getBusStandsForDistrict, getRoutesForBusStand } from '@/services/csvDataService';
import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Bus, Clock, MapPin } from 'lucide-react';

export default function BusSchedules() {
  const { busSchedules, loading, selectedCity } = useData();
  const [expandedStand, setExpandedStand] = useState<string | null>(null);

  const busStands = useMemo(() => getBusStandsForDistrict(busSchedules, selectedCity), [busSchedules, selectedCity]);

  const getRoutes = (stand: string) => getRoutesForBusStand(busSchedules, selectedCity, stand);

  if (loading) return <AppLayout><div className="flex items-center justify-center h-[60vh]"><div className="h-12 w-12 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div></AppLayout>;

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div>
          <h1 className="page-title text-2xl gradient-text">BUS SCHEDULES</h1>
          <p className="text-sm text-muted-foreground mt-1">View all routes and timings by city</p>
        </div>

        <div className="glass-card rounded-xl p-4">
          <p className="text-xs text-muted-foreground mb-3 font-heading uppercase tracking-wider">Select City</p>
          <CitySelector />
        </div>

        <div className="space-y-3">
          {busStands.length === 0 && (
            <div className="glass-card rounded-xl p-8 text-center text-muted-foreground">
              No bus stands found for {selectedCity}
            </div>
          )}
          {busStands.map(stand => {
            const routes = getRoutes(stand);
            const expanded = expandedStand === stand;
            return (
              <div key={stand} className="glass-card rounded-xl overflow-hidden">
                <button
                  onClick={() => setExpandedStand(expanded ? null : stand)}
                  className="w-full flex items-center justify-between p-4 hover:bg-muted/30 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <MapPin className="h-4 w-4 text-neon-cyan" />
                    </div>
                    <div className="text-left">
                      <p className="font-heading font-semibold text-foreground">{stand}</p>
                      <p className="text-xs text-muted-foreground">{routes.length} routes</p>
                    </div>
                  </div>
                  <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${expanded ? 'rotate-180' : ''}`} />
                </button>

                <AnimatePresence>
                  {expanded && (
                    <motion.div
                      initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
                      className="overflow-hidden border-t border-border"
                    >
                      <div className="overflow-x-auto">
                        <table className="data-table">
                          <thead>
                            <tr>
                              <th>Bus Name</th>
                              <th>Bus No</th>
                              <th>From</th>
                              <th>To</th>
                              <th>Time</th>
                            </tr>
                          </thead>
                          <tbody>
                            {routes.map((r, i) => (
                              <tr key={i}>
                                <td>
                                  <div className="flex items-center gap-2">
                                    <Bus className="h-3 w-3 text-neon-purple" />
                                    <span className="font-medium">{r.BusName}</span>
                                  </div>
                                </td>
                                <td className="font-mono text-neon-cyan text-xs">{r.BusNo}</td>
                                <td>{r.From}</td>
                                <td>{r.To}</td>
                                <td>
                                  <div className="flex items-center gap-1">
                                    <Clock className="h-3 w-3 text-neon-green" />
                                    <span>{r.Time}</span>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </motion.div>
    </AppLayout>
  );
}
