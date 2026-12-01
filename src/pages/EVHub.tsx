import { useState, useMemo, useRef } from 'react';
import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { AppLayout } from '@/components/AppLayout';
import { CitySelector } from '@/components/CitySelector';
import { useData } from '@/context/DataContext';
import { evStations, smartParkingZones } from '@/data/evData';
import { BatteryCharging, Zap, Car, ParkingSquare, Leaf, AlertCircle, BarChart3, ChevronRight } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar, Cell } from 'recharts';

/* ── Palette ─────────────────────────────────────────────── */
const COLORS = {
  emerald: 'hsl(145 75% 50%)',
  cyan:    'hsl(180 100% 45%)',
  amber:   'hsl(40 90% 55%)',
  rose:    'hsl(340 80% 60%)',
  purple:  'hsl(260 80% 65%)',
};

const TOOLTIP_STYLE = {
  background: 'hsl(220 22% 9%)',
  border: '1px solid hsl(220 15% 20%)',
  borderRadius: 12,
  fontSize: 12,
  color: 'hsl(210 40% 90%)',
  boxShadow: '0 12px 40px rgba(0,0,0,0.6)',
};

/* ── 3D Card Helper ───────────────────────────────────────── */
function TiltCard({ children, className = '', delay = 0 }: { children: React.ReactNode, className?: string, delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotX = useSpring(useTransform(y, [-1, 1], [10, -10]), { stiffness: 200, damping: 20 });
  const rotY = useSpring(useTransform(x, [-1, 1], [-10, 10]), { stiffness: 200, damping: 20 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    x.set(((e.clientX - rect.left) / rect.width - 0.5) * 2);
    y.set(((e.clientY - rect.top) / rect.height - 0.5) * 2);
  };
  const handleLeave = () => { x.set(0); y.set(0); };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`relative group perspective-item ${className}`}
      style={{
        rotateX: rotX,
        rotateY: rotY,
        transformStyle: 'preserve-3d',
        perspective: '1000px',
      }}
    >
      {children}
    </motion.div>
  );
}

