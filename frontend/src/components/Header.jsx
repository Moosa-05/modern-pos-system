import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, Clock, Palette, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Header({ open, setOpen, theme, setTheme }) {
  const location = useLocation();
  const [time, setTime] = useState(new Date());
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowThemeMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Dashboard Overview';
    if (path.startsWith('/products/add')) return 'Add New Inventory Product';
    if (path.startsWith('/products/edit')) return 'Edit Product Details';
    if (path.startsWith('/products')) return 'Product Inventory';
    if (path.startsWith('/pos')) return 'POS Cashier Terminal';
    if (path.startsWith('/orders')) return 'Transactions & Order Logs';
    if (path.startsWith('/analytics')) return 'Sales & Performance Reports';
    if (path.startsWith('/settings')) return 'System Settings';
    return '404 Page Not Found';
  };

  const themeOptions = [
    { id: 'theme-graphite', name: 'Graphite Obsidian', accent: '#10b981', desc: 'Linear dark styling' },
    { id: 'theme-slate', name: 'Nordic Slate', accent: '#3b82f6', desc: 'Cool slate steel' },
    { id: 'theme-warm-gray', name: 'Notion Warm', accent: '#f59e0b', desc: 'Luxurious warm graphite' },
    { id: 'theme-nebula', name: 'Midnight Nebula', accent: '#a855f7', desc: 'Deep space violet' },
  ];

  return (
    <header className="h-20 border-b border-[var(--border-color)] px-6 flex items-center justify-between bg-[var(--bg-primary)]/30 backdrop-blur-md sticky top-0 z-30 transition-colors duration-300">
      <div className="flex items-center gap-4">
        {/* Toggle button */}
        <button
          onClick={() => setOpen(!open)}
          className="p-2.5 bg-[var(--bg-input)] border border-[var(--border-color)] hover:border-white/10 hover:bg-white/5 text-slate-300 hover:text-white rounded-xl transition-all duration-200 cursor-pointer"
        >
          <Menu size={16} />
        </button>
        
        <motion.h1
          key={getPageTitle()}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="text-base font-bold text-slate-100 tracking-wider font-display uppercase"
        >
          {getPageTitle()}
        </motion.h1>
      </div>

      <div className="flex items-center gap-4">
        {/* Time display */}
        <div className="hidden sm:flex items-center gap-2 text-slate-400 text-xs bg-[var(--bg-input)] border border-[var(--border-color)] px-4 py-2.5 rounded-xl shadow-inner">
          <Clock size={13} className="text-accent" />
          <span className="font-semibold">
            {time.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </span>
          <span className="text-slate-600 font-bold">•</span>
          <span className="font-mono text-slate-300">
            {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        </div>

        {/* Theme Switcher Button & Menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setShowThemeMenu(!showThemeMenu)}
            className="p-2.5 bg-[var(--bg-input)] border border-[var(--border-color)] hover:border-white/10 hover:bg-white/5 text-slate-300 hover:text-white rounded-xl transition-all duration-200 cursor-pointer flex items-center justify-center"
            title="Switch Visual Theme"
          >
            <Palette size={16} className="text-accent" />
          </button>

          <AnimatePresence>
            {showThemeMenu && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.15, ease: 'easeOut' }}
                className="absolute right-0 mt-2 w-64 premium-glass p-3 border border-white/10 shadow-2xl z-50 space-y-1.5"
              >
                <div className="px-2 py-1 border-b border-white/5 mb-1">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Theme Customizer</p>
                </div>

                {themeOptions.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => {
                      setTheme(opt.id);
                      setShowThemeMenu(false);
                    }}
                    className={`w-full flex items-center justify-between p-2 rounded-xl text-left transition-all duration-200 cursor-pointer border ${
                      theme === opt.id
                        ? 'bg-white/5 border-white/10 text-white'
                        : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/3'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-3.5 h-3.5 rounded-full flex-shrink-0 border border-white/20"
                        style={{ backgroundColor: opt.accent, boxShadow: `0 0 10px ${opt.accent}40` }}
                      />
                      <div>
                        <p className="text-xs font-semibold">{opt.name}</p>
                        <p className="text-[9px] text-slate-500 mt-0.5">{opt.desc}</p>
                      </div>
                    </div>

                    {theme === opt.id && (
                      <Check size={14} className="text-accent" />
                    )}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Status Badge */}
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/15 text-emerald-400 text-xs font-semibold shadow-sm">
          <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
          <span>Live API</span>
        </div>
      </div>
    </header>
  );
}
