import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Home, 
  Package, 
  ShoppingCart, 
  Receipt, 
  BarChart3, 
  Settings, 
  LogOut, 
  ChevronLeft 
} from 'lucide-react';

export default function Sidebar({ open, setOpen, theme }) {
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = [
    { icon: Home, label: 'Dashboard', path: '/' },
    { icon: Package, label: 'Products', path: '/products' },
    { icon: ShoppingCart, label: 'POS Billing', path: '/pos' },
    { icon: Receipt, label: 'Orders History', path: '/orders' },
    { icon: BarChart3, label: 'Analytics Reports', path: '/analytics' },
    { icon: Settings, label: 'System Settings', path: '/settings' },
  ];

  return (
    <motion.div
      animate={{ width: open ? 260 : 76 }}
      transition={{ type: 'spring', damping: 25, stiffness: 220 }}
      className="fixed left-0 top-0 h-screen bg-[var(--bg-primary)]/50 border-r border-[var(--border-color)] flex flex-col z-50 backdrop-blur-2xl transition-colors duration-300"
    >
      {/* Sidebar Header */}
      <div className="p-4.5 border-b border-[var(--border-color)] flex items-center justify-between h-20 transition-colors duration-300">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-9 h-9 bg-accent rounded-xl flex items-center justify-center shadow-lg shadow-glow-accent flex-shrink-0 transition-all duration-300">
            <ShoppingCart size={18} className="text-[var(--bg-primary)] font-black transition-colors duration-300" />
          </div>
          {open && (
            <motion.span
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="font-bold text-base text-slate-100 uppercase tracking-widest font-display"
            >
              Apex POS
            </motion.span>
          )}
        </div>
        
        {open && (
          <button
            onClick={() => setOpen(false)}
            className="p-1.5 hover:bg-white/5 border border-transparent hover:border-[var(--border-color)] rounded-lg text-slate-400 hover:text-white transition-all cursor-pointer hidden md:block"
          >
            <ChevronLeft size={16} />
          </button>
        )}
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 p-3.5 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = 
            item.path === '/' 
              ? location.pathname === '/' 
              : location.pathname.startsWith(item.path);

          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3.5 px-3 py-3 rounded-xl transition-all duration-300 group relative overflow-hidden cursor-pointer border ${
                isActive 
                  ? 'bg-gradient-to-r from-white/[0.04] to-transparent text-accent border-[var(--accent-color)]/15 shadow-[inset_0_1px_1px_rgba(255,255,255,0.02)]' 
                  : 'text-slate-400 hover:text-slate-200 border-transparent hover:border-[var(--border-color)] hover:bg-white/3'
              }`}
            >
              {/* Active neon dot indicator */}
              {isActive && (
                <motion.div 
                  layoutId="activeIndicator"
                  className="absolute left-0 top-1/3 bottom-1/3 w-[3px] bg-accent-solid rounded-r-md shadow-glow-accent"
                />
              )}

              <div className="flex-shrink-0 relative z-10">
                <item.icon size={19} className={isActive ? 'text-accent' : 'text-slate-400 group-hover:text-slate-300'} />
              </div>
              
              {open && (
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="font-semibold text-sm whitespace-nowrap relative z-10"
                >
                  {item.label}
                </motion.span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer */}
      <div className="p-3.5 border-t border-[var(--border-color)] transition-colors duration-300">
        <button
          onClick={() => alert('Logout is handled by auth settings')}
          className="w-full flex items-center gap-3.5 px-3 py-3 rounded-xl hover:bg-rose-500/10 text-slate-400 hover:text-rose-450 border border-transparent hover:border-rose-500/10 transition-all duration-200 group cursor-pointer"
        >
          <LogOut size={19} className="flex-shrink-0" />
          {open && (
            <motion.span
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="font-semibold text-sm whitespace-nowrap"
            >
              Sign Out
            </motion.span>
          )}
        </button>
      </div>
    </motion.div>
  );
}
