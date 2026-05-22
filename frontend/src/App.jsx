import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import AddProduct from './pages/AddProduct';
import EditProduct from './pages/EditProduct';
import POS from './pages/POS';
import Orders from './pages/Orders';
import Analytics from './pages/Analytics';
import Settings from './pages/Settings';
import NotFound from './pages/NotFound';
import './App.css';

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('pos-theme') || 'theme-graphite';
  });

  useEffect(() => {
    // Sync the class on root html element
    document.documentElement.className = theme;
    localStorage.setItem('pos-theme', theme);
  }, [theme]);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-slate-100 flex font-sans overflow-x-hidden relative transition-colors duration-300">
      {/* 3D Atmospheric Background Layer */}
      <div className="mesh-gradient-bg">
        {/* Dynamic Theme Orbs */}
        <div className="absolute top-[10%] left-[20%] w-[500px] h-[500px] rounded-full bg-[var(--orb-1)] blur-[120px] animate-float-1 transition-colors duration-1000" />
        <div className="absolute bottom-[20%] right-[10%] w-[600px] h-[600px] rounded-full bg-[var(--orb-2)] blur-[140px] animate-float-2 transition-colors duration-1000" />
        <div className="absolute top-[40%] right-[30%] w-[450px] h-[450px] rounded-full bg-[var(--orb-3)] blur-[110px] animate-float-3 transition-colors duration-1000" />
        
        {/* Subtle dot grid overlay */}
        <div className="absolute inset-0 dot-grid opacity-75" />
      </div>

      {/* Sidebar navigation */}
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} theme={theme} />
      
      {/* Main Content Area */}
      <div className={`flex-1 min-h-screen flex flex-col transition-all duration-300 relative z-10 ${sidebarOpen ? 'pl-[260px]' : 'pl-[76px]'}`}>
        <Header open={sidebarOpen} setOpen={setSidebarOpen} theme={theme} setTheme={setTheme} />
        
        <main className="flex-1 bg-gradient-to-b from-transparent via-[var(--bg-primary)]/40 to-transparent overflow-y-auto relative z-10">
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/products" element={<Products />} />
              <Route path="/products/add" element={<AddProduct />} />
              <Route path="/products/edit/:id" element={<EditProduct />} />
              <Route path="/pos" element={<POS />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/settings" element={<Settings theme={theme} setTheme={setTheme} />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
