import { useData } from '@/context/DataContext';
import { useAuth } from '@/context/AuthContext';
import { AppLayout } from '@/components/AppLayout';
import { CitySelector } from '@/components/CitySelector';
import { Bus, Users, AlertTriangle, Ticket, MapPin, TrendingUp, Activity, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, CartesianGrid,
} from 'recharts';

/* ── Palette ─────────────────────────────────────────────── */
const COLORS = {
  blue:   'hsl(var(--brand-blue))',
  purple: 'hsl(var(--brand-purple))',
  pink:   'hsl(var(--brand-pink))',
  green:  'hsl(var(--brand-green))',
  orange: 'hsl(var(--brand-orange))',
};

const PIE_COLORS = [COLORS.blue, COLORS.purple, COLORS.pink, COLORS.green, COLORS.orange];

const TOOLTIP_STYLE = {
  background: 'hsl(var(--v-surface))',
  backdropFilter: 'blur(20px)',
  border: '1px solid hsl(var(--v-border))',
  borderRadius: '12px',
  fontSize: '12px',
  color: 'hsl(var(--v-text))',
  boxShadow: '0 12px 32px rgba(0,0,0,0.1)',
};
const AXIS_TICK = { fontSize: 11, fill: 'hsl(var(--v-text-muted))', fontFamily: 'var(--font-body)' };

/* ── Enhanced KPI Card ───────────────────────────────────────── */
function KPI({
  label, value, icon: Icon, color, sub, delay = 0,
}: {
  label: string; value: string | number; icon: React.ElementType;
  color: string; sub?: string; delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, duration: 0.4, type: 'spring', stiffness: 100 }}
      className="bento-card group flex flex-col justify-between"
    >
      <div className="flex items-start justify-between mb-4">
        <div 
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110" 
          style={{ background: `${color}1A`, color: color }}
        >
          <Icon className="w-5 h-5" />
        </div>
        <span className="text-xs font-semibold px-2 py-1 rounded-full bg-muted text-muted-foreground group-hover:bg-opacity-80 transition-colors">
          Today
        </span>
      </div>
      <div>
        <p className="text-[11px] font-heading font-semibold text-muted-foreground uppercase tracking-wider mb-1">{label}</p>
        <p className="text-3xl font-bold font-display tracking-tight text-foreground">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </p>
        {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
      </div>
    </motion.div>
  );
}

