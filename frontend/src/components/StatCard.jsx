import React from 'react';
import PremiumCard from './PremiumCard';

export default function StatCard({ title, value, icon: Icon, trend, trendLabel = 'from last week', color = 'emerald' }) {
  const colors = {
    accent: {
      bg: 'bg-[var(--accent-color)]/10 border-[var(--accent-color)]/15',
      icon: 'text-accent',
      glow: 'shadow-[0_4px_24px_-4px_var(--accent-shadow)]',
    },
    emerald: {
      bg: 'bg-emerald-500/10 border-emerald-500/15',
      icon: 'text-emerald-400',
      glow: 'shadow-[0_4px_24px_-4px_rgba(16,185,129,0.15)]',
    },
    teal: {
      bg: 'bg-teal-500/10 border-teal-500/15',
      icon: 'text-teal-400',
      glow: 'shadow-[0_4px_24px_-4px_rgba(20,184,166,0.15)]',
    },
    amber: {
      bg: 'bg-amber-500/10 border-amber-500/15',
      icon: 'text-amber-400',
      glow: 'shadow-[0_4px_24px_-4px_rgba(245,158,11,0.15)]',
    },
    indigo: {
      bg: 'bg-indigo-500/10 border-indigo-500/15',
      icon: 'text-indigo-400',
      glow: 'shadow-[0_4px_24px_-4px_rgba(99,102,241,0.15)]',
    },
    rose: {
      bg: 'bg-rose-500/10 border-rose-500/15',
      icon: 'text-rose-400',
      glow: 'shadow-[0_4px_24px_-4px_rgba(244,63,94,0.15)]',
    }
  };

  const activeColor = colors[color] || colors.accent;

  return (
    <PremiumCard className={`relative border border-white/5 ${activeColor.glow}`} hover={true}>
      <div className="flex items-center justify-between mb-4.5">
        <div>
          <p className="text-slate-400 text-xs font-semibold uppercase tracking-widest mb-1.5">{title}</p>
          <h3 className="text-3xl font-extrabold text-slate-100 tracking-tight">{value}</h3>
        </div>
        <div className={`p-3.5 rounded-2xl border ${activeColor.bg} flex items-center justify-center shadow-inner`}>
          <Icon size={20} className={activeColor.icon} />
        </div>
      </div>
      
      {trend !== undefined && (
        <div className="flex items-center gap-2 text-xs">
          <span
            className={`font-bold px-2 py-0.5 rounded-md text-[10px] tracking-wide ${
              trend >= 0
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/15'
                : 'bg-rose-500/10 text-rose-400 border border-rose-500/15'
            }`}
          >
            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
          <span className="text-slate-500 font-medium">{trendLabel}</span>
        </div>
      )}
    </PremiumCard>
  );
}
