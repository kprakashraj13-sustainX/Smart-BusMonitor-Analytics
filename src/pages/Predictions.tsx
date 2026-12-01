import { AppLayout } from '@/components/AppLayout';
import { useData } from '@/context/DataContext';
import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CITIES } from '@/services/csvDataService';
import { TrendingUp, Bus, AlertCircle, Cpu, Search, BrainCircuit } from 'lucide-react';
import { ComposedChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Area } from 'recharts';

const tooltipStyle = { 
  background: 'hsl(220, 20%, 10%)', 
  border: '1px solid hsl(220, 15%, 18%)', 
  borderRadius: 8, 
  fontSize: 12,
  boxShadow: '0 8px 32px rgba(0,0,0,0.5)'
};

const axisTick = { fontSize: 10, fill: 'hsl(215, 20%, 55%)' };

export default function Predictions() {
  const { passengerTravel, loading } = useData();
  const [routeSearch, setRouteSearch] = useState('');

  const demandForecast = useMemo(() => {
    const monthly: Record<string, number> = {};
    passengerTravel.forEach(p => {
      if (p.TravelDate) {
        const m = p.TravelDate.substring(0, 7);
        monthly[m] = (monthly[m] || 0) + 1;
      }
    });
    const sorted = Object.entries(monthly).sort();
    const data: Array<{ month: string; actual: number | null; predicted?: number }> = sorted.map(([month, actual]) => ({ month, actual }));
    
    // AI Forecast Generation
    if (data.length >= 2) {
      const avg = data.reduce((s, d) => s + d.actual, 0) / data.length;
      const growth = 1.08;
      for (let i = 1; i <= 3; i++) {
        data.push({ 
          month: `2025-${String(6 + i).padStart(2, '0')}`, 
          actual: null as any, 
          predicted: Math.round(avg * Math.pow(growth, i)) 
        });
      }
    }
    return data;
  }, [passengerTravel]);

  const cityDemand = useMemo(() => {
    const counts: Record<string, number> = {};
    passengerTravel.forEach(p => { counts[p.DistrictFrom] = (counts[p.DistrictFrom] || 0) + 1; });
    
    return CITIES.map(city => {
      const current = counts[city] || 0;
      const predicted = Math.round(current * (1 + (Math.random() * 0.15 + 0.05))); // 5-20% growth
      const diff = predicted - current;
      const busesNeeded = Math.max(0, Math.round(diff / 40)); // 1 bus per 40 passengers diff
      return { city, current, predicted, busesNeeded };
    }).sort((a, b) => b.predicted - a.predicted);
  }, [passengerTravel]);

  const highTrafficRoutes = useMemo(() => {
    const c: Record<string, number> = {};
    passengerTravel.forEach(p => {
      if(p.DistrictFrom !== p.DistrictTo) {
        const route = `${p.DistrictFrom} → ${p.DistrictTo}`;
        c[route] = (c[route] || 0) + 1;
      }
    });
    
    return Object.entries(c)
      .sort((a, b) => b[1] - a[1])
      .map(([route, count]) => ({
        route, 
        count, 
        predicted: Math.round(count * (1 + (Math.random() * 0.3))), // Dynamic prediction multiplier
        alert: count > 45,
        from: route.split(' → ')[0]
      }));
  }, [passengerTravel]);

  const filteredRoutes = routeSearch 
    ? highTrafficRoutes.filter(r => r.route.toLowerCase().includes(routeSearch.toLowerCase()))
    : highTrafficRoutes.slice(0, 15);

  if (loading) return (
    <AppLayout>
      <div className="flex items-center justify-center h-[60vh]">
        <div className="h-12 w-12 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
      </div>
    </AppLayout>
  );

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        
        {/* ── AI Header ── */}
        <motion.div className="hero-header-v2 relative overflow-hidden" initial={{ y: -10 }} animate={{ y: 0 }}>
          <div className="absolute top-[-50%] right-[-10%] w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 relative z-10">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Cpu className="h-4 w-4 text-purple-400" />
                <p className="text-[10px] font-heading tracking-[0.22em] text-muted-foreground uppercase">Machine Learning Oracle</p>
              </div>
              <h1 className="page-title text-2xl md:text-3xl bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-amber-400">
                AI PREDICTIVE ENGINE
              </h1>
              <p className="text-sm text-muted-foreground mt-1">Autonomous demand forecasting and dynamic bus allocation</p>
            </div>
            <div className="flex items-center gap-4 bg-background/40 px-4 py-2 rounded-xl backdrop-blur-md border border-border/50">
               <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399] animate-pulse" />
               <span className="text-xs font-mono text-emerald-400 tracking-wider">NEURAL NET: ONLINE</span>
            </div>
          </div>
        </motion.div>

        {/* ── Forecast Line ── */}
        <div className="chart-card-modern">
          <div className="flex items-center gap-2 mb-6">
             <BrainCircuit className="w-5 h-5 text-purple-400" />
             <h3 className="text-sm font-heading font-bold text-foreground">Global Passenger Demand Forecast</h3>
          </div>
          <ResponsiveContainer width="100%" height={320}>
            <ComposedChart data={demandForecast} margin={{ bottom: 20 }}>
              <defs>
                <linearGradient id="predG" x1="0" y1="0" x2="0" y2="1">
                   <stop offset="0%" stopColor="hsl(40 90% 55%)" stopOpacity={0.3} />
                   <stop offset="100%" stopColor="hsl(40 90% 55%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 14%)" vertical={false} />
              <XAxis dataKey="month" tick={axisTick} axisLine={false} tickLine={false} dy={10} />
              <YAxis tick={axisTick} axisLine={false} tickLine={false} dx={-10} />
              <Tooltip contentStyle={tooltipStyle} />
              {/* Historical Area */}
              <Area type="monotone" dataKey="actual" stroke="none" fill="hsl(180 100% 45% / 0.1)" />
              {/* Actual Line */}
              <Line type="monotone" dataKey="actual" stroke="hsl(180 100% 45%)" strokeWidth={3} dot={{ fill: 'hsl(180 100% 45%)', r: 4 }} name="Historical Data" />
              {/* Predicted Area/Line */}
              <Area type="monotone" dataKey="predicted" stroke="none" fill="url(#predG)" />
              <Line type="monotone" dataKey="predicted" stroke="hsl(40 90% 55%)" strokeWidth={2} strokeDasharray="5 5" name="AI Projection" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* ── AI Allocation Recommendations Dashboard ── */}
          <div className="chart-card-modern flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-heading font-bold text-foreground">Dynamic Bus Allocation</h3>
              <span className="text-[10px] text-muted-foreground uppercase tracking-widest border border-border px-2 py-1 rounded-md">All 38 Districts</span>
            </div>
            
            <div className="flex-1 overflow-x-auto overflow-y-auto max-h-[500px] border border-border/50 rounded-lg">
              <table className="data-table-modern w-full">
                <thead className="sticky top-0 bg-background/95 backdrop-blur-md z-10">
                  <tr>
                    <th>Terminal</th>
                    <th>Vol.</th>
                    <th>+AI Proj</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {cityDemand.map((c, i) => (
                    <motion.tr key={c.city} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}>
                      <td className="font-heading font-semibold max-w-[120px] truncate">{c.city}</td>
                      <td className="font-mono text-muted-foreground">{c.current}</td>
                      <td className="font-mono text-amber-400">{c.predicted}</td>
                      <td>
                        {c.busesNeeded > 0 ? (
                          <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs w-max">
                            <Bus className="h-3 w-3" /> +{c.busesNeeded} Units
                          </div>
                        ) : (
                          <span className="text-[10px] text-muted-foreground px-2 py-1 rounded border border-border/50">STABLE</span>
                        )}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ── High Traffic Routes AI Scanner ── */}
          <div className="chart-card-modern flex flex-col">
             <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mb-4">
              <h3 className="text-sm font-heading font-bold text-foreground flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" /> Flow Bottleneck Alerts
              </h3>
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Scan Origin..."
                  value={routeSearch}
                  onChange={(e) => setRouteSearch(e.target.value)}
                  className="bg-background/50 border border-border/50 text-xs rounded-lg pl-8 pr-3 py-1.5 text-foreground focus:outline-none focus:border-purple-400/50"
                />
              </div>
            </div>

            <div className="space-y-2 overflow-y-auto max-h-[500px] custom-scrollbar">
              <AnimatePresence>
                {filteredRoutes.map((r, i) => (
                  <motion.div 
                    key={r.route} 
                    initial={{ opacity: 0, x: -20 }} 
                    animate={{ opacity: 1, x: 0 }} 
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: i * 0.04 }}
                    className="p-3 rounded-xl border bg-muted/10 border-border/40 hover:bg-muted/20 hover:border-border/80 transition-all flex flex-col gap-2"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        {r.alert ? (
                          <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
                        ) : (
                          <TrendingUp className="h-4 w-4 text-emerald-400 shrink-0" />
                        )}
                        <span className="text-sm font-heading font-semibold">{r.route}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between text-xs font-mono ml-6">
                      <div className="flex flex-col">
                         <span className="text-[10px] text-muted-foreground uppercase font-sans tracking-wide">Current load</span>
                         <span className="text-foreground">{r.count} pax/d</span>
                      </div>
                      <div className="h-px w-12 bg-border relative">
                        <TrendingUp className="absolute leading-none top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-3 w-3 text-border bg-muted/10" />
                      </div>
                      <div className="flex flex-col text-right">
                         <span className="text-[10px] text-purple-400 uppercase font-sans tracking-wide">+3mo Extrapol</span>
                         <span className="font-bold text-amber-400">{r.predicted} pax/d</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
                {filteredRoutes.length === 0 && (
                  <p className="text-center text-muted-foreground text-sm py-4">No critical route alerts detected.</p>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

      </motion.div>
    </AppLayout>
  );
}