/* ── Modern Chart Box ───────────────────────────────────── */
function ChartBox({ 
  title, dot, children, delay = 0, className = ''
}: {
  title: string; dot: string; children: React.ReactNode; 
  delay?: number; className?: string;
}) {
  return (
    <motion.div
      className={`bento-card flex flex-col ${className}`}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, type: 'spring', stiffness: 90 }}
    >
      <div className="flex items-center gap-2 mb-6">
        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: dot, boxShadow: `0 0 10px ${dot}80` }} />
        <h3 className="text-sm font-heading font-bold text-foreground tracking-tight">{title}</h3>
      </div>
      <div className="flex-1 w-full min-h-0">
        {children}
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════ */
export default function Dashboard() {
  const { busSchedules, passengerTravel, ticketBookings, busBreakdowns, loading, selectedCity } = useData();
  const { user } = useAuth();

  const stats = useMemo(() => {
    const s = busSchedules.filter(x => x.District === selectedCity);
    const p = passengerTravel.filter(x => x.DistrictFrom === selectedCity || x.DistrictTo === selectedCity);
    const b = ticketBookings.filter(x => x.DistrictFrom === selectedCity || x.DistrictTo === selectedCity);
    const d = busBreakdowns.filter(x => x.District === selectedCity);
    return {
      buses: new Set(s.map(x => x.BusNo)).size,
      routes: s.length,
      passengers: p.length,
      bookings: b.length,
      breakdowns: d.filter(x => x.Status !== 'Resolved').length,
      stands: new Set(s.map(x => x.BusStand)).size,
      resolved: d.filter(x => x.Status === 'Resolved').length,
      total: d.length,
    };
  }, [busSchedules, passengerTravel, ticketBookings, busBreakdowns, selectedCity]);

  const passengerByCity = useMemo(() => {
    const c: Record<string, number> = {};
    passengerTravel.forEach(p => { c[p.DistrictFrom] = (c[p.DistrictFrom] || 0) + 1; });
    return Object.entries(c).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 8);
  }, [passengerTravel]);

  const bookingStatus = useMemo(() => {
    const c: Record<string, number> = {};
    ticketBookings.forEach(b => { c[b.Status] = (c[b.Status] || 0) + 1; });
    return Object.entries(c).map(([name, value]) => ({ name, value }));
  }, [ticketBookings]);

  const monthlyTrend = useMemo(() => {
    const c: Record<string, number> = {};
    passengerTravel.forEach(p => {
      if (p.TravelDate) {
        const m = p.TravelDate.substring(0, 7);
        c[m] = (c[m] || 0) + 1;
      }
    });
    return Object.entries(c).sort().map(([date, count]) => ({ date, count }));
  }, [passengerTravel]);

  /* ── Loading ─── */
  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-[70vh]">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
            <p className="text-sm font-semibold text-muted-foreground animate-pulse">Syncing Network Data...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  const healthPct = stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 100;

  return (
    <AppLayout>
      <div className="space-y-6 lg:space-y-8 min-h-[85vh]">
        
        {/* ── Hero Header (Glass Bento) ──────────────────────────────── */}
        <motion.div
          className="glass-panel rounded-3xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, type: 'spring' }}
        >
          <div className="space-y-2">
            <h2 className="text-sm font-heading font-semibold text-muted-foreground uppercase tracking-wide">
              {greeting}, {user?.name || 'Analyst'}
            </h2>
            <h1 className="text-3xl md:text-5xl font-display font-bold tracking-tight text-foreground">
              Overview
            </h1>
            <div className="flex items-center gap-3 pt-2">
              <CitySelector />
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-semibold">
                <MapPin className="w-3.5 h-3.5" />
                <span>TN Network</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6 p-5 rounded-2xl bg-white/50 dark:bg-black/20 border border-border/50">
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Network Health</span>
              <div className="flex items-center gap-2">
                <span className="text-3xl font-bold font-display tracking-tight">{healthPct}%</span>
                <div className="w-3 h-3 rounded-full animate-pulse" style={{ backgroundColor: healthPct > 80 ? COLORS.green : healthPct > 50 ? COLORS.orange : COLORS.pink }} />
              </div>
            </div>
            <div className="w-px h-12 bg-border/50 hidden sm:block" />
            <div className="flex flex-col gap-1 hidden sm:flex">
              <span className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Local Time</span>
              <div className="flex items-center gap-1.5 text-foreground">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <span className="font-semibold">{now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* ── KPI Cards Row ─────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4 lg:gap-6">
          <KPI label="Fleet Online" value={stats.buses} icon={Bus} color={COLORS.blue} sub="+12% from yesterday" delay={0.1} />
          <KPI label="Active Routes" value={stats.routes} icon={MapPin} color={COLORS.purple} sub="Stable coverage" delay={0.15} />
          <KPI label="Trips Logged" value={stats.passengers} icon={Users} color={COLORS.pink} sub="High volume period" delay={0.2} />
          <KPI label="Ticket Sales" value={stats.bookings} icon={Ticket} color={COLORS.green} sub="Revenue nominal" delay={0.25} />
          <KPI label="Breakdowns" value={stats.breakdowns} icon={AlertTriangle} color={COLORS.orange} sub="Requires attention" delay={0.3} />
          <KPI label="Station Hubs" value={stats.stands} icon={TrendingUp} color={COLORS.blue} sub="Fully operational" delay={0.35} />
        </div>

        {/* ── Main Charts Grid ────────────────────────────– */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Passenger Activity - Wide Area */}
          <ChartBox title="Passenger Journey Trends" dot={COLORS.purple} delay={0.4} className="lg:col-span-2 min-h-[360px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="areaG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.purple} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={COLORS.purple} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke="hsl(var(--v-border))" vertical={false} />
                <XAxis dataKey="date" tick={AXIS_TICK} axisLine={false} tickLine={false} dy={10} />
                <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} dx={-10} />
                <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ stroke: 'hsl(var(--v-border-strong))', strokeWidth: 1, strokeDasharray: '4 4' }} />
                <Area type="monotone" dataKey="count" stroke={COLORS.purple} strokeWidth={3} fill="url(#areaG)" activeDot={{ r: 6, fill: COLORS.purple, strokeOpacity: 0 }} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartBox>

          {/* District Distribution - Bar */}
          <ChartBox title="Volume by District" dot={COLORS.blue} delay={0.45} className="min-h-[360px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={passengerByCity} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="4 4" stroke="hsl(var(--v-border))" horizontal={false} />
                <XAxis type="number" tick={AXIS_TICK} axisLine={false} tickLine={false} hide />
                <YAxis dataKey="name" type="category" tick={AXIS_TICK} axisLine={false} tickLine={false} width={80} />
                <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: 'hsl(var(--v-border) / 0.5)' }} />
                <Bar dataKey="value" fill={COLORS.blue} radius={[0, 4, 4, 0]} barSize={16}>
                  {passengerByCity.map((_, i) => (
                    <Cell key={i} fill={[COLORS.blue, COLORS.purple, COLORS.green][i % 3]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartBox>
          
          {/* Booking Overview - Pie */}
          <ChartBox title="Ticket Allocations" dot={COLORS.green} delay={0.5} className="min-h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={bookingStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={70} outerRadius={100} paddingAngle={4}>
                  {bookingStatus.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} stroke="transparent" />)}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} />
              </PieChart>
            </ResponsiveContainer>
          </ChartBox>

          {/* Recent Issues Table */}
          <ChartBox title="Recent Maintenance Logs" dot={COLORS.orange} delay={0.55} className="lg:col-span-2 min-h-[320px]">
            <div className="overflow-x-auto h-full">
              <table className="data-table-modern h-full">
                <thead>
                  <tr>
                    <th>Bus ID</th>
                    <th>Location</th>
                    <th>Reported Issue</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {busBreakdowns.filter(b => b.District === selectedCity).slice(0, 4).map((b, i) => (
                    <motion.tr key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 + i * 0.05 }}>
                      <td><span className="font-mono font-semibold text-foreground">{b.BusNo}</span></td>
                      <td><span className="text-sm">{b.BreakdownLocation}</span></td>
                      <td><span className="text-sm text-muted-foreground truncate block max-w-[200px]">{b.Reason}</span></td>
                      <td>
                        <span className={`status-chip chip-${b.Status === 'Resolved' ? 'success' : b.Status === 'Bus Replaced' ? 'info' : b.Status === 'Reported' ? 'warning' : 'error'}`}>
                          {b.Status}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                  {busBreakdowns.length === 0 && (
                    <tr>
                      <td colSpan={4} className="text-center py-8 text-muted-foreground">No recent logs found for {selectedCity}.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </ChartBox>

        </div>
      </div>
    </AppLayout>
  );
}
