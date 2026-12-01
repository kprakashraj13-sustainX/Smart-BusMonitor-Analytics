import { useData } from '@/context/DataContext';
import { AppLayout } from '@/components/AppLayout';
import { useMemo, useRef } from 'react';
import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, ScatterChart, Scatter, CartesianGrid, AreaChart, Area,
} from 'recharts';
import { Users, CreditCard, Tag, TrendingUp, BarChart2, ScatterChart as ScatterIcon } from 'lucide-react';

/* ── Constants ───────────────────────────────────────── */
const COLORS = [
  'hsl(180 100% 45%)', 'hsl(260 80% 65%)', 'hsl(320 80% 60%)',
  'hsl(145 70% 50%)', 'hsl(30 100% 58%)', 'hsl(210 100% 58%)',
  'hsl(45 100% 52%)', 'hsl(0 80% 58%)',
];
const TT = {
  background: 'hsl(220 22% 9%)',
  border: '1px solid hsl(220 15% 20%)',
  borderRadius: 12,
  fontSize: 12,
  color: 'hsl(210 40% 90%)',
  boxShadow: '0 12px 40px rgba(0,0,0,0.6)',
};
const AX = { fontSize: 10, fill: 'hsl(215 20% 45%)' };

/* ── Tilt card wrapper ── */
function TiltPanel({ children, delay = 0, accent = COLORS[0] }: {
  children: React.ReactNode; delay?: number; accent?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotX = useSpring(useTransform(y, [-1, 1], [6, -6]), { stiffness: 240, damping: 24 });
  const rotY = useSpring(useTransform(x, [-1, 1], [-6, 6]),  { stiffness: 240, damping: 24 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    x.set(((e.clientX - rect.left) / rect.width  - 0.5) * 2);
    y.set(((e.clientY - rect.top)  / rect.height - 0.5) * 2);
  };
  const handleLeave = () => { x.set(0); y.set(0); };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24, rotateX: 10 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ delay, duration: 0.5 }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ rotateX: rotX, rotateY: rotY, transformStyle: 'preserve-3d', perspective: '1000px' }}
      className="glass-card rounded-xl p-5 relative overflow-hidden transition-shadow duration-300 hover:shadow-[0_24px_60px_hsl(220_20%_0%/0.6)]"
    >
      {/* Top accent line */}
      <div className="absolute top-0 left-0 right-0 h-[2px]"
        style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }} />
      {/* Inner ambient */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: `radial-gradient(ellipse at top left, ${accent}06, transparent 60%)` }} />
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}

/* ── Section header ── */
function ChartHeader({ title, icon: Icon, color }: { title: string; icon: React.ElementType; color: string }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <div className="p-1.5 rounded-lg" style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
        <Icon className="h-3.5 w-3.5" style={{ color }} />
      </div>
      <h3 className="text-sm font-heading font-semibold text-foreground">{title}</h3>
      <div className="flex-1 h-px ml-2" style={{ background: `linear-gradient(90deg, ${color}40, transparent)` }} />
    </div>
  );
}

