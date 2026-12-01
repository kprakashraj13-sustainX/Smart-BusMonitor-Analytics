import { useData } from '@/context/DataContext';
import { AppLayout } from '@/components/AppLayout';
import { CitySelector } from '@/components/CitySelector';
import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Wrench, Clock, MapPin, Zap, Activity, Filter, ChevronDown } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid } from 'recharts';

const COLORS = [
  'hsl(180 100% 45%)', 'hsl(260 80% 65%)', 'hsl(320 80% 60%)',
  'hsl(145 70% 50%)', 'hsl(30 100% 58%)', 'hsl(210 100% 58%)',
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

const STATUS_META: Record<string, { color: string; chip: string; pulse: boolean }> = {
  'Resolved':           { color: 'hsl(145 70% 50%)', chip: 'chip-green',  pulse: false },
  'Bus Replaced':       { color: 'hsl(180 100% 45%)', chip: 'chip-cyan',   pulse: false },
  'Reported':           { color: 'hsl(30 100% 58%)',  chip: 'chip-orange', pulse: true  },
  'Repair In Progress': { color: 'hsl(260 80% 65%)',  chip: 'chip-purple', pulse: true  },
};

/* ── Severity Alert Card ── */
function SeverityCard({ title, value, icon: Icon, color, pulse = false, delay = 0 }: {
  title: string; value: number; icon: React.ElementType;
  color: string; pulse?: boolean; delay?: number;
}) {
  return (
    <motion.div
      className="glass-card rounded-xl p-4 relative overflow-hidden cursor-default"
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, duration: 0.4 }}
      whileHover={{ y: -3, scale: 1.02 }}
      style={{ '--card-color': color } as React.CSSProperties}
    >
      {/* Top accent */}
      <div className="absolute top-0 left-0 right-0 h-[2px]"
        style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }} />
      {/* Corner glow */}
      <div className="absolute top-[-20px] right-[-20px] w-20 h-20 rounded-full pointer-events-none"
        style={{ background: `radial-gradient(circle, ${color}20, transparent 70%)` }} />
      {/* Pulse ring on icon for active issues */}
      {pulse && value > 0 && (
        <div className="absolute top-3 right-3 w-10 h-10 rounded-full"
          style={{ border: `1px solid ${color}50`, animation: 'alert-pulse 2s ease infinite' }} />
      )}
      <div className="flex items-start justify-between relative z-10">
        <div>
          <p className="text-[10px] font-heading uppercase tracking-[0.18em] text-muted-foreground mb-1">{title}</p>
          <p className="text-2xl font-heading font-bold" style={{ color, textShadow: `0 0 20px ${color}50` }}>
            {value.toLocaleString()}
          </p>
        </div>
        <div className="p-2 rounded-xl" style={{ background: `${color}12`, border: `1px solid ${color}30` }}>
          <Icon className="h-4 w-4" style={{ color }} />
        </div>
      </div>
    </motion.div>
  );
}

