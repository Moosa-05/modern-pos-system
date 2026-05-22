import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Layers, 
  Plus, 
  Trash2, 
  AlertCircle, 
  Info,
  CheckCircle2,
  Palette
} from 'lucide-react';

import PremiumCard from '../components/PremiumCard';
import GlassButton from '../components/GlassButton';
import GlassInput from '../components/GlassInput';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  show: { 
    opacity: 1, 
    y: 0,
    transition: { type: 'spring', stiffness: 300, damping: 22 }
  }
};

export default function Settings({ theme, setTheme }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Category Form State
  const [categoryName, setCategoryName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Notification states
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('http://127.0.0.1:8000/api/categories');
      if (!response.ok) throw new Error('Could not retrieve product categories');
      const data = await response.json();
      setCategories(data);
    } catch (err) {
      console.error(err);
      setError('Connection failure. Check if the POS FastAPI backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!categoryName.trim()) return;

    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch('http://127.0.0.1:8000/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: categoryName.trim() })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Could not register category');
      }

      const newCategory = await response.json();
      setCategories([...categories, newCategory]);
      setCategoryName('');
      showToast(`Category "${newCategory.name}" registered successfully`, 'success');
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Error creating category', 'danger');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCategory = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete category "${name}"? This action will remove all related products.`)) {
      return;
    }

    try {
      const response = await fetch(`http://127.0.0.1:8000/api/categories/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Failed to delete category');
      }

      setCategories(categories.filter(c => c.id !== id));
      showToast(`Category "${name}" deleted successfully`, 'success');
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Error deleting category', 'danger');
    }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="p-6 md:p-8 max-w-4xl mx-auto space-y-6 page-container"
    >
      
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
            className={`fixed top-6 right-6 z-50 px-4 py-3 rounded-xl border shadow-xl flex items-center gap-3 backdrop-blur-md ${
              toast.type === 'success' 
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                : 'bg-rose-500/10 border-rose-500/20 text-rose-450'
            }`}
          >
            {toast.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            <span className="text-sm font-medium">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header section */}
      <motion.div variants={itemVariants}>
        <h2 className="text-2xl font-bold text-slate-100 mb-1.5 font-display uppercase tracking-wider">System Administration</h2>
        <p className="text-slate-400 text-sm">Manage configuration parameters, product categories, and catalogs.</p>
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Categories Manager Column */}
        <div className="md:col-span-2 space-y-5">
          <PremiumCard hover={false} className="space-y-4 border border-white/5 shadow-2xl">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2 font-display">
              <Layers size={16} className="text-emerald-400" /> Active Categories
            </h3>
            
            {error ? (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm flex items-center gap-2">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            ) : loading ? (
              <div className="flex items-center justify-center py-10 gap-3">
                <div className="premium-spinner !w-6 !h-6 !border-2" />
                <span className="text-xs text-slate-500">Retrieving categories...</span>
              </div>
            ) : (
              <div className="divide-y divide-white/5 overflow-y-auto max-h-[46vh] pr-1">
                {categories.length > 0 ? (
                  <AnimatePresence initial={false}>
                    {categories.map((cat) => (
                      <motion.div
                        key={cat.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="py-3 flex items-center justify-between group"
                      >
                        <div className="min-w-0 pr-2">
                          <p className="text-sm font-semibold text-slate-200 group-hover:text-emerald-400 transition-colors duration-200">{cat.name}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">
                            Registered: {new Date(cat.created_at).toLocaleDateString()}
                          </p>
                        </div>

                        <button
                          onClick={() => handleDeleteCategory(cat.id, cat.name)}
                          className="p-1.5 hover:bg-rose-500/10 text-slate-500 hover:text-rose-450 rounded-lg transition-all border border-transparent hover:border-rose-500/10 cursor-pointer"
                          title="Delete Category"
                        >
                          <Trash2 size={14} />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                ) : (
                  <p className="text-slate-500 text-xs text-center py-12">
                    No product categories registered yet.
                  </p>
                )}
              </div>
            )}
          </PremiumCard>
        </div>

        {/* Categories Insertion Form Column */}
        <div className="space-y-5">
          <PremiumCard hover={false} className="space-y-4 border border-white/5">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2 font-display">
              <Plus size={16} className="text-emerald-400" /> Add Category
            </h3>
            
            <form onSubmit={handleAddCategory} className="space-y-4">
              <div className="space-y-2">
                <label className="block text-slate-400 text-xs font-semibold uppercase tracking-wider">Category Name</label>
                <GlassInput
                  placeholder="e.g. Beverages, Apparel"
                  value={categoryName}
                  onChange={e => setCategoryName(e.target.value)}
                  required
                  disabled={submitting}
                />
              </div>

              <GlassButton
                type="submit"
                disabled={submitting}
                className="w-full justify-center"
              >
                {submitting ? 'Saving...' : 'Register Category'}
              </GlassButton>
            </form>
          </PremiumCard>

          {/* Visual Theme Customizer Card */}
          {theme && setTheme && (
            <PremiumCard hover={false} className="space-y-4 border border-white/5 shadow-2xl">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2 font-display">
                <Palette size={16} className="text-accent" /> System Theme
              </h3>
              
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'theme-graphite', name: 'Graphite', color: '#10b981', bg: '#030712' },
                  { id: 'theme-slate', name: 'Slate', color: '#3b82f6', bg: '#070a13' },
                  { id: 'theme-warm-gray', name: 'Notion', color: '#f59e0b', bg: '#09090b' },
                  { id: 'theme-nebula', name: 'Nebula', color: '#a855f7', bg: '#070312' }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setTheme(item.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all duration-200 cursor-pointer relative overflow-hidden flex flex-col justify-between h-16 ${
                      theme === item.id
                        ? 'border-white/20 bg-white/5'
                        : 'border-white/5 hover:border-white/10 bg-[#030712]/30 hover:bg-white/3'
                    }`}
                    style={{ backgroundColor: `${item.bg}aa` }}
                  >
                    <span className="text-[10px] font-bold text-slate-300">{item.name}</span>
                    <div className="flex items-center justify-between w-full mt-1">
                      <div
                        className="w-3 h-3 rounded-full border border-white/10"
                        style={{ backgroundColor: item.color }}
                      />
                      {theme === item.id && (
                        <div className="w-1.5 h-1.5 bg-accent-solid rounded-full animate-pulse" />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </PremiumCard>
          )}

          {/* System parameters summary card */}
          <PremiumCard hover={false} className="border border-white/5 space-y-3.5 shadow-2xl">
            <h3 className="text-xs font-bold text-slate-355 uppercase tracking-wider flex items-center gap-1.5 font-display">
              <Info size={14} className="text-emerald-400" /> Database Audit
            </h3>
            <div className="space-y-2 text-xs text-slate-400 font-mono">
              <div className="flex justify-between">
                <span>SQL Engine:</span>
                <span className="text-slate-300">SQLite 3</span>
              </div>
              <div className="flex justify-between">
                <span>CORS Policy:</span>
                <span className="text-emerald-400">Open (*)</span>
              </div>
              <div className="flex justify-between">
                <span>Connection:</span>
                <span className="text-emerald-400">Ok</span>
              </div>
            </div>
          </PremiumCard>
        </div>

      </motion.div>
    </motion.div>
  );
}
