import { ReactNode } from 'react';
import { AppSidebar } from './AppSidebar';
import AIAssistant from './AIAssistant';

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen relative overflow-x-hidden bg-background text-foreground">
      
      {/* ── Soft Premium Mesh Background ── */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="mesh-bg" />
      </div>

      {/* Subtle Noise Texture for realism (optional but adds massive premium feel) */}
      <div 
        className="fixed inset-0 z-0 pointer-events-none opacity-[0.03] mix-blend-overlay"
        style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}
      />

      <AppSidebar />

      <main className="lg:ml-[260px] min-h-screen relative z-10 transition-all duration-300">
        <div className="p-4 md:p-6 lg:p-8 max-w-[1600px] mx-auto">
          {children}
        </div>
      </main>

      <AIAssistant />
    </div>
  );
}