/* ══════════════════════════════════════════════════════ */
export default function Breakdowns() {
  const { busBreakdowns, loading, selectedCity } = useData();
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [showFilter, setShowFilter] = useState(false);

  const cityBreakdowns = useMemo(
    () => busBreakdowns.filter(b => b.District === selectedCity),
    [busBreakdowns, selectedCity]
  );

  const reasonCounts = useMemo(() => {
    const c: Record<string, number> = {};
    cityBreakdowns.forEach(b => { c[b.Reason] = (c[b.Reason] || 0) + 1; });
    return Object.entries(c).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [cityBreakdowns]);

  const statusCounts = useMemo(() => {
    const c: Record<string, number> = {};
    cityBreakdowns.forEach(b => { c[b.Status] = (c[b.Status] || 0) + 1; });
    return Object.entries(c).map(([name, value]) => ({ name, value }));
  }, [cityBreakdowns]);

  const hotspots = useMemo(() => {
    const c: Record<string, number> = {};
    cityBreakdowns.forEach(b => { c[b.BreakdownLocation] = (c[b.BreakdownLocation] || 0) + 1; });
    return Object.entries(c).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 6);
  }, [cityBreakdowns]);

  const filteredBreakdowns = useMemo(() =>
    statusFilter === 'All' ? cityBreakdowns : cityBreakdowns.filter(b => b.Status === statusFilter),
    [cityBreakdowns, statusFilter]
  );

  /* Active incident ticker text */
  const tickerText = cityBreakdowns
    .filter(b => b.Status !== 'Resolved')
    .slice(0, 6)
    .map(b => `⚠ ${b.BusNo} · ${b.BreakdownLocation} — ${b.Reason}`)
    .join('    ·    ');

  const stats = {
    total:    cityBreakdowns.length,
    resolved: cityBreakdowns.filter(b => b.Status === 'Resolved').length,
    inProg:   cityBreakdowns.filter(b => b.Status === 'Repair In Progress').length,
    reported: cityBreakdowns.filter(b => b.Status === 'Reported').length,
  };

  if (loading) return (
    <AppLayout>
      <div className="flex items-center justify-center h-[70vh]">
        <div className="relative mx-auto w-16 h-16">
          <div className="absolute inset-0 rounded-full border-2 border-orange-400/20 animate-ping" />
          <div className="absolute inset-2 rounded-full border-2 border-orange-400 border-t-transparent animate-spin" />
        </div>
      </div>
    </AppLayout>
  );

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">

        {/* ── Header ── */}
        <motion.div className="hero-header" initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
          <div className="hero-bg-lines" />
          <div className="hero-corner-tl" style={{ background: 'radial-gradient(circle at 0 0, hsl(30 100% 55% / 0.15), transparent 70%)' }} />
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative z-10">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Activity className="h-3.5 w-3.5" style={{ color: 'hsl(30 100% 58%)' }} />
                <p className="text-[10px] font-heading tracking-[0.22em] text-muted-foreground uppercase">Incident Command Center</p>
              </div>
              <h1 className="page-title text-2xl" style={{ background: 'linear-gradient(135deg, hsl(30 100% 58%), hsl(320 80% 60%))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                BREAKDOWN MANAGEMENT
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5">Track and resolve bus incidents across Tamil Nadu · <span style={{ color: 'hsl(30 100% 58%)' }}>{selectedCity}</span></p>
            </div>
            <div className="text-right">
              <p className="text-xl font-heading font-bold" style={{ color: 'hsl(30 100% 58%)' }}>{stats.reported + stats.inProg}</p>
              <p className="text-[10px] font-heading text-muted-foreground uppercase tracking-wider">active incidents</p>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-border/40 flex items-center gap-3 relative z-10">
            <Zap className="h-3.5 w-3.5 shrink-0" style={{ color: 'hsl(30 100% 58%)' }} />
            <CitySelector />
          </div>
        </motion.div>

        {/* ── Active Incident Ticker ── */}
        {tickerText && (
          <motion.div
            className="glass-card rounded-xl overflow-hidden flex items-center gap-3"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
            style={{ borderColor: 'hsl(30 100% 58% / 0.25)', boxShadow: '0 0 20px hsl(30 100% 58% / 0.08)' }}
          >
            <div className="shrink-0 px-3 py-2.5 border-r flex items-center gap-2"
              style={{ borderColor: 'hsl(30 100% 58% / 0.25)', background: 'hsl(30 100% 58% / 0.08)' }}>
              <AlertTriangle className="h-3.5 w-3.5" style={{ color: 'hsl(30 100% 58%)', animation: 'alert-pulse 2s ease infinite' }} />
              <span className="text-[10px] font-heading font-bold tracking-wider" style={{ color: 'hsl(30 100% 58%)' }}>ALERTS</span>
            </div>
            <div className="flex-1 overflow-hidden py-2.5">
              <div className="whitespace-nowrap text-[11px] text-muted-foreground font-heading"
                style={{ animation: `ticker-scroll ${Math.max(20, tickerText.length * 0.14)}s linear infinite` }}>
                {tickerText}&nbsp;&nbsp;&nbsp;&nbsp;{tickerText}
              </div>
            </div>
          </motion.div>
        )}

        {/* ── Severity Cards (4-col) ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <SeverityCard title="Total Incidents" value={stats.total}    icon={AlertTriangle} color="hsl(30 100% 58%)"  pulse delay={0.1} />
          <SeverityCard title="Resolved"        value={stats.resolved} icon={Wrench}        color="hsl(145 70% 50%)" delay={0.15} />
          <SeverityCard title="In Progress"     value={stats.inProg}   icon={Clock}         color="hsl(180 100% 45%)" pulse delay={0.2} />
          <SeverityCard title="Reported"        value={stats.reported} icon={MapPin}        color="hsl(320 80% 60%)" pulse delay={0.25} />
        </div>

        {/* ── Charts row ── */}
        <div className="grid md:grid-cols-3 gap-4">

          {/* Breakdown Reasons */}
          <motion.div className="chart-panel" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <div className="chart-panel-header">
              <span className="chart-dot" style={{ background: 'hsl(30 100% 58%)' }} />
              <span className="chart-title">Breakdown Reasons</span>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={reasonCounts} barSize={14} margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 14%)" vertical={false} />
                <XAxis dataKey="name" tick={AX} angle={-40} textAnchor="end" height={70} axisLine={false} tickLine={false} />
                <YAxis tick={AX} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TT} />
                <defs>
                  <linearGradient id="reasonG" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(30 100% 58%)" stopOpacity={1} />
                    <stop offset="100%" stopColor="hsl(30 100% 58%)" stopOpacity={0.4} />
                  </linearGradient>
                </defs>
                <Bar dataKey="value" fill="url(#reasonG)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Status Distribution */}
          <motion.div className="chart-panel" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
            <div className="chart-panel-header">
              <span className="chart-dot" style={{ background: 'hsl(260 80% 65%)' }} />
              <span className="chart-title">Status Distribution</span>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={statusCounts} dataKey="value" nameKey="name" cx="50%" cy="50%"
                  outerRadius={85} innerRadius={42} paddingAngle={4}
                  label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
                  labelLine={{ stroke: 'hsl(215 20% 30%)' }}>
                  {statusCounts.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="transparent" />)}
                </Pie>
                <Tooltip contentStyle={TT} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap gap-2 mt-1 justify-center">
              {statusCounts.map((s, i) => (
                <div key={s.name} className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                  <span className="text-[9px] text-muted-foreground font-heading">{s.name}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Hotspot Heatmap bars */}
          <motion.div className="chart-panel" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <div className="chart-panel-header">
              <span className="chart-dot" style={{ background: 'hsl(320 80% 60%)' }} />
              <span className="chart-title">Hotspot Locations</span>
            </div>
            <div className="space-y-2 mt-1">
              {hotspots.map((h, i) => {
                const pct = hotspots[0].value > 0 ? (h.value / hotspots[0].value) * 100 : 0;
                return (
                  <div key={h.name} className="space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] text-muted-foreground font-heading truncate max-w-[160px]">{h.name}</span>
                      <span className="text-[10px] font-heading font-bold" style={{ color: COLORS[i % COLORS.length] }}>{h.value}</span>
                    </div>
                    <div className="h-1.5 bg-muted/30 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: `linear-gradient(90deg, ${COLORS[i % COLORS.length]}, ${COLORS[(i+1) % COLORS.length]})` }}
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ delay: 0.5 + i * 0.07, duration: 0.6 }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>

        {/* ── Breakdown Table ── */}
        <motion.div className="chart-panel" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
          <div className="chart-panel-header">
            <span className="chart-dot animate-pulse" style={{ background: 'hsl(30 100% 58%)' }} />
            <span className="chart-title">All Incidents — {selectedCity}</span>
            {/* Filter pill */}
            <div className="ml-auto relative">
              <button
                className="flex items-center gap-1.5 text-[10px] font-heading px-3 py-1.5 rounded-lg border transition-colors"
                style={{ borderColor: 'hsl(220 15% 22%)', background: 'hsl(220 15% 12%)', color: 'hsl(215 20% 55%)' }}
                onClick={() => setShowFilter(f => !f)}
              >
                <Filter className="h-3 w-3" />
                {statusFilter}
                <ChevronDown className="h-3 w-3" />
              </button>
              <AnimatePresence>
                {showFilter && (
                  <motion.div
                    className="absolute right-0 top-full mt-1 z-20 glass-card rounded-xl overflow-hidden shadow-2xl min-w-[170px]"
                    initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                  >
                    {['All', 'Resolved', 'Reported', 'Repair In Progress', 'Bus Replaced'].map(s => (
                      <button
                        key={s}
                        className="w-full text-left px-4 py-2 text-[11px] font-heading hover:bg-muted/40 transition-colors"
                        style={{ color: s === statusFilter ? 'hsl(180 100% 45%)' : 'hsl(215 20% 60%)' }}
                        onClick={() => { setStatusFilter(s); setShowFilter(false); }}
                      >
                        {s}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
            <table className="data-table">
              <thead>
                <tr>
                  {['Date', 'Bus No', 'Route', 'Location', 'Reason', 'Status', 'Replacement'].map(h => <th key={h}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {filteredBreakdowns.map((b, i) => {
                    const meta = STATUS_META[b.Status] || { color: 'hsl(215 20% 55%)', chip: '', pulse: false };
                    return (
                      <motion.tr
                        key={`${b.BusNo}-${i}`}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ delay: i * 0.03 }}
                      >
                        <td className="text-xs text-muted-foreground">{b.Date}</td>
                        <td><span className="font-mono text-xs font-bold" style={{ color: 'hsl(180 100% 45%)' }}>{b.BusNo}</span></td>
                        <td className="text-xs">{b.RouteFrom} → {b.RouteTo}</td>
                        <td className="text-xs">{b.BreakdownLocation}</td>
                        <td className="text-xs text-muted-foreground">{b.Reason}</td>
                        <td>
                          <span className={`chip ${meta.chip}`} style={{ position: 'relative' }}>
                            {meta.pulse && (
                              <span className="absolute inset-0 rounded-full animate-ping"
                                style={{ background: `${meta.color}20`, animationDuration: '2s' }} />
                            )}
                            {b.Status}
                          </span>
                        </td>
                        <td className="font-mono text-xs text-muted-foreground">{b.ReplacementBus || '—'}</td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
          <div className="mt-3 text-[10px] text-muted-foreground font-heading text-right">
            Showing {filteredBreakdowns.length} of {cityBreakdowns.length} records
          </div>
        </motion.div>

      </motion.div>
    </AppLayout>
  );
}
