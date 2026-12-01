import { AppLayout } from '@/components/AppLayout';
import { useData } from '@/context/DataContext';
import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CITIES } from '@/services/csvDataService';
import { Leaf, Fuel, Wind, Filter, Search, ShieldCheck } from 'lucide-react';
import { StatCard } from '@/components/StatCard';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, CartesianGrid } from 'recharts';

const tooltipStyle = { 
  background: 'hsl(220, 20%, 10%)', 
  border: '1px solid hsl(220, 15%, 18%)', 
  borderRadius: 8, 
  fontSize: 12,
  boxShadow: '0 8px 32px rgba(0,0,0,0.5)'
};

const axisTick = { fontSize: 10, fill: 'hsl(215, 20%, 55%)' };

export default function Environment() {
  const { busSchedules, loading } = useData();
  const [showTop10, setShowTop10] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Simulated fuel/emission data based on routes
  const cityEmissions = useMemo(() => {
    return CITIES.map(city => {
      const routes = busSchedules.filter(s => s.District === city).length;
      const fuelPerRoute = 12 + Math.random() * 8; // liters
      const totalFuel = Math.round(routes * fuelPerRoute);
      const co2 = Math.round(totalFuel * 2.68); // kg CO2 per liter diesel
      const efficiency = routes > 0 ? (totalFuel / routes).toFixed(1) : '0';
      return { city, routes, totalFuel, co2, efficiency: parseFloat(efficiency as string) };
    }).sort((a, b) => b.totalFuel - a.totalFuel);
  }, [busSchedules]);

  const filteredData = useMemo(() => {
    let d = cityEmissions;
    if (searchQuery) {
      d = d.filter(c => c.city.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    if (showTop10) {
      d = d.slice(0, 10);
    }
    return d;
  }, [cityEmissions, showTop10, searchQuery]);

  const monthlyEmissions = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    return months.map((month, i) => ({
      month,
      fuel: Math.round(2000 + Math.sin(i * 0.8) * 500 + Math.random() * 200),
      co2: Math.round(5000 + Math.sin(i * 0.8) * 1200 + Math.random() * 500),
      saved: Math.round(300 + i * 50 + Math.random() * 100),
    }));
  }, []);

  const totalFuel = cityEmissions.reduce((s, c) => s + c.totalFuel, 0);
  const totalCO2 = cityEmissions.reduce((s, c) => s + c.co2, 0);

  if (loading) return (
    <AppLayout>
      <div className="flex items-center justify-center h-[60vh]">
        <div className="h-12 w-12 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
      </div>
    </AppLayout>
  );

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        
        {/* ── Header ── */}
        <motion.div className="hero-header-v2" initial={{ y: -10 }} animate={{ y: 0 }}>
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                <p className="text-[10px] font-heading tracking-[0.22em] text-muted-foreground uppercase">Sustainability Metrics</p>
              </div>
              <h1 className="page-title text-2xl md:text-3xl bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">
                ENVIRONMENTAL IMPACT
              </h1>
              <p className="text-sm text-muted-foreground mt-1">Global emission tracking and network fuel efficiency across {CITIES.length} districts.</p>
            </div>
            
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Filter district..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-muted/30 border border-border/50 text-sm rounded-lg pl-9 pr-4 py-2 w-[160px] md:w-48 text-foreground focus:outline-none focus:border-emerald-400/50 backdrop-blur-md transition-colors"
                />
              </div>
              <button
                onClick={() => setShowTop10(!showTop10)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-heading font-semibold transition-all border
                  ${showTop10 ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' : 'bg-muted/30 border-border/50 text-muted-foreground hover:bg-muted/50 hover:text-foreground'}`}
              >
                <Filter className="w-4 h-4" />
                {showTop10 ? 'Top 10 Footprint' : 'State-Wide View'}
              </button>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard title="Total Fuel (L)" value={totalFuel.toLocaleString()} icon={<Fuel className="h-4 w-4 text-amber-500" />} color="orange" />
          <StatCard title="Total CO₂ Emissions" value={`${totalCO2.toLocaleString()} kg`} icon={<Wind className="h-4 w-4 text-rose-400" />} color="pink" />
          <StatCard title="Network Efficiency" value={`${(totalFuel / Math.max(1, busSchedules.length)).toFixed(1)} L/route`} icon={<Leaf className="h-4 w-4 text-emerald-400" />} color="green" />
          <StatCard title="Carbon Offset Eq." value={`${Math.round(totalCO2 / 22)} Trees`} icon={<Leaf className="h-4 w-4 text-cyan-400" />} color="cyan" />
        </div>

        <div className="grid lg:grid-cols-2 gap-4">
          <div className="chart-card-modern">
            <h3 className="text-sm font-heading font-bold text-foreground mb-4">Total Fuel Consumption by District (Liters)</h3>
            
            <div className="overflow-x-auto custom-scrollbar-horizontal pb-4">
              <div style={{ width: filteredData.length * 40 > 400 ? filteredData.length * 40 : '100%' }}>
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={filteredData} margin={{ bottom: 40 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 14%)" vertical={false} />
                    <XAxis dataKey="city" tick={axisTick} angle={-45} textAnchor="end" height={60} axisLine={false} tickLine={false} />
                    <YAxis tick={axisTick} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'hsl(30 100% 55% / 0.05)' }} />
                    <defs>
                      <linearGradient id="fuelG" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="hsl(30 100% 55%)" stopOpacity={1} />
                        <stop offset="100%" stopColor="hsl(30 100% 55%)" stopOpacity={0.4} />
                      </linearGradient>
                    </defs>
                    <Bar dataKey="totalFuel" fill="url(#fuelG)" radius={[4, 4, 0, 0]} name="Fuel (L)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="chart-card-modern">
            <h3 className="text-sm font-heading font-bold text-foreground mb-4">State-Wide Emission Output Trends</h3>
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={monthlyEmissions}>
                <defs>
                  <linearGradient id="co2G" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(320 80% 55%)" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="hsl(320 80% 55%)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="savedG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(150 80% 50%)" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="hsl(150 80% 50%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 14%)" vertical={false} />
                <XAxis dataKey="month" tick={axisTick} axisLine={false} tickLine={false} dy={10} />
                <YAxis tick={axisTick} axisLine={false} tickLine={false} dx={-10} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="co2" fill="url(#co2G)" stroke="hsl(320 80% 55%)" strokeWidth={2} name="CO₂ Generated (kg)" />
                <Area type="monotone" dataKey="saved" fill="url(#savedG)" stroke="hsl(150 80% 50%)" strokeWidth={2} name="CO₂ Saved by EVs (kg)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Efficiency Table */}
        <div className="chart-card-modern">
          <div className="flex items-center justify-between mb-4">
             <h3 className="text-sm font-heading font-bold text-foreground">District Carbon Footprint Roster</h3>
             <span className="text-[10px] uppercase font-mono tracking-widest text-emerald-400 bg-emerald-500/10 px-2 py-1 border border-emerald-500/20 rounded">
                Tracking {filteredData.length} records
             </span>
          </div>
          <div className="overflow-x-auto max-h-[400px] overflow-y-auto custom-scrollbar">
            <table className="data-table-modern">
              <thead className="sticky top-0 bg-background/95 backdrop-blur-md z-10">
                <tr>
                  <th>Rank</th>
                  <th>District Hub</th>
                  <th>Active Routes</th>
                  <th>Fuel Spend (L)</th>
                  <th>Total CO₂ (kg)</th>
                  <th>Relative Efficiency</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((c, i) => {
                  const actualRank = cityEmissions.findIndex(cd => cd.city === c.city) + 1;
                  return (
                    <motion.tr key={c.city} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.02 }}>
                      <td><span className="text-muted-foreground font-mono">#{actualRank}</span></td>
                      <td className="font-heading font-semibold">{c.city}</td>
                      <td className="font-mono text-muted-foreground">{c.routes}</td>
                      <td className="font-mono text-amber-500 font-medium">{c.totalFuel.toLocaleString()}</td>
                      <td className="font-mono text-rose-400 font-medium">{c.co2.toLocaleString()}</td>
                      <td>
                        <div className="flex items-center gap-2">
                           <div className={`w-2 h-2 rounded-full ${c.efficiency < 15 ? 'bg-emerald-400' : c.efficiency < 18 ? 'bg-amber-400' : 'bg-rose-400 animate-pulse'}`} />
                           <span className="font-mono text-xs">{c.efficiency} L/route</span>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
            {filteredData.length === 0 && (
              <p className="text-center text-muted-foreground py-6 text-sm">No environmental data matches your criteria.</p>
            )}
          </div>
        </div>
      </motion.div>
    </AppLayout>
  );
}
