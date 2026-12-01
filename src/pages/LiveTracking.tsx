import { AppLayout } from '@/components/AppLayout';
import { useData } from '@/context/DataContext';
import { CITY_COORDS } from '@/services/csvDataService';
import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CitySelector } from '@/components/CitySelector';
import { Bus, Radio, Wifi, Navigation, AlertCircle, CheckCircle, Clock, Zap } from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

/* ── Bus status helpers ─────────────────────────────── */
const statusColor = (i: number) =>
  i % 5 === 0 ? 'hsl(30 100% 58%)' : i % 3 === 0 ? 'hsl(145 70% 50%)' : 'hsl(180 100% 45%)';
const statusLabel = (i: number) =>
  i % 5 === 0 ? 'delayed' : i % 3 === 0 ? 'on-time' : 'moving';

/* ── Custom Leaflet marker icon ─────────────────────── */
const createBusIcon = (color: string, busNo: string, isSelected: boolean) =>
  L.divIcon({
    className: 'custom-bus-marker',
    html: `
      <div style="position:relative;cursor:pointer;">
        <div style="
          width:24px;height:24px;
          background:radial-gradient(circle at 30% 30%,${color},transparent 80%);
          border:${isSelected ? '2px solid white' : '1px solid ' + color};
          border-radius:50%;
          box-shadow:0 0 ${isSelected ? '15px' : '8px'} ${color};
          animation:${isSelected ? 'pulse-heavy 1s infinite alternate' : 'pulse-light 2s infinite alternate'};
        "></div>
        <div style="
          position:absolute;top:-18px;left:50%;transform:translateX(-50%);
          background:rgba(15,23,42,0.85);color:${color};
          font-family:Orbitron;font-size:8px;font-weight:bold;
          padding:2px 4px;border-radius:4px;border:1px solid ${color};
          white-space:nowrap;
          display:${isSelected ? 'block' : 'none'};
        ">${busNo}</div>
      </div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });

/* ── MapUpdater: flies map to selected city ─────────── */
function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, 13, { animate: true, duration: 1.5 });
  }, [center, map]);
  return null;
}

/* ═══════════════════════════════════════════════════════ */
export default function LiveTracking() {
  const { busSchedules, selectedCity, loading } = useData();
  const [simTime, setSimTime] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => { setSelected(null); }, [selectedCity]);

  const cityBuses = useMemo(() => {
    const buses = busSchedules.filter(s => s.District === selectedCity);
    const unique = new Map<string, typeof buses[0]>();
    buses.forEach(b => { if (!unique.has(b.BusNo)) unique.set(b.BusNo, b); });
    return Array.from(unique.values()).slice(0, 24);
  }, [busSchedules, selectedCity]);

  /* Simulation tick */
  useEffect(() => {
    const id = setInterval(() => setSimTime(t => t + 1), 1800);
    return () => clearInterval(id);
  }, []);

  const baseCoords = (CITY_COORDS[selectedCity] || [13.0827, 80.2707]) as [number, number];

  const busPositions = useMemo(() => {
    return cityBuses.map((bus, i) => {
      const t = simTime * 0.04 + (i / (cityBuses.length || 1)) * Math.PI * 2;
      const rx = 0.03 + (i % 3) * 0.01;
      const ry = 0.04 + (i % 4) * 0.01;
      const lat = baseCoords[0] + Math.cos(t * (0.6 + i * 0.03)) * rx;
      const lng = baseCoords[1] + Math.sin(t * (0.5 + i * 0.02)) * ry;
      return {
        ...bus,
        lat, lng,
        color: statusColor(i),
        status: statusLabel(i),
        speed: 40 + ((i * 7) % 30),
        occupancy: 30 + ((simTime + i * 11) % 70),
      };
    });
  }, [cityBuses, simTime, baseCoords]);

  const selectedBus = selected !== null ? busPositions[selected] : null;

  const totalMoving  = busPositions.filter(b => b.status === 'moving').length;
  const totalOnTime  = busPositions.filter(b => b.status === 'on-time').length;
  const totalDelayed = busPositions.filter(b => b.status === 'delayed').length;

  const statCards = [
    { label: 'Moving',  value: totalMoving,  Icon: Navigation,  color: 'hsl(180 100% 45%)' },
    { label: 'On Time', value: totalOnTime,  Icon: CheckCircle, color: 'hsl(145 70% 50%)' },
    { label: 'Delayed', value: totalDelayed, Icon: AlertCircle, color: 'hsl(30 100% 58%)' },
  ];

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-[70vh]">
          <div className="text-center space-y-4">
            <div className="relative mx-auto w-16 h-16">
              <div className="absolute inset-0 rounded-full border-2 border-cyan-400/20 animate-ping" />
              <div className="absolute inset-2 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin" />
            </div>
            <p className="text-xs font-heading tracking-[0.25em] text-muted-foreground">INITIALIZING GPS NETWORK</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">

        {/* ── Header ── */}
        <motion.div
          className="hero-header"
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="hero-bg-lines" />
          <div className="hero-corner-tl" />
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative z-10">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Radio className="h-3.5 w-3.5 text-neon-cyan" />
                <p className="text-[10px] font-heading tracking-[0.22em] text-muted-foreground uppercase">Real-time Fleet Intelligence</p>
              </div>
              <h1 className="page-title text-2xl gradient-text">LIVE BUS TRACKING</h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                GPS mapping · <span className="text-neon-cyan">{selectedCity}</span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="hero-live-badge">
                <div className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
                <span>LIVE</span>
              </div>
              <div className="text-right">
                <p className="text-xs font-heading font-bold text-foreground">{cityBuses.length} buses</p>
                <p className="text-[10px] text-muted-foreground">active fleet</p>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-border/40 flex items-center gap-3 relative z-10">
            <Zap className="h-3.5 w-3.5 text-neon-cyan shrink-0" />
            <p className="text-[10px] font-heading tracking-[0.18em] text-muted-foreground uppercase shrink-0">City</p>
            <CitySelector />
          </div>
        </motion.div>

        {/* ── Fleet Stats strip ── */}
        <div className="grid grid-cols-3 gap-3">
          {statCards.map((s, i) => (
            <motion.div
              key={s.label}
              className="glass-card rounded-xl p-4 flex items-center gap-3"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.08 }}
            >
              <div
                className="p-2 rounded-lg"
                style={{ background: s.color + '15', border: '1px solid ' + s.color + '30' }}
              >
                <s.Icon className="h-4 w-4" style={{ color: s.color }} />
              </div>
              <div>
                <p className="text-xl font-heading font-bold" style={{ color: s.color }}>{s.value}</p>
                <p className="text-[10px] text-muted-foreground font-heading uppercase tracking-wider">{s.label}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* ── Main layout: Map + Sidebar ── */}
        <div className="grid lg:grid-cols-[1fr_300px] gap-4">

          {/* ═══ Leaflet Map ═══ */}
          <motion.div
            className="glass-card rounded-2xl overflow-hidden relative"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            style={{ height: 500 }}
          >
            {/* Map header overlay */}
            <div className="flex z-20 absolute top-0 left-0 right-0 items-center justify-between px-5 py-3 border-b border-border/40 bg-background/80 backdrop-blur-md">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-neon-cyan animate-pulse" />
                <span className="text-xs font-heading text-foreground">{selectedCity} Topo-Network</span>
              </div>
              <div className="flex items-center gap-3 text-[10px] text-muted-foreground font-heading">
                {['cyan = moving', 'green = on-time', 'orange = delayed'].map(l => (
                  <span key={l} className="hidden sm:inline">{l}</span>
                ))}
              </div>
            </div>

            {/* Leaflet map */}
            <MapContainer
              center={baseCoords}
              zoom={13}
              zoomControl={false}
              style={{ width: '100%', height: '100%' }}
            >
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
              />
              <MapUpdater center={baseCoords} />
              {busPositions.map((bus, i) => (
                <Marker
                  key={bus.BusNo + i}
                  position={[bus.lat, bus.lng]}
                  icon={createBusIcon(bus.color, bus.BusNo, selected === i)}
                  eventHandlers={{ click: () => setSelected(selected === i ? null : i) }}
                />
              ))}
            </MapContainer>

            {/* Bus info card */}
            <AnimatePresence>
              {selectedBus && (
                <motion.div
                  className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-72 z-[1000]"
                  initial={{ opacity: 0, y: 16, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 16, scale: 0.95 }}
                >
                  <div
                    className="glass-card rounded-xl p-4 border bg-background/95 backdrop-blur-xl relative"
                    style={{ borderColor: selectedBus.color + '44', boxShadow: '0 0 30px ' + selectedBus.color + '20' }}
                  >
                    <div
                      className="absolute top-0 left-0 right-0 h-[2px] rounded-t-xl"
                      style={{ background: 'linear-gradient(90deg, transparent, ' + selectedBus.color + ', transparent)' }}
                    />
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="font-mono text-sm font-bold" style={{ color: selectedBus.color }}>{selectedBus.BusNo}</p>
                        <p className="text-xs text-muted-foreground">{selectedBus.BusName}</p>
                      </div>
                      <span
                        className="text-[10px] font-heading px-2 py-0.5 rounded-full border"
                        style={{ color: selectedBus.color, borderColor: selectedBus.color + '44', background: selectedBus.color + '11' }}
                      >
                        {selectedBus.status.toUpperCase()}
                      </span>
                    </div>
                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Route</span>
                        <span className="font-heading text-foreground">{selectedBus.From} → {selectedBus.To}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Speed</span>
                        <span className="font-heading" style={{ color: selectedBus.color }}>{selectedBus.speed} km/h</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Occupancy</span>
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-20 bg-muted/40 rounded-full overflow-hidden">
                            <motion.div
                              className="h-full rounded-full"
                              style={{ background: selectedBus.color }}
                              initial={{ width: 0 }}
                              animate={{ width: selectedBus.occupancy + '%' }}
                              transition={{ duration: 0.6 }}
                            />
                          </div>
                          <span className="font-heading text-foreground">{selectedBus.occupancy}%</span>
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Departure</span>
                        <span className="font-heading text-foreground">{selectedBus.Time}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelected(null)}
                      className="mt-3 w-full text-[10px] font-heading text-muted-foreground hover:text-foreground transition-colors text-center"
                    >
                      CLOSE ✕
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* ═══ Fleet sidebar ═══ */}
          <motion.div
            className="glass-card rounded-2xl overflow-hidden flex flex-col"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            style={{ maxHeight: 500 }}
          >
            <div className="px-4 py-3 border-b border-border/40 flex items-center gap-2">
              <Bus className="h-4 w-4 text-neon-cyan" />
              <span className="text-sm font-heading text-foreground">Active Fleet</span>
              <span className="ml-auto text-[10px] font-heading px-2 py-0.5 rounded-full bg-neon-cyan/10 border border-neon-cyan/20 text-neon-cyan">
                {cityBuses.length} units
              </span>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-border/30">
              {busPositions.map((bus, i) => (
                <motion.button
                  key={bus.BusNo + i}
                  className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-muted/20 transition-colors text-left"
                  style={selected === i ? { background: bus.color + '08', borderLeft: '2px solid ' + bus.color } : {}}
                  onClick={() => setSelected(selected === i ? null : i)}
                  whileHover={{ x: 2 }}
                >
                  <div
                    className="w-2 h-2 rounded-full shrink-0 animate-pulse"
                    style={{ background: bus.color, boxShadow: '0 0 6px ' + bus.color }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-xs font-bold" style={{ color: bus.color }}>{bus.BusNo}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{bus.From} → {bus.To}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-[9px] font-heading text-muted-foreground">{bus.speed}km/h</span>
                    <div className="flex gap-[2px]">
                      {Array.from({ length: 5 }).map((_, b) => (
                        <div
                          key={b}
                          className="w-[3px] h-[8px] rounded-sm"
                          style={{
                            background: b < Math.ceil(bus.speed / 14) ? bus.color : 'hsl(220 15% 20%)',
                            opacity: b < Math.ceil(bus.speed / 14) ? 0.8 : 0.3,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
            <div className="px-4 py-3 border-t border-border/40 shrink-0">
              <div className="flex items-center gap-2">
                <Wifi className="h-3.5 w-3.5 text-neon-green" />
                <span className="text-[10px] font-heading text-muted-foreground">GPS SYNC ·</span>
                <span className="text-[10px] font-heading text-neon-green">ALL UNITS ONLINE</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* ── Bus schedule cards ── */}
        <motion.div
          className="glass-card rounded-xl p-5"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Clock className="h-4 w-4 text-neon-purple" />
            <h3 className="text-sm font-heading font-semibold text-foreground">
              Active Fleet Details — {selectedCity}
            </h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
            {busPositions.map((bus, i) => (
              <motion.div
                key={i}
                className="p-3 rounded-xl border cursor-pointer transition-all duration-200"
                style={{
                  background: selected === i ? bus.color + '10' : 'hsl(220 15% 12% / 0.5)',
                  borderColor: selected === i ? bus.color + '50' : 'hsl(220 15% 20% / 0.5)',
                  boxShadow: selected === i ? '0 0 16px ' + bus.color + '20' : 'none',
                }}
                whileHover={{ scale: 1.03, y: -2 }}
                onClick={() => setSelected(selected === i ? null : i)}
              >
                <p className="font-mono text-xs font-bold mb-1" style={{ color: bus.color }}>{bus.BusNo}</p>
                <p className="text-[9px] text-muted-foreground leading-tight truncate">{bus.BusName}</p>
                <div className="flex items-center gap-1 mt-1.5">
                  <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: bus.color }} />
                  <span className="text-[9px] font-heading" style={{ color: bus.color }}>{bus.status}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

      </motion.div>
    </AppLayout>
  );
}
