import { useLocation, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Bus, Users, MapPin, AlertTriangle, Ticket,
  BarChart3, MessageSquare, TrendingUp, Leaf, Menu, X, LogOut, ChevronRight, Activity, BatteryCharging, Sun, Moon, Car, Plane
} from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/components/ThemeProvider';
import { toast } from 'sonner';

const navItems = [
  { title: 'Dashboard',          path: '/',           icon: LayoutDashboard, color: 'var(--brand-blue)' },
  { title: 'Bus Schedules',      path: '/schedules',  icon: Bus,             color: 'var(--brand-purple)' },
  { title: 'Ticket Booking',     path: '/booking',    icon: Ticket,          color: 'var(--brand-green)' },
  { title: 'User Analytics',     path: '/analytics',  icon: Users,           color: 'var(--brand-pink)' },
  { title: 'Auto Analytics',     path: '/auto-analytics', icon: Car,         color: 'var(--brand-orange)' },
  { title: 'Airline Analytics',  path: '/airline-analytics', icon: Plane,    color: 'var(--brand-blue)' },
  { title: 'R Studio Analytics', path: '/r-analytics',icon: Activity,        color: 'var(--brand-purple)' },
  { title: 'Live Tracking',      path: '/tracking',   icon: MapPin,          color: 'var(--brand-pink)' },
  { title: 'Breakdowns',         path: '/breakdowns', icon: AlertTriangle,   color: 'var(--brand-orange)' },
  { title: 'TN Bus Network',     path: '/tn-bus-network', icon: Bus,         color: 'var(--brand-purple)' },
  { title: 'EV Charging Hub',    path: '/ev-hub',     icon: BatteryCharging, color: 'var(--brand-green)' },
  { title: 'City Comparison',    path: '/comparison', icon: BarChart3,       color: 'var(--brand-blue)' },
  { title: 'Feedback',           path: '/feedback',   icon: MessageSquare,   color: 'var(--brand-purple)' },
  { title: 'Predictions',        path: '/predictions',icon: TrendingUp,      color: 'var(--brand-blue)' },
  { title: 'Environment',        path: '/environment',icon: Leaf,            color: 'var(--brand-green)' },
];

export function AppSidebar() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not sign out. Please try again.');
    }
  };

  const sidebarContentJSX = (
    <div className="flex flex-col h-full bg-background/60 backdrop-blur-3xl border-r border-border/40 shadow-[4px_0_24px_-4px_rgba(0,0,0,0.02)] relative z-20">

      {/* ── Logo ── */}
      <div className="p-6 pb-4 border-b border-border/30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Bus className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="font-display text-base font-bold tracking-tight text-foreground">Smart City Hub</h1>
            <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Transport Network</p>
          </div>
        </div>
      </div>

      {/* ── User Profile ── */}
      {user && (
        <div className="px-4 py-4 border-b border-border/30">
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-muted/40 border border-border/50 hover:bg-muted/60 transition-colors">
            <div className="w-9 h-9 rounded-lg overflow-hidden shrink-0 bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
              {user.avatar
                ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                : <span className="text-sm font-bold text-blue-600 dark:text-blue-400">{user.name[0]?.toUpperCase()}</span>
              }
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground truncate">{user.name}</p>
              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
            </div>
            {user.provider === 'google' && (
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
            )}
          </div>
        </div>
      )}

      {/* ── Nav ── */}
      <nav className="flex-1 py-4 overflow-y-auto px-3 custom-scrollbar">
        {navItems.map((item, idx) => {
          const active = location.pathname === item.path;
          return (
            <motion.div
              key={item.path}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.03, ease: 'easeOut' }}
            >
              <Link
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl mb-1 transition-all duration-200 relative overflow-hidden ${
                  active ? 'bg-white shadow-[0_2px_10px_rgba(0,0,0,0.04)] border border-border/50 dark:bg-white/5' : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="active-nav-indicator"
                    className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full"
                    style={{ background: `hsl(${item.color})` }}
                  />
                )}

                <div 
                  className={`flex items-center justify-center w-8 h-8 rounded-lg shrink-0 transition-all ${active ? 'bg-opacity-10' : 'bg-muted group-hover:bg-background'}`}
                  style={active ? { background: `hsla(${item.color}, 0.1)`, color: `hsl(${item.color})` } : {}}
                >
                  <item.icon className="h-4 w-4" />
                </div>

                <span className={`font-medium text-sm ${active ? 'text-foreground' : ''}`}>
                  {item.title}
                </span>

                {!active && (
                  <ChevronRight className="h-4 w-4 ml-auto opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground/50" />
                )}
              </Link>
            </motion.div>
          );
        })}
      </nav>

      {/* ── Footer ── */}
      <div className="p-4 border-t border-border/30 space-y-3">
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="w-full flex items-center justify-between p-2 rounded-xl text-sm font-semibold text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors border border-transparent hover:border-border/50"
        >
          <span className="flex items-center gap-2">
            {theme === 'dark' ? <Moon className="h-4 w-4 text-blue-400" /> : <Sun className="h-4 w-4 text-amber-500" />}
            <span>{theme === 'dark' ? 'Night Mode' : 'Sun Mode'}</span>
          </span>
          <div className="w-8 h-4 rounded-full bg-muted-foreground/20 relative flex items-center p-0.5">
            <motion.div 
              layout 
              className="w-3 h-3 rounded-full bg-foreground shadow-sm"
              initial={false}
              animate={{ x: theme === 'dark' ? 16 : 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
            />
          </div>
        </button>
        
        <div className="flex flex-col gap-1 px-2 pt-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground font-medium">System Status</span>
            <span className="text-green-500 font-semibold flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              Optimal
            </span>
          </div>
        </div>
        <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-semibold transition-all duration-200 text-rose-500 border border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/10 hover:border-rose-500/30">
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed top-4 left-4 z-50 lg:hidden glass-panel p-2.5 rounded-xl shadow-lg"
      >
        {mobileOpen ? <X className="h-5 w-5 text-foreground" /> : <Menu className="h-5 w-5 text-foreground" />}
      </button>

      {/* Desktop Sidebar */}
      <aside className="fixed left-0 top-0 h-full z-40 hidden lg:flex flex-col w-[260px] transition-transform duration-300">
        {sidebarContentJSX}
      </aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-background/40 backdrop-blur-sm z-30 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed left-0 top-0 h-full z-40 flex flex-col w-[260px] lg:hidden"
            >
              {sidebarContentJSX}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