export default function EVHub() {
  const { selectedCity } = useData();

  // Filter data by selected city (or show all if a specific mock condition is needed; for now, strict filter)
  const filteredStations = useMemo(() => evStations.filter(s => s.district === selectedCity), [selectedCity]);
  const filteredParking = useMemo(() => smartParkingZones.filter(p => p.district === selectedCity), [selectedCity]);

  // Derived Stats
  const stats = useMemo(() => {
    const totalEVPorts = filteredStations.reduce((acc, s) => acc + s.totalPorts, 0);
    const availableEVPorts = filteredStations.reduce((acc, s) => acc + s.availablePorts, 0);
    const activeStations = filteredStations.filter(s => s.status === 'Operational').length;
    
    const totalParking = filteredParking.reduce((acc, p) => acc + p.totalCapacity, 0);
    const occupiedParking = filteredParking.reduce((acc, p) => acc + p.occupied, 0);
    
    return {
      totalEVPorts,
      availableEVPorts,
      activeStations,
      evUtilization: totalEVPorts > 0 ? Math.round(((totalEVPorts - availableEVPorts) / totalEVPorts) * 100) : 0,
      totalParking,
      availableParking: totalParking - occupiedParking,
      parkingUtilization: totalParking > 0 ? Math.round((occupiedParking / totalParking) * 100) : 0,
    };
  }, [filteredStations, filteredParking]);

  // Mock graph data for Energy Consumption (simulated past 7 days)
  const energyData = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => ({
      day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
      energy: Math.floor(Math.random() * 500) + 1000, // kWh
      co2Saved: Math.floor(Math.random() * 200) + 400, // kg
    }));
  }, [selectedCity]);

  // Global Parallax Setup
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const handleGlobalMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    mouseX.set(e.clientX - rect.left - rect.width / 2);
    mouseY.set(e.clientY - rect.top - rect.height / 2);
  };
  
  const bgX = useSpring(useTransform(mouseX, [-500, 500], [10, -10]), { damping: 30, stiffness: 100 });
  const bgY = useSpring(useTransform(mouseY, [-500, 500], [10, -10]), { damping: 30, stiffness: 100 });
  const fgX = useSpring(useTransform(mouseX, [-500, 500], [25, -25]), { damping: 30, stiffness: 120 });
  const fgY = useSpring(useTransform(mouseY, [-500, 500], [25, -25]), { damping: 30, stiffness: 120 });

  return (
    <AppLayout>
      <div 
        ref={containerRef}
        onMouseMove={handleGlobalMouseMove}
        onMouseLeave={() => { mouseX.set(0); mouseY.set(0); }}
        className="space-y-6 relative min-h-[85vh] perspective-container"
        style={{ perspective: '1200px', transformStyle: 'preserve-3d' }}
      >
        {/* Background Animation */}
        <motion.div 
          className="absolute inset-0 pointer-events-none" 
          style={{ 
            background: 'radial-gradient(circle at 80% 20%, hsl(145 75% 50% / 0.08), transparent 50%), radial-gradient(circle at 20% 80%, hsl(180 100% 45% / 0.05), transparent 50%)', 
            zIndex: -1,
            x: bgX,
            y: bgY
          }} 
        />

        {/* Header */}
        <motion.div
          className="hero-header perspective-item"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ x: fgX, y: fgY, z: 20 }}
        >
          <div className="hero-bg-lines" />
          <div className="hero-corner-tl" />
          <div className="hero-corner-br" />
          
          <div className="flex flex-col md:flex-row justify-between md:items-end gap-4 relative z-10">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Leaf className="h-4 w-4 text-emerald-400" />
                <p className="text-[10px] font-heading tracking-[0.2em] text-muted-foreground uppercase">Eco-Infrastructure</p>
              </div>
              <h1 className="page-title text-2xl md:text-3xl bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400 leading-tight">
                EV CHARGING & PARKING
              </h1>
              <p className="text-xs text-muted-foreground font-heading mt-2">
                Real-time energy consumption and availability · <span className="text-emerald-400">{selectedCity}</span>
              </p>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex flex-col items-end">
                <span className="text-[10px] font-heading tracking-widest text-muted-foreground uppercase mb-1">Filter Region</span>
                <CitySelector />
              </div>
            </div>
          </div>
        </motion.div>

        {/* KPI Row */}
        <motion.div className="grid grid-cols-2 lg:grid-cols-4 gap-4 perspective-item" style={{ z: 15 }}>
          <TiltCard delay={0.1}>
            <div className="p-5 rounded-2xl bg-card/40 border border-border/50 backdrop-blur-md relative overflow-hidden h-full">
               <div className="absolute top-0 right-0 p-4 opacity-10">
                 <BatteryCharging className="w-16 h-16 text-emerald-500" />
               </div>
               <p className="text-[11px] font-heading text-muted-foreground uppercase tracking-widest mb-1 relative z-10">EV Stations Active</p>
               <h3 className="text-3xl font-bold font-display text-foreground relative z-10">{stats.activeStations} <span className="text-sm font-normal text-muted-foreground">/ {filteredStations.length}</span></h3>
               <div className="mt-4 w-full h-1.5 bg-muted/40 rounded-full overflow-hidden relative z-10">
                 <div className="h-full bg-emerald-500" style={{ width: `${(stats.activeStations / Math.max(1, filteredStations.length)) * 100}%` }} />
               </div>
            </div>
          </TiltCard>

          <TiltCard delay={0.15}>
            <div className="p-5 rounded-2xl bg-card/40 border border-border/50 backdrop-blur-md relative overflow-hidden h-full">
               <div className="absolute top-0 right-0 p-4 opacity-10">
                 <Zap className="w-16 h-16 text-cyan-500" />
               </div>
               <p className="text-[11px] font-heading text-muted-foreground uppercase tracking-widest mb-1 relative z-10">Port Availability</p>
               <h3 className="text-3xl font-bold font-display text-foreground relative z-10">{stats.availableEVPorts} <span className="text-sm font-normal text-muted-foreground text-cyan-400">OPEN</span></h3>
               <p className="text-xs text-muted-foreground mt-2 font-heading relative z-10">{stats.evUtilization}% currently in use</p>
            </div>
          </TiltCard>

           <TiltCard delay={0.20}>
            <div className="p-5 rounded-2xl bg-card/40 border border-border/50 backdrop-blur-md relative overflow-hidden h-full">
               <div className="absolute top-0 right-0 p-4 opacity-10">
                 <ParkingSquare className="w-16 h-16 text-purple-500" />
               </div>
               <p className="text-[11px] font-heading text-muted-foreground uppercase tracking-widest mb-1 relative z-10">Smart Parking</p>
               <h3 className="text-3xl font-bold font-display text-foreground relative z-10">{stats.availableParking} <span className="text-sm font-normal text-muted-foreground">SPOTS</span></h3>
               <div className="mt-4 flex gap-1 relative z-10">
                 {Array.from({ length: 15 }).map((_, i) => (
                   <div key={i} className={`flex-1 h-1.5 rounded-full ${i < (stats.parkingUtilization / 100 * 15) ? 'bg-purple-500' : 'bg-muted/40'}`} />
                 ))}
               </div>
            </div>
          </TiltCard>

          <TiltCard delay={0.25}>
            <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 backdrop-blur-md relative overflow-hidden h-full flex flex-col justify-center items-center text-center">
               <Leaf className="w-8 h-8 text-emerald-400 mb-2 relative z-10" />
               <p className="text-[11px] font-heading text-emerald-300 uppercase tracking-widest relative z-10">Total CO2 Offset</p>
               <h3 className="text-3xl font-bold font-display text-emerald-400 relative z-10">{energyData.reduce((a, b) => a + b.co2Saved, 0)} <span className="text-sm">kg</span></h3>
            </div>
          </TiltCard>
        </motion.div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 relative z-10">
          
          {/* Left Column: EV Stations List */}
          <motion.div 
            className="xl:col-span-2 space-y-4"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <Zap className="h-5 w-5 text-cyan-400" />
              <h2 className="text-lg font-heading font-bold text-foreground">Charging Hubs</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredStations.map((station, i) => (
                <TiltCard key={station.id} delay={0.35 + (i * 0.05)}>
                  <div className="p-5 rounded-2xl bg-card/40 border border-border/50 backdrop-blur-md hover:border-cyan-500/30 transition-colors h-full flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start mb-3" style={{ transform: 'translateZ(20px)' }}>
                        <h3 className="font-heading font-bold text-sm leading-tight pr-4">{station.name}</h3>
                        <div className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider whitespace-nowrap border ${
                          station.status === 'Operational' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                          station.status === 'Maintenance' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                          'bg-rose-500/10 text-rose-400 border-rose-500/20'
                        }`}>
                          {station.status}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3 mb-4" style={{ transform: 'translateZ(10px)' }}>
                         <span className={`px-2 py-1 rounded-md text-[10px] font-mono border ${
                           station.type === 'Fast DC' ? 'bg-purple-500/10 text-purple-400 border-purple-500/30' : 
                           station.type === 'Level 2' ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30' :
                           'bg-blue-500/10 text-blue-400 border-blue-500/30'
                         }`}>
                           {station.type} · {station.powerOutput}
                         </span>
                         <span className="text-xs text-muted-foreground font-mono">{station.pricing}</span>
                      </div>
                    </div>

                    <div style={{ transform: 'translateZ(15px)' }}>
                      <div className="flex justify-between text-xs font-heading mb-1.5">
                        <span className="text-muted-foreground">Port Availability</span>
                        <span className="font-bold text-foreground">{station.availablePorts} / {station.totalPorts} available</span>
                      </div>
                      <div className="w-full h-2 bg-muted/40 rounded-full overflow-hidden flex gap-0.5">
                         {Array.from({ length: station.totalPorts }).map((_, idx) => (
                           <div key={idx} className={`h-full flex-1 ${
                             idx < (station.totalPorts - station.availablePorts) 
                               ? (station.status === 'Operational' ? 'bg-cyan-500' : 'bg-muted-foreground/30') 
                               : 'bg-emerald-500'
                           }`} />
                         ))}
                      </div>
                    </div>
                  </div>
                </TiltCard>
              ))}
              {filteredStations.length === 0 && (
                <div className="col-span-full p-8 text-center text-muted-foreground border border-dashed border-border/50 rounded-2xl bg-muted/10">
                  <BatteryCharging className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No EV charging stations found for {selectedCity}.</p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Right Column: Charts & Parking */}
          <motion.div 
            className="space-y-6"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            {/* Energy Chart */}
            <div className="chart-panel bg-card/40 backdrop-blur-md">
              <div className="chart-panel-header">
                <span className="chart-dot" style={{ background: COLORS.emerald }} />
                <span className="chart-title">Energy Delivered (7 Days)</span>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={energyData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="energyG" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={COLORS.emerald} stopOpacity={0.4} />
                      <stop offset="95%" stopColor={COLORS.emerald} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 15% 14%)" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 10, fill: 'hsl(215 20% 45%)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: 'hsl(215 20% 45%)' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Area type="monotone" dataKey="energy" stroke={COLORS.emerald} strokeWidth={2.5} fill="url(#energyG)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Smart Parking Mini-List */}
            <div className="chart-panel bg-card/40 backdrop-blur-md">
              <div className="chart-panel-header mb-4">
                <span className="chart-dot" style={{ background: COLORS.purple }} />
                <span className="chart-title">Smart Parking Zones</span>
              </div>
              <div className="space-y-3">
                {filteredParking.map((zone, i) => (
                  <motion.div 
                    key={zone.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + (i * 0.1) }}
                    className="p-3 rounded-xl border border-border/50 bg-background/50 hover:bg-muted/20 transition-colors flex items-center justify-between group"
                  >
                    <div>
                      <h4 className="font-heading font-semibold text-sm flex items-center gap-2">
                        {zone.name}
                        {zone.hasEVCharging && <BatteryCharging className="h-3 w-3 text-emerald-400" />}
                      </h4>
                      <p className="text-xs text-muted-foreground mt-0.5">₹{zone.baseRatePerHour}/hr</p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold font-mono">
                        <span className={zone.occupied / zone.totalCapacity > 0.9 ? 'text-rose-400' : 'text-foreground'}>
                          {zone.occupied}
                        </span>
                        <span className="text-muted-foreground">/{zone.totalCapacity}</span>
                      </div>
                      <div className="w-16 h-1 mt-1 bg-muted/40 rounded-full overflow-hidden ml-auto">
                        <div 
                          className="h-full rounded-full transition-all duration-500" 
                          style={{ 
                            width: `${(zone.occupied / zone.totalCapacity) * 100}%`,
                            background: zone.occupied / zone.totalCapacity > 0.9 ? COLORS.rose : COLORS.purple 
                          }} 
                        />
                      </div>
                    </div>
                  </motion.div>
                ))}
                {filteredParking.length === 0 && (
                  <p className="text-sm text-center text-muted-foreground py-4">No smart parking zones available.</p>
                )}
              </div>
            </div>

          </motion.div>
        </div>

      </div>
    </AppLayout>
  );
}
