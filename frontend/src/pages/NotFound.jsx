import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertCircle, Home, ArrowLeft } from 'lucide-react';
import PremiumCard from '../components/PremiumCard';
import GlassButton from '../components/GlassButton';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <PremiumCard className="text-center py-12 px-8 border border-slate-800/80 shadow-2xl relative overflow-hidden">
          {/* Subtle background element */}
          <div className="absolute -top-24 -left-24 w-48 h-48 bg-red-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-red-500/5">
            <AlertCircle size={32} />
          </div>

          <h1 className="text-5xl font-extrabold text-white mb-2 tracking-tight">404</h1>
          <h2 className="text-xl font-bold text-slate-200 mb-4">Page Not Found</h2>
          
          <p className="text-slate-400 text-sm mb-8 leading-relaxed">
            The page you are looking for doesn't exist, has been removed, or has had its name changed. Let's get you back on track.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
            <GlassButton
              variant="secondary"
              onClick={() => navigate(-1)}
              className="w-full sm:w-auto"
            >
              <ArrowLeft size={16} />
              Go Back
            </GlassButton>
            
            <GlassButton
              variant="primary"
              onClick={() => navigate('/')}
              className="w-full sm:w-auto"
            >
              <Home size={16} />
              Go Dashboard
            </GlassButton>
          </div>
        </PremiumCard>
      </motion.div>
    </div>
  );
}
