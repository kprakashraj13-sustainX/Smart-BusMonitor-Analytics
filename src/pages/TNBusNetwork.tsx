import { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { AppLayout } from '@/components/AppLayout';
import { tnBusNetwork, District, BusStand, BusRoute } from '@/data/tnBusNetwork';
import { Map, Navigation, Bus, Clock, IndianRupee, MapPin } from 'lucide-react';

/* ── 3D Card Helper ───────────────────────────────────────── */
function TiltCard({ children, className = '' }: { children: React.ReactNode, className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotX = useSpring(useTransform(y, [-1, 1], [15, -15]), { stiffness: 300, damping: 30 });
  const rotY = useSpring(useTransform(x, [-1, 1], [-15, 15]), { stiffness: 300, damping: 30 });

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
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`relative group ${className}`}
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

export default function TNBusNetwork() {
  const [selectedDistrict, setSelectedDistrict] = useState<string>(tnBusNetwork[0].id);
  const [selectedStand, setSelectedStand] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredDistricts = useMemo(() => {
    return tnBusNetwork.filter(d => d.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [searchQuery]);

  const activeDistrict = useMemo(() => tnBusNetwork.find(d => d.id === selectedDistrict), [selectedDistrict]);
  const activeRoutes = useMemo(() => {
    if (!activeDistrict) return [];
    if (!selectedStand) return activeDistrict.routes;
    const standName = activeDistrict.busStants.find(s => s.id === selectedStand)?.name;
    return activeDistrict.routes.filter(r => r.source === standName || r.destination === standName);
  }, [activeDistrict, selectedStand]);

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
  
  const bgX = useSpring(useTransform(mouseX, [-500, 500], [15, -15]), { damping: 30, stiffness: 100 });
  const bgY = useSpring(useTransform(mouseY, [-500, 500], [15, -15]), { damping: 30, stiffness: 100 });
  const fgX = useSpring(useTransform(mouseX, [-500, 500], [30, -30]), { damping: 30, stiffness: 120 });
  const fgY = useSpring(useTransform(mouseY, [-500, 500], [30, -30]), { damping: 30, stiffness: 120 });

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
            background: 'radial-gradient(ellipse at center, hsl(260 80% 65% / 0.05), transparent 60%)', 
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
          <div className="relative z-10 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Map className="h-4 w-4 text-purple-400" />
                <p className="text-[10px] font-heading tracking-[0.2em] text-muted-foreground uppercase">Network Map</p>
              </div>
              <h1 className="page-title text-2xl md:text-3xl bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-cyan-400 leading-tight">
                TN BUS NETWORK
              </h1>
            </div>
            <div className="hero-live-badge">
              <div className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
              <span>TNSTC LINK</span>
            </div>
          </div>
        </motion.div>

        <motion.div className="grid grid-cols-1 lg:grid-cols-4 gap-6 perspective-item" style={{ z: 10 }}>
          {/* Districts Sidebar */}
          <div className="lg:col-span-1 space-y-4 flex flex-col h-[700px]">
            <div className="flex-shrink-0">
              <h3 className="text-xs font-heading tracking-widest text-muted-foreground uppercase mb-3">Find District</h3>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search district..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-muted/20 border border-border/50 rounded-xl py-2.5 px-4 pl-10 text-sm text-foreground focus:outline-none focus:border-purple-500/50 transition-all backdrop-blur-md"
                />
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto pr-2 space-y-2 custom-scrollbar">
              {filteredDistricts.length === 0 ? (
                <div className="text-center py-4 text-sm text-muted-foreground">No districts found</div>
              ) : (
                filteredDistricts.map(district => (
                  <button
                    key={district.id}
                    onClick={() => { setSelectedDistrict(district.id); setSelectedStand(null); }}
                    className={`w-full relative p-3.5 rounded-xl text-left overflow-hidden transition-all duration-300 ${
                      selectedDistrict === district.id 
                        ? 'bg-purple-500/15 border border-purple-500/50 shadow-[0_0_15px_rgba(168,85,247,0.15)]' 
                        : 'bg-card/40 border border-border/50 hover:bg-white/5 hover:border-white/10'
                    } backdrop-blur-md`}
                  >
                    {selectedDistrict === district.id && (
                      <motion.div 
                        layoutId="active-district" 
                        className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-transparent pointer-events-none" 
                      />
                    )}
                    <div className="relative z-10 flex justify-between items-center group">
                      <span className="font-heading font-bold text-sm tracking-wide">{district.name}</span>
                      <Navigation className={`h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 ${selectedDistrict === district.id ? 'text-purple-400' : 'text-muted-foreground'}`} />
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* District Content */}
          <div className="lg:col-span-3 space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeDistrict?.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                {/* Bus Stands 3D Layout */}
                <div>
                  <h3 className="text-xs font-heading tracking-widest text-muted-foreground uppercase mb-4">Major Bus Stands</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {activeDistrict?.busStants.map((stand, i) => (
                      <TiltCard key={stand.id}>
                        <div 
                          onClick={() => setSelectedStand(selectedStand === stand.id ? null : stand.id)}
                          className={`h-full p-5 rounded-2xl border cursor-pointer backdrop-blur-xl transition-all duration-300 ${
                            selectedStand === stand.id 
                              ? 'bg-cyan-500/10 border-cyan-500/50 shadow-[0_0_20px_rgba(6,182,212,0.2)]' 
                              : 'bg-card/40 border-border/50 hover:border-cyan-500/30'
                          }`}
                        >
                          <div className="flex items-center gap-3 relative" style={{ transform: 'translateZ(30px)' }}>
                            <div className="p-2 rounded-lg bg-cyan-500/20 text-cyan-400">
                              <MapPin className="h-5 w-5" />
                            </div>
                            <h4 className="font-heading font-semibold text-sm leading-tight">{stand.name}</h4>
                          </div>
                          <div className="mt-4 flex flex-wrap gap-2" style={{ transform: 'translateZ(20px)' }}>
                            {stand.facilities.map((fac, idx) => (
                              <span key={idx} className="px-2 py-1 rounded-md bg-muted/30 text-[10px] text-muted-foreground border border-border/40">
                                {fac}
                              </span>
                            ))}
                          </div>
                        </div>
                      </TiltCard>
                    ))}
                  </div>
                </div>

                {/* Routes Table */}
                <div className="chart-panel bg-card/40 backdrop-blur-md">
                   <div className="chart-panel-header mb-4">
                    <span className="chart-dot" style={{ background: 'hsl(180 100% 45%)' }} />
                    <span className="chart-title">Available Routes {selectedStand ? '(Filtered)' : ''}</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="data-table w-full">
                      <thead>
                        <tr>
                          <th>Service Type</th>
                          <th>Route No</th>
                          <th>From</th>
                          <th>To</th>
                          <th>Departure</th>
                          <th>Price</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeRoutes?.map((route, i) => (
                          <motion.tr 
                            key={route.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                          >
                            <td>
                              <span className={`px-2 py-1 rounded text-xs font-bold font-heading ${
                                route.type === 'SETC' ? 'bg-orange-500/20 text-orange-400' :
                                route.type === 'TNSTC' ? 'bg-blue-500/20 text-blue-400' :
                                'bg-purple-500/20 text-purple-400'
                              }`}>
                                {route.type}
                              </span>
                            </td>
                            <td className="font-mono text-cyan-400">{route.number}</td>
                            <td className="text-sm font-medium">{route.source}</td>
                            <td className="text-sm font-medium">{route.destination}</td>
                            <td className="text-sm text-muted-foreground flex items-center gap-1">
                              <Clock className="h-3 w-3" /> {route.departureTime}
                            </td>
                            <td className="font-mono text-sm flex items-center">
                              <IndianRupee className="h-3 w-3 mr-0.5" /> {route.price}
                            </td>
                          </motion.tr>
                        ))}
                        {activeRoutes?.length === 0 && (
                          <tr>
                            <td colSpan={6} className="text-center py-8 text-muted-foreground">
                              No routes found for the selected criteria.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </AppLayout>
  );
}
