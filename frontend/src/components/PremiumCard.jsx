import React from 'react';
import { motion } from 'framer-motion';

export default function PremiumCard({ children, hover = true, className = '', ...props }) {
  const hoverProps = hover
    ? {
        whileHover: { y: -4, scale: 1.008, borderColor: 'rgba(255, 255, 255, 0.09)' },
        transition: { type: 'spring', stiffness: 350, damping: 18 },
      }
    : {};

  return (
    <motion.div
      {...hoverProps}
      className={`premium-glass shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] relative overflow-hidden transition-colors duration-300 ${className}`}
      {...props}
    >
      {/* Decorative gradient overlay - very subtle Linear-style glow */}
      <div className="absolute inset-0 bg-gradient-to-tr from-[var(--accent-color)]/3 via-transparent to-[var(--orb-2)]/3 pointer-events-none" />
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/5 to-transparent pointer-events-none" />
      
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}
