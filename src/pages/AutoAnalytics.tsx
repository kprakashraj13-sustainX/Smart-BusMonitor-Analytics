import { AppLayout } from '@/components/AppLayout';
import { useMemo, useRef } from 'react';
import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid, AreaChart, Area,
} from 'recharts';
import { Car, BatteryCharging, TrendingUp, Zap, MapPin } from 'lucide-react';

const COLORS = ['hsl(210 100% 55%)', 'hsl(150 80% 45%)', 'hsl(30 100% 55%)', 'hsl(280 80% 60%)', 'hsl(340 80% 60%)'];
const TT = { background: 'hsl(var(--v-surface))', border: '1px solid hsl(var(--v-border))', borderRadius: 12, fontSize: 12, color: 'hsl(var(--v-text))', boxShadow: '0 12px 40px rgba(0,0,0,0.2)' };
const AX = { fontSize: 10, fill: 'hsl(var(--v-text-muted))' };

function TiltPanel({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotX = useSpring(useTransform(y, [-1, 1], [4, -4]), { stiffness: 200, damping: 20 });
  const rotY = useSpring(useTransform(x, [-1, 1], [-4, 4]),  { stiffness: 200, damping: 20 });
  return (
    <motion.div
      ref={ref} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.5 }}
      onMouseMove={(e) => {
        const rect = ref.current?.getBoundingClientRect();
        if (rect) {
          x.set(((e.clientX - rect.left) / rect.width  - 0.5) * 2);
          y.set(((e.clientY - rect.top)  / rect.height - 0.5) * 2);
        }
      }}
      onMouseLeave={() => { x.set(0); y.set(0); }}
      style={{ rotateX: rotX, rotateY: rotY, transformStyle: 'preserve-3d', perspective: '1000px' }}
      className="bento-card"
    >
      {children}
    </motion.div>
  );
}

function ChartHeader({ title, icon: Icon, color }: { title: string; icon: React.ElementType; color: string }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <div className="p-1.5 rounded-lg" style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
        <Icon className="h-3.5 w-3.5" style={{ color }} />
      </div>
      <h3 className="text-sm font-heading font-semibold text-foreground">{title}</h3>
      <div className="flex-1 h-px ml-2 bg-gradient-to-r from-border/50 to-transparent" />
    </div>
  );
}

export default function AutoAnalytics() {
  const trafficVolume = useMemo(() => Array.from({length: 24}, (_, i) => ({ time: `${i}:00`, volume: Math.floor(Math.random() * 4000) + 500 + (i>7&&i<10 ? 5000:0) + (i>16&&i<19 ? 4500:0) })), []);
  const evAdoption = [{ name: 'Electric', value: 45 }, { name: 'Hybrid', value: 25 }, { name: 'Combustion', value: 30 }];
  const delayFactors = [{ reason: 'Accidents', count: 120 }, { reason: 'Construction', count: 350 }, { reason: 'Weather', count: 80 }, { reason: 'Volume', count: 500 }];

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        
        <div className="flex items-center gap-4 mb-2 pb-6 border-b border-border/40">
          <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-500">
            <Car className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Auto Analytics</h1>
            <p className="text-muted-foreground font-medium">Real-time traffic and vehicular insights.</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <TiltPanel delay={0.1}>
            <ChartHeader title="24h Traffic Volume" icon={TrendingUp} color={COLORS[0]} />
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={trafficVolume} margin={{ left: -20, top: 10 }}>
                <defs>
                  <linearGradient id="volG" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={COLORS[0]} stopOpacity={0.4} /><stop offset="95%" stopColor={COLORS[0]} stopOpacity={0} /></linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--v-border))" />
                <XAxis dataKey="time" tick={AX} axisLine={false} tickLine={false} tickFormatter={(t, i) => i%3===0 ? t : ''} />
                <YAxis tick={AX} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TT} />
                <Area type="monotone" dataKey="volume" stroke={COLORS[0]} strokeWidth={3} fill="url(#volG)" />
              </AreaChart>
            </ResponsiveContainer>
          </TiltPanel>

          <TiltPanel delay={0.2}>
            <ChartHeader title="EV Adoption Rate" icon={Zap} color={COLORS[1]} />
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={evAdoption} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
                  {evAdoption.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={TT} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 mt-2 text-xs font-semibold text-muted-foreground">
              {evAdoption.map((evt, i) => (
                <div key={evt.name} className="flex items-center gap-1"><div className="w-2 h-2 rounded-full" style={{background: COLORS[i]}} /> {evt.name}</div>
              ))}
            </div>
          </TiltPanel>

          <TiltPanel delay={0.3}>
            <ChartHeader title="Congestion Factors" icon={AlertTriangle => <MapPin className="w-3.5 h-3.5" color={COLORS[3]} />} color={COLORS[3]} />
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={delayFactors} layout="vertical" margin={{ left: 20, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--v-border))" />
                <XAxis type="number" tick={AX} axisLine={false} tickLine={false} />
                <YAxis dataKey="reason" type="category" tick={AX} axisLine={false} tickLine={false} width={80} />
                <Tooltip contentStyle={TT} />
                <Bar dataKey="count" fill={COLORS[3]} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </TiltPanel>
        </div>
      </motion.div>
    </AppLayout>
  );
}
