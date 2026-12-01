import { AppLayout } from '@/components/AppLayout';
import { useData } from '@/context/DataContext';
import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, MessageSquareHeart, CheckCircle2 } from 'lucide-react';

export default function Feedback() {
  const { loading } = useData();
  const [feedbacks, setFeedbacks] = useState<Array<{ busNo: string; rating: number; comment: string; date: string }>>([
    { busNo: 'TN87-5000', rating: 4, comment: 'Good service, on time.', date: '2025-06-10' },
    { busNo: 'TN14-5001', rating: 2, comment: 'Bus was very crowded. Poor AC.', date: '2025-06-11' },
    { busNo: 'TN74-5002', rating: 5, comment: 'Excellent setup and clean bus.', date: '2025-06-12' },
    { busNo: 'TN95-5003', rating: 3, comment: 'Average experience.', date: '2025-06-13' },
    { busNo: 'TN85-5004', rating: 1, comment: 'Total mess, engine broke down midway.', date: '2025-06-14' },
    { busNo: 'TN43-9912', rating: 5, comment: 'The EV bus was incredibly smooth and silent!', date: '2025-06-15' },
  ]);

  const [newBusNo, setNewBusNo] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  // Deriving Health Metrics
  const avgRating = useMemo(() => {
    if (!feedbacks.length) return 0;
    return Number((feedbacks.reduce((s, f) => s + f.rating, 0) / feedbacks.length).toFixed(1));
  }, [feedbacks]);

  const satisfactionScore = feedbacks.length 
    ? Math.round((feedbacks.filter(f => f.rating >= 4).length / feedbacks.length) * 100) 
    : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBusNo.trim() || !newComment.trim()) return;
    setFeedbacks(prev => [{ 
      busNo: newBusNo, 
      rating: newRating, 
      comment: newComment, 
      date: new Date().toISOString().split('T')[0] 
    }, ...prev]);
    setNewBusNo(''); setNewRating(5); setNewComment('');
    
    // Trigger Success Animation
    setIsSuccess(true);
    setTimeout(() => setIsSuccess(false), 3000);
  };

  if (loading) return (
    <AppLayout>
      <div className="flex items-center justify-center h-[60vh]">
        <div className="h-12 w-12 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
      </div>
    </AppLayout>
  );

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 max-w-7xl mx-auto">
        
        {/* ── Header ── */}
        <motion.div className="hero-header-v2" initial={{ y: -10 }} animate={{ y: 0 }}>
          <div className="flex items-center gap-3 mb-2">
             <MessageSquareHeart className="w-5 h-5 text-indigo-400" />
             <p className="text-[10px] font-heading tracking-[0.2em] text-muted-foreground uppercase">Community Pulse</p>
          </div>
          <h1 className="page-title text-3xl md:text-4xl bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
            PASSENGER FEEDBACK
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Live sentiment analysis and public transport ratings across the network.</p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Main Ring Box (Takes up 2/3 columns on desktop via a trick, wait let's use explicit cols) */}
          <div className="md:col-span-1 flex flex-col gap-6">
            
            {/* Health Ring UI */}
            <div className="chart-card-modern flex flex-col items-center justify-center p-8 relative overflow-hidden h-[300px]">
               <div className="absolute top-[-20%] right-[-20%] w-[200px] h-[200px] bg-purple-500/10 rounded-full blur-[80px]" />
               
               <p className="text-sm font-heading font-bold text-foreground absolute top-4 left-5">Network Sentiment</p>
               
               <div className="relative w-40 h-40 mt-6">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                     <circle cx="50" cy="50" r="45" fill="none" stroke="hsl(220 15% 16%)" strokeWidth="6" />
                     <motion.circle
                        cx="50" cy="50" r="45" fill="none"
                        stroke={satisfactionScore >= 70 ? "hsl(145 70% 50%)" : satisfactionScore >= 40 ? "hsl(30 100% 58%)" : "hsl(320 80% 60%)"}
                        strokeWidth="6"
                        strokeDasharray={`${(satisfactionScore / 100) * 282.7} 282.7`}
                        strokeLinecap="round"
                        initial={{ strokeDashoffset: 282.7 }}
                        animate={{ strokeDashoffset: 0 }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        style={{ filter: `drop-shadow(0 0 6px ${satisfactionScore >= 70 ? "hsl(145 70% 50%)" : "hsl(30 100% 58%)"})` }}
                     />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                     <span className={`text-3xl font-bold font-display ${satisfactionScore >= 70 ? "text-emerald-400" : satisfactionScore >= 40 ? "text-amber-500" : "text-rose-400"}`}>
                        {satisfactionScore}%
                     </span>
                     <span className="text-[10px] uppercase font-heading text-muted-foreground tracking-widest mt-1">Satisfaction</span>
                  </div>
               </div>

               <div className="flex gap-1 mt-6">
                 {[1,2,3,4,5].map(s => <Star key={s} className={`h-5 w-5 ${s <= Math.round(avgRating) ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_8px_#fbbf24]' : 'text-muted-foreground/30'}`} />)}
               </div>
               <p className="text-xs font-mono mt-2 text-muted-foreground">{avgRating.toFixed(1)} Average • {feedbacks.length} Reviews</p>
            </div>

          </div>

          {/* Form Side */}
          <div className="md:col-span-2">
            <form onSubmit={handleSubmit} className="chart-card-modern p-6 h-[300px] flex flex-col justify-between relative overflow-hidden group border-indigo-500/20">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
              
              <div>
                <h3 className="text-lg font-heading font-bold text-foreground mb-1">Submit Transport Feedback</h3>
                <p className="text-xs text-muted-foreground mb-6">Help us improve the Tamil Nadu Smart City commute standard.</p>
                
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-heading uppercase text-muted-foreground ml-1 text-indigo-400">Bus Registry Format</label>
                    <input
                      required
                      value={newBusNo} onChange={e => setNewBusNo(e.target.value)}
                      placeholder="e.g. TN87-5000"
                      className="w-full bg-background/50 border border-border/60 rounded-lg px-4 py-2 text-sm text-foreground focus:outline-none focus:border-indigo-400/50 backdrop-blur-sm transition-colors uppercase"
                    />
                  </div>
                  
                  <div className="space-y-1">
                     <label className="text-[10px] font-heading uppercase text-muted-foreground ml-1 text-amber-400">Service Rating</label>
                     <div className="flex items-center gap-1 h-9 px-2 bg-background/30 rounded-lg border border-border/40">
                        {[1,2,3,4,5].map(s => (
                          <button key={s} type="button" onClick={() => setNewRating(s)} className="p-1 hover:scale-110 transition-transform">
                            <Star className={`h-5 w-5 ${s <= newRating ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground/50 hover:text-amber-400/50'}`} />
                          </button>
                        ))}
                     </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-heading uppercase text-muted-foreground ml-1 text-purple-400">Public Comment</label>
                  <input
                    required
                    value={newComment} onChange={e => setNewComment(e.target.value)}
                    placeholder="Describe your journey experience..."
                    className="w-full bg-background/50 border border-border/60 rounded-lg px-4 py-2 text-sm text-foreground focus:outline-none focus:border-purple-400/50 backdrop-blur-sm transition-colors"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between mt-4">
                <AnimatePresence>
                  {isSuccess && (
                     <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-2 text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" />
                        <span className="text-xs font-semibold">Feedback securely verified locally.</span>
                     </motion.div>
                  )}
                </AnimatePresence>
                <div className="flex-1" />
                <button type="submit" className="flex items-center gap-2 px-6 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-heading font-bold shadow-[0_0_20px_rgba(99,102,241,0.4)] transition-all transform hover:-translate-y-0.5">
                  Publish Review
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* ── Community Stream ── */}
        <div className="chart-card-modern">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-heading font-bold text-foreground">Recent Commoter Reports</h3>
            <span className="text-[10px] bg-muted/40 border border-border px-2 py-1 rounded text-muted-foreground font-mono">LIVE FEED</span>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence>
              {feedbacks.map((f, i) => (
                <motion.div 
                  key={i} 
                  initial={{ opacity: 0, scale: 0.95, y: 10 }} 
                  animate={{ opacity: 1, scale: 1, y: 0 }} 
                  transition={{ delay: i * 0.05 }}
                  className="p-5 rounded-xl border border-border/50 bg-background/40 hover:bg-background/60 hover:border-indigo-500/30 transition-colors group"
                >
                  <div className="flex items-center justify-between mb-3 border-b border-border/40 pb-3">
                    <span className="font-mono text-sm font-bold text-indigo-400">{f.busNo}</span>
                    <span className="text-[10px] text-muted-foreground font-mono">{f.date}</span>
                  </div>
                  
                  <div className="flex gap-1 mb-2">
                     {[1,2,3,4,5].map(s => <Star key={s} className={`h-3 w-3 ${s <= f.rating ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground/30'}`} />)}
                  </div>
                  
                  <p className="text-sm text-foreground leading-relaxed">"{f.comment}"</p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

      </motion.div>
    </AppLayout>
  );
}
