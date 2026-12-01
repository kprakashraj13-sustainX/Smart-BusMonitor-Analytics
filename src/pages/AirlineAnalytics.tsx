import { AppLayout } from '@/components/AppLayout';
import { useMemo, useRef } from 'react';
import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid, PieChart, Pie, Cell
} from 'recharts';
import { Plane, Maximize, Clock, ShieldCheck } from 'lucide-react';

const COLORS = ['hsl(260 90% 65%)', 'hsl(200 90% 50%)', 'hsl(340 80% 60%)', 'hsl(150 70% 45%)'];
const TT = { background: 'hsl(var(--v-surface))', border: '1px solid hsl(var(--v-border))', borderRadius: 12, fontSize: 12, color: 'hsl(var(--v-text))', boxShadow: '0 12px 40px rgba(0,0,0,0.2)' };
const AX = { fontSize: 10, fill: 'hsl(var(--v-text-muted))' };

function TiltPanel({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotX = useSpring(useTransform(y, [-1, 1], [4, -4]));
  const rotY = useSpring(useTransform(x, [-1, 1], [-4, 4]));
  return (
    <motion.div
      ref={ref} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay, duration: 0.4 }}
      onMouseMove={(e) => {
        const r = ref.current?.getBoundingClientRect();
        if(r){ x.set(((e.clientX - r.left)/r.width - 0.5)*2); y.set(((e.clientY - r.top)/r.height - 0.5)*2); }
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

export default function AirlineAnalytics() {
  const flightStatus = [{ name: 'On Time', value: 780 }, { name: 'Delayed', value: 120 }, { name: 'Cancelled', value: 15 }];
  const passengerVol = useMemo(() => Array.from({length: 12}, (_, i) => ({ month: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][i], passengers: Math.floor(Math.random() * 50000) + 100000 })), []);
  const gateUtil = useMemo(() => Array.from({length: 10}, (_, i) => ({ gate: `G${i+1}`, usage: Math.floor(Math.random() * 100) })), []);

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        
        <div className="flex items-center gap-4 mb-2 pb-6 border-b border-border/40">
          <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-500">
            <Plane className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Airline Analytics</h1>
            <p className="text-muted-foreground font-medium">Global airspace and terminal operations tracking.</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <TiltPanel delay={0.1}>
            <ChartHeader title="Terminal Passenger Volume" icon={Maximize} color={COLORS[0]} />
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={passengerVol} margin={{ left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--v-border))" />
                <XAxis dataKey="month" tick={AX} axisLine={false} tickLine={false} />
                <YAxis tick={AX} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                <Tooltip contentStyle={TT} />
                <Line type="monotone" dataKey="passengers" stroke={COLORS[0]} strokeWidth={3} dot={false} activeDot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          </TiltPanel>

          <TiltPanel delay={0.2}>
            <ChartHeader title="Flight Status" icon={Clock} color={COLORS[1]} />
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={flightStatus} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={2} dataKey="value" stroke="none">
                  {flightStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={TT} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 text-xs font-semibold text-muted-foreground mt-2">
              {flightStatus.map((f, i) => <div key={f.name} className="flex items-center gap-1"><div className="w-2 h-2 rounded-full" style={{background: COLORS[i]}} />{f.name}</div>)}
            </div>
          </TiltPanel>

          <TiltPanel delay={0.3}>
            <ChartHeader title="Gate Utilization (%)" icon={ShieldCheck} color={COLORS[2]} />
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={gateUtil} margin={{ left: -20, bottom: -10 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--v-border))" />
                <XAxis dataKey="gate" tick={AX} axisLine={false} tickLine={false} />
                <YAxis tick={AX} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TT} />
                <Bar dataKey="usage" fill={COLORS[2]} radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </TiltPanel>
        </div>
      </motion.div>
    </AppLayout>
  );
}
