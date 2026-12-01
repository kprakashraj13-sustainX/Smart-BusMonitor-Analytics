import { useData } from '@/context/DataContext';
import { AppLayout } from '@/components/AppLayout';
import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CITIES } from '@/services/csvDataService';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Filter, Search, Award } from 'lucide-react';

const tooltipStyle = { 
  background: 'hsl(220, 20%, 10%)', 
  border: '1px solid hsl(220, 15%, 18%)', 
  borderRadius: 8, 
  fontSize: 12,
  boxShadow: '0 8px 32px rgba(0,0,0,0.5)'
};

const axisTick = { fontSize: 9, fill: 'hsl(215, 20%, 55%)' };

export default function CityComparison() {
  const { busSchedules, passengerTravel, ticketBookings, busBreakdowns, loading } = useData();
  const [showTop10, setShowTop10] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const cityData = useMemo(() => {
    return CITIES.map(city => {
      const routes = busSchedules.filter(s => s.District === city).length;
      const passengers = passengerTravel.filter(p => p.DistrictFrom === city).length;
      const bookings = ticketBookings.filter(b => b.DistrictFrom === city).length;
      const breakdowns = busBreakdowns.filter(b => b.District === city).length;
      const revenue = ticketBookings.filter(b => b.DistrictFrom === city).reduce((s, b) => s + parseFloat(b.Fare || '0'), 0);
      return { city, routes, passengers, bookings, breakdowns, revenue: Math.round(revenue) };
    }).sort((a, b) => b.passengers - a.passengers); // Default sort by passengers (highest traffic)
  }, [busSchedules, passengerTravel, ticketBookings, busBreakdowns]);

  const filteredData = useMemo(() => {
    let d = cityData;
    if (searchQuery) {
      d = d.filter(c => c.city.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    if (showTop10) {
      d = d.slice(0, 10);
    }
    return d;
  }, [cityData, showTop10, searchQuery]);

  if (loading) return (
    <AppLayout>
      <div className="flex items-center justify-center h-[60vh]">
        <div className="h-12 w-12 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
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
                <Award className="h-4 w-4 text-neon-cyan" />
                <p className="text-[10px] font-heading tracking-[0.22em] text-muted-foreground uppercase">State-wide Analytics</p>
              </div>
              <h1 className="page-title text-2xl md:text-3xl gradient-text">CITY COMPARISON</h1>
              <p className="text-sm text-muted-foreground mt-1">Cross-analyzing metrics across all 38 Tamil Nadu districts</p>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Filter district..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-muted/30 border border-border/50 text-sm rounded-lg pl-9 pr-4 py-2 w-48 text-foreground focus:outline-none focus:border-cyan-400/50 backdrop-blur-md transition-colors"
                />
              </div>
              <button
                onClick={() => setShowTop10(!showTop10)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-heading font-semibold transition-all border
                  ${showTop10 ? 'bg-cyan-500/15 border-cyan-500/30 text-cyan-400' : 'bg-muted/30 border-border/50 text-muted-foreground hover:bg-muted/50 hover:text-foreground'}`}
              >
                <Filter className="w-4 h-4" />
                {showTop10 ? 'Top 10 Only' : 'Show All 38'}
              </button>
            </div>
          </div>
        </motion.div>

        {/* ── Scrollable Charts ── */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="chart-card-modern">
            <h3 className="text-sm font-heading font-bold text-foreground mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400" /> Passengers by District
            </h3>
            <div className="overflow-x-auto custom-scrollbar-horizontal pb-4">
              <div style={{ width: filteredData.length * 40 > 400 ? filteredData.length * 40 : '100%' }}>
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={filteredData} margin={{ bottom: 40 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 14%)" vertical={false} />
                    <XAxis dataKey="city" tick={axisTick} angle={-45} textAnchor="end" height={60} axisLine={false} tickLine={false} />
                    <YAxis tick={axisTick} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'hsl(180 100% 45% / 0.05)' }} />
                    <defs>
                      <linearGradient id="passG" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="hsl(180 100% 45%)" stopOpacity={1} />
                        <stop offset="100%" stopColor="hsl(210 100% 55%)" stopOpacity={0.4} />
                      </linearGradient>
                    </defs>
                    <Bar dataKey="passengers" fill="url(#passG)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="chart-card-modern">
            <h3 className="text-sm font-heading font-bold text-foreground mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-400" /> Revenue by District (₹)
            </h3>
            <div className="overflow-x-auto custom-scrollbar-horizontal pb-4">
              <div style={{ width: filteredData.length * 40 > 400 ? filteredData.length * 40 : '100%' }}>
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={filteredData} margin={{ bottom: 40 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 14%)" vertical={false} />
                    <XAxis dataKey="city" tick={axisTick} angle={-45} textAnchor="end" height={60} axisLine={false} tickLine={false} />
                    <YAxis tick={axisTick} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'hsl(145 70% 50% / 0.05)' }} />
                    <defs>
                      <linearGradient id="revG" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="hsl(145 70% 50%)" stopOpacity={1} />
                        <stop offset="100%" stopColor="hsl(180 100% 45%)" stopOpacity={0.4} />
                      </linearGradient>
                    </defs>
                    <Bar dataKey="revenue" fill="url(#revG)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* ── Detailed Rankings Table ── */}
        <div className="chart-card-modern">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-heading font-bold text-foreground">Global District Rankings ({filteredData.length})</h3>
          </div>
          <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
            <table className="data-table-modern">
              <thead className="sticky top-0 bg-background/95 backdrop-blur-sm z-10">
                <tr>
                  <th>Rank</th>
                  <th>District</th>
                  <th>Routes</th>
                  <th>Passengers</th>
                  <th>Bookings</th>
                  <th>Revenue (₹)</th>
                  <th>Total Issues</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((c, i) => {
                  const actualRank = cityData.findIndex(cd => cd.city === c.city) + 1;
                  return (
                    <motion.tr key={c.city} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.02 }}>
                      <td>
                        <span className={`chip ${actualRank === 1 ? 'chip-green' : actualRank <= 5 ? 'chip-cyan' : actualRank <= 10 ? 'chip-purple' : 'bg-muted/30 border border-border/50 text-muted-foreground'}`}>
                          #{actualRank}
                        </span>
                      </td>
                      <td className="font-heading font-bold">{c.city}</td>
                      <td className="font-mono text-muted-foreground">{c.routes}</td>
                      <td className="font-mono">{c.passengers.toLocaleString()}</td>
                      <td className="font-mono">{c.bookings.toLocaleString()}</td>
                      <td className="font-mono text-emerald-400 font-semibold">₹{c.revenue.toLocaleString()}</td>
                      <td className="font-mono"><span className={c.breakdowns > 5 ? 'text-rose-400' : 'text-amber-400'}>{c.breakdowns}</span></td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
            {filteredData.length === 0 && (
              <div className="py-8 text-center text-muted-foreground font-heading">
                No districts match your search query.
              </div>
            )}
          </div>
        </div>
        
      </motion.div>
    </AppLayout>
  );
}
