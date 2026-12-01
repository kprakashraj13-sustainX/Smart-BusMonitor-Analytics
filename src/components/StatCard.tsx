import { motion } from 'framer-motion';
import { ReactNode, useState } from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: string;
  trendDir?: 'up' | 'down' | 'flat';
  color?: 'cyan' | 'purple' | 'pink' | 'green' | 'orange';
  index?: number;
}

const colorMap = {
  cyan:   { var: 'neon-cyan',   hsl: '180 100% 45%' },
  purple: { var: 'neon-purple', hsl: '260 80% 60%' },
  pink:   { var: 'neon-pink',   hsl: '320 80% 55%' },
  green:  { var: 'neon-green',  hsl: '150 80% 50%' },
  orange: { var: 'neon-orange', hsl: '30 100% 55%' },
};

export function StatCard({ title, value, icon, trend, trendDir, color = 'cyan', index = 0 }: StatCardProps) {
  const [hovered, setHovered] = useState(false);
  const c = colorMap[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, rotateX: 15 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ delay: index * 0.08, duration: 0.5, ease: 'easeOut' }}
      className="stat-card"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ perspective: '600px' }}
    >
      {/* Top accent line */}
      <div
        className="absolute top-0 left-0 right-0 h-[2px]"
        style={{ background: `linear-gradient(90deg, transparent, hsl(${c.hsl}), transparent)` }}
      />

      {/* Ambient glow on hover */}
      <motion.div
        className="absolute inset-0 rounded-xl pointer-events-none"
        animate={{ opacity: hovered ? 1 : 0 }}
        style={{
          background: `radial-gradient(ellipse at 50% 0%, hsl(${c.hsl} / 0.08), transparent 70%)`,
        }}
      />

      <div className="flex items-start justify-between relative z-10">
        <div className="flex-1 min-w-0">
          <p className="text-[10px] text-muted-foreground font-heading uppercase tracking-[0.15em] mb-1">{title}</p>
          <motion.p
            className="text-2xl font-bold font-heading leading-none"
            animate={{ color: hovered ? `hsl(${c.hsl})` : `hsl(${c.hsl})` }}
            style={{ color: `hsl(${c.hsl})`, textShadow: hovered ? `0 0 20px hsl(${c.hsl} / 0.5)` : 'none' }}
          >
            {typeof value === 'number' ? value.toLocaleString() : value}
          </motion.p>
          {trend && (
            <div className="flex items-center gap-1 mt-1.5">
              {trendDir === 'up' && <TrendingUp className="h-3 w-3" style={{ color: `hsl(150 80% 50%)` }} />}
              {trendDir === 'down' && <TrendingDown className="h-3 w-3 text-red-400" />}
              {(!trendDir || trendDir === 'flat') && <Minus className="h-3 w-3 text-muted-foreground" />}
              <p className="text-[10px]" style={{ color: `hsl(${c.hsl} / 0.7)` }}>{trend}</p>
            </div>
          )}
        </div>

        {/* Icon box */}
        <motion.div
          className="p-2.5 rounded-xl shrink-0 ml-2"
          animate={{
            boxShadow: hovered ? `0 0 20px hsl(${c.hsl} / 0.4), inset 0 0 10px hsl(${c.hsl} / 0.1)` : `0 0 8px hsl(${c.hsl} / 0.2)`,
          }}
          style={{
            background: `hsl(${c.hsl} / 0.1)`,
            border: `1px solid hsl(${c.hsl} / 0.2)`,
          }}
        >
          {icon}
        </motion.div>
      </div>

      {/* Bottom scan shimmer */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-[1px] pointer-events-none"
        animate={{ opacity: hovered ? 0.6 : 0.15 }}
        style={{ background: `linear-gradient(90deg, transparent, hsl(${c.hsl}), transparent)` }}
      />
    </motion.div>
  );
}
