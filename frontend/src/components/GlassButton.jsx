import React from 'react';
import { motion } from 'framer-motion';

export default function GlassButton({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  disabled = false,
  type = 'button',
  className = '',
  ...props
}) {
  const baseClass = 'font-semibold tracking-wide transition-all duration-300 flex items-center justify-center gap-2 rounded-xl disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#030712]';
  
  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-lg',
    md: 'px-5 py-2.5 text-sm rounded-xl',
    lg: 'px-6 py-3.5 text-base rounded-xl',
  };
  
  const variants = {
    primary: 'bg-accent hover:brightness-110 text-white shadow-glow-accent border border-[var(--accent-color)]/20 focus:ring-[var(--accent-color)]',
    secondary: 'bg-slate-900/60 backdrop-blur-md hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white shadow-lg focus:ring-slate-700',
    danger: 'bg-gradient-to-r from-rose-500 via-rose-600 to-red-600 hover:from-rose-400 hover:to-red-500 text-white shadow-[0_4px_20px_-2px_rgba(244,63,94,0.3)] border border-rose-500/30 focus:ring-rose-500',
    ghost: 'bg-transparent hover:bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-transparent hover:border-slate-800/80 focus:ring-slate-800',
    amber: 'bg-gradient-to-r from-amber-500 via-amber-600 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white shadow-[0_4px_20px_-2px_rgba(245,158,11,0.3)] border border-amber-500/30 focus:ring-amber-500',
  };

  return (
    <motion.button
      whileHover={{ scale: 1.025, y: -1 }}
      whileTap={{ scale: 0.975, y: 0 }}
      transition={{ type: 'spring', stiffness: 450, damping: 14 }}
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClass} ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
}