/* ══════════════════════════════════════════════════════ */
export default function PassengerAnalytics() {
  const { passengerTravel, ticketBookings, loading } = useData();

  const genderDist = useMemo(() => {
    const c: Record<string, number> = {};
    passengerTravel.forEach(p => { c[p.Gender] = (c[p.Gender] || 0) + 1; });
    return Object.entries(c).map(([name, value]) => ({ name, value }));
  }, [passengerTravel]);

  const paymentMethods = useMemo(() => {
    const c: Record<string, number> = {};
    passengerTravel.forEach(p => { c[p.PaymentMethod] = (c[p.PaymentMethod] || 0) + 1; });
    return Object.entries(c).map(([name, value]) => ({ name, value }));
  }, [passengerTravel]);

  const ticketTypes = useMemo(() => {
    const c: Record<string, number> = {};
    passengerTravel.forEach(p => { c[p.TicketType] = (c[p.TicketType] || 0) + 1; });
    return Object.entries(c).map(([name, value]) => ({ name, value }));
  }, [passengerTravel]);

  const ageDist = useMemo(() => {
    const b: Record<string, number> = { '18-25': 0, '26-35': 0, '36-45': 0, '46-55': 0, '56-65': 0, '65+': 0 };
    passengerTravel.forEach(p => {
      const age = parseInt(p.Age);
      if (age <= 25) b['18-25']++;
      else if (age <= 35) b['26-35']++;
      else if (age <= 45) b['36-45']++;
      else if (age <= 55) b['46-55']++;
      else if (age <= 65) b['56-65']++;
      else b['65+']++;
    });
    return Object.entries(b).map(([range, count]) => ({ range, count }));
  }, [passengerTravel]);

  const topRoutes = useMemo(() => {
    const c: Record<string, number> = {};
    passengerTravel.forEach(p => {
      const route = `${p.DistrictFrom} → ${p.DistrictTo}`;
      c[route] = (c[route] || 0) + 1;
    });
    return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([route, count]) => ({ route, count }));
  }, [passengerTravel]);

  const fareVsAge = useMemo(() =>
    passengerTravel.slice(0, 200)
      .map(p => ({ age: parseInt(p.Age), fare: parseFloat(p.Fare) }))
      .filter(d => !isNaN(d.age) && !isNaN(d.fare)),
    [passengerTravel]);

  const monthlyRevenue = useMemo(() => {
    const c: Record<string, number> = {};
    ticketBookings.forEach(b => {
      if (b.BookingDate) {
        const m = b.BookingDate.substring(0, 7);
        c[m] = (c[m] || 0) + parseFloat(b.Fare || '0');
      }
    });
    return Object.entries(c).sort().map(([month, revenue]) => ({ month, revenue: Math.round(revenue) }));
  }, [ticketBookings]);

  /* Hero stats */
  const totalPassengers = passengerTravel.length;
  const avgFare = useMemo(() => {
    const fares = passengerTravel.map(p => parseFloat(p.Fare)).filter(f => !isNaN(f));
    return fares.length ? Math.round(fares.reduce((a, b) => a + b, 0) / fares.length) : 0;
  }, [passengerTravel]);
  const topRoute = topRoutes[0]?.route || '—';

  if (loading) return (
    <AppLayout>
      <div className="flex items-center justify-center h-[70vh]">
        <div className="relative mx-auto w-16 h-16">
          <div className="absolute inset-0 rounded-full border-2 border-purple-400/20 animate-ping" />
          <div className="absolute inset-2 rounded-full border-2 border-purple-400 border-t-transparent animate-spin" />
        </div>
      </div>
    </AppLayout>
  );

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">

        {/* ── Page header ── */}
        <motion.div className="hero-header" initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
          <div className="hero-bg-lines" />
          <div className="hero-corner-tl" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-1">
              <BarChart2 className="h-3.5 w-3.5 text-neon-purple" />
              <p className="text-[10px] font-heading tracking-[0.22em] text-muted-foreground uppercase">Deep intelligence layer</p>
            </div>
            <h1 className="page-title text-2xl gradient-text">PASSENGER ANALYTICS</h1>
            <p className="text-xs text-muted-foreground mt-1">Deep insights into passenger behavior and travel trends</p>
          </div>

          {/* Hero stat strip */}
          <div className="mt-4 pt-4 border-t border-border/40 grid grid-cols-3 gap-4 relative z-10">
            {[
              { label: 'Total Passengers', value: totalPassengers.toLocaleString(), color: COLORS[0] },
              { label: 'Avg Fare (₹)',     value: `₹${avgFare}`,                    color: COLORS[2] },
              { label: 'Top Route',        value: topRoute,                          color: COLORS[1] },
            ].map(s => (
              <div key={s.label}>
                <p className="text-[10px] font-heading tracking-wider text-muted-foreground uppercase">{s.label}</p>
                <p className="text-sm font-heading font-bold truncate" style={{ color: s.color }}>{s.value}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* ── Chart grid (3-col) ── */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">

          {/* Gender */}
          <TiltPanel delay={0.1} accent={COLORS[0]}>
            <ChartHeader title="Gender Distribution" icon={Users} color={COLORS[0]} />
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={genderDist} dataKey="value" nameKey="name" cx="50%" cy="50%"
                  outerRadius={80} innerRadius={40} paddingAngle={4}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={{ stroke: 'hsl(215 20% 30%)' }}>
                  {genderDist.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="transparent" />)}
                </Pie>
                <Tooltip contentStyle={TT} />
              </PieChart>
            </ResponsiveContainer>
          </TiltPanel>

          {/* Payment Methods */}
          <TiltPanel delay={0.15} accent={COLORS[1]}>
            <ChartHeader title="Payment Methods" icon={CreditCard} color={COLORS[1]} />
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={paymentMethods} dataKey="value" nameKey="name" cx="50%" cy="50%"
                  outerRadius={80} innerRadius={40} paddingAngle={4}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={{ stroke: 'hsl(215 20% 30%)' }}>
                  {paymentMethods.map((_, i) => <Cell key={i} fill={COLORS[(i + 2) % COLORS.length]} stroke="transparent" />)}
                </Pie>
                <Tooltip contentStyle={TT} />
              </PieChart>
            </ResponsiveContainer>
          </TiltPanel>

          {/* Ticket Types */}
          <TiltPanel delay={0.2} accent={COLORS[2]}>
            <ChartHeader title="Ticket Types" icon={Tag} color={COLORS[2]} />
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={ticketTypes} barSize={20} margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 14%)" vertical={false} />
                <XAxis dataKey="name" tick={AX} axisLine={false} tickLine={false} />
                <YAxis tick={AX} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TT} />
                <defs>
                  <linearGradient id="ticketG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={COLORS[2]} stopOpacity={1} />
                    <stop offset="100%" stopColor={COLORS[2]} stopOpacity={0.4} />
                  </linearGradient>
                </defs>
                <Bar dataKey="value" fill="url(#ticketG)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </TiltPanel>

          {/* Age Distribution */}
          <TiltPanel delay={0.25} accent={COLORS[3]}>
            <ChartHeader title="Age Distribution" icon={Users} color={COLORS[3]} />
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={ageDist} barSize={20} margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 14%)" vertical={false} />
                <XAxis dataKey="range" tick={AX} axisLine={false} tickLine={false} />
                <YAxis tick={AX} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TT} />
                <defs>
                  <linearGradient id="ageG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={COLORS[3]} stopOpacity={1} />
                    <stop offset="100%" stopColor={COLORS[3]} stopOpacity={0.3} />
                  </linearGradient>
                </defs>
                <Bar dataKey="count" fill="url(#ageG)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </TiltPanel>

          {/* Monthly Revenue */}
          <TiltPanel delay={0.3} accent={COLORS[4]}>
            <ChartHeader title="Monthly Revenue (₹)" icon={TrendingUp} color={COLORS[4]} />
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={monthlyRevenue} margin={{ left: -20 }}>
                <defs>
                  <linearGradient id="revG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS[4]} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={COLORS[4]} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 14%)" vertical={false} />
                <XAxis dataKey="month" tick={AX} axisLine={false} tickLine={false} />
                <YAxis tick={AX} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TT} />
                <Area type="monotone" dataKey="revenue" stroke={COLORS[4]} strokeWidth={2.5}
                  fill="url(#revG)" dot={false} activeDot={{ r: 5, fill: COLORS[4] }} />
              </AreaChart>
            </ResponsiveContainer>
          </TiltPanel>

          {/* Fare vs Age Scatter */}
          <TiltPanel delay={0.35} accent={COLORS[5]}>
            <ChartHeader title="Fare vs Age" icon={ScatterIcon} color={COLORS[5]} />
            <ResponsiveContainer width="100%" height={220}>
              <ScatterChart margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 14%)" />
                <XAxis dataKey="age" name="Age" tick={AX} axisLine={false} tickLine={false} />
                <YAxis dataKey="fare" name="Fare" tick={AX} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TT} />
                <Scatter data={fareVsAge} fill={COLORS[5]} fillOpacity={0.6} />
              </ScatterChart>
            </ResponsiveContainer>
          </TiltPanel>
        </div>

        {/* ── Top Routes (full-width tilt panel) ── */}
        <TiltPanel delay={0.4} accent={COLORS[1]}>
          <ChartHeader title="Top 10 Travel Routes" icon={TrendingUp} color={COLORS[1]} />
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topRoutes} layout="vertical" margin={{ left: 8, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 14%)" horizontal={false} />
              <XAxis type="number" tick={AX} axisLine={false} tickLine={false} />
              <YAxis dataKey="route" type="category" width={170} tick={AX} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={TT} />
              <defs>
                <linearGradient id="routeG" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor={COLORS[1]} stopOpacity={0.9} />
                  <stop offset="100%" stopColor={COLORS[0]} stopOpacity={0.7} />
                </linearGradient>
              </defs>
              <Bar dataKey="count" fill="url(#routeG)" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </TiltPanel>

      </motion.div>
    </AppLayout>
  );
}
