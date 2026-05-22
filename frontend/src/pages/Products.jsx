import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  AlertCircle,
  Package,
  Layers,
  Inbox
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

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

export default function Products() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  
  // Notification State
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        fetch('http://127.0.0.1:8000/api/products'),
        fetch('http://127.0.0.1:8000/api/categories')
      ]);

      if (!productsRes.ok || !categoriesRes.ok) {
        throw new Error('Failed to retrieve inventory records');
      }

      const productsData = await productsRes.json();
      const categoriesData = await categoriesRes.json();

      setProducts(productsData);
      setCategories(categoriesData);
    } catch (err) {
      console.error(err);
      setError('Connection failure. Check if the POS FastAPI backend is running on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;
    
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/products/${id}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete product from database');
      }
      
      showToast(`Product "${name}" deleted successfully`, 'success');
      // Refresh list
      setProducts(products.filter(p => p.id !== id));
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Error deleting product', 'danger');
    }
  };

  // Filters logic
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      (p.barcode && p.barcode.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = !selectedCategory || p.category_id?.toString() === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto page-container"
    >
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-6 right-6 z-50 px-4 py-3 rounded-xl border shadow-xl flex items-center gap-3 backdrop-blur-md ${
              toast.type === 'success' 
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                : 'bg-red-500/10 border-red-500/20 text-red-400'
            }`}
          >
            <AlertCircle size={18} />
            <span className="text-sm font-medium">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header section */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-100 mb-1.5">Products Inventory</h2>
          <p className="text-slate-400 text-sm">Add, update, or remove items in the store warehouse catalog.</p>
        </div>
        
        <GlassButton onClick={() => navigate('/products/add')} size="md">
          <Plus size={16} /> Add Product
        </GlassButton>
      </motion.div>

      {error ? (
        <motion.div variants={itemVariants}>
          <PremiumCard hover={false} className="border-red-500/20 text-center py-10 space-y-4">
            <div className="w-12 h-12 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto border border-red-500/15">
              <AlertCircle size={24} />
            </div>
            <p className="text-slate-300 text-sm font-medium">{error}</p>
            <GlassButton variant="secondary" size="sm" onClick={fetchData} className="mx-auto">
              Retry Loading
            </GlassButton>
          </PremiumCard>
        </motion.div>
      ) : loading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <div className="premium-spinner" />
          <p className="text-slate-500 text-sm font-medium">Syncing inventory tables...</p>
        </div>
      ) : (
        <>
          {/* Controls: Search & Category Select */}
          <motion.div variants={itemVariants} className="flex flex-col md:flex-row gap-4">
            <GlassInput
              icon={Search}
              placeholder="Search products by title or barcode ID..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="flex-grow"
            />
            
            <div className="relative min-w-[200px]">
              <Layers className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={18} />
              <select
                value={selectedCategory}
                onChange={e => setSelectedCategory(e.target.value)}
                className="w-full premium-input py-3.5 pl-11 pr-10 text-sm text-slate-100 placeholder-slate-500 cursor-pointer appearance-none"
              >
                <option value="">All Categories</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id.toString()}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {/* Custom dropdown arrow */}
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-[10px]">▼</div>
            </div>
          </motion.div>

          {/* Products Table */}
          <motion.div variants={itemVariants}>
            <PremiumCard hover={false} className="p-0 overflow-hidden border border-white/5 shadow-2xl">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 text-left bg-slate-950/40">
                      <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-widest">Product Name</th>
                      <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-widest">Category</th>
                      <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-widest text-right">Unit Price</th>
                      <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-widest text-right">Available Stock</th>
                      <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-widest">Barcode</th>
                      <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-widest text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.length > 0 ? (
                      filteredProducts.map((product) => {
                        const isLowStock = product.stock_quantity <= 5;
                        const isOutOfStock = product.stock_quantity === 0;

                        return (
                          <tr
                            key={product.id}
                            className="premium-table-row border-b border-white/5 last:border-0"
                          >
                            <td className="py-4 px-6 text-sm font-semibold text-slate-250">
                              {product.name}
                            </td>
                            <td className="py-4 px-6 text-sm text-slate-400">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-[10px] font-bold uppercase bg-white/5 text-slate-300 border border-white/5">
                                {product.category_name || 'General Category'}
                              </span>
                            </td>
                            <td className="py-4 px-6 text-sm font-bold text-accent text-right">
                              ${product.price.toFixed(2)}
                            </td>
                            <td className="py-4 px-6 text-sm text-right">
                              <span
                                className={`inline-flex px-2.5 py-0.5 rounded-lg text-xs font-bold border ${
                                  isOutOfStock
                                    ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                                    : isLowStock
                                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                    : 'bg-accent/10 text-accent border-accent/20'
                                }`}
                              >
                                {product.stock_quantity} units
                              </span>
                            </td>
                            <td className="py-4 px-6 text-xs font-mono text-slate-500">
                              {product.barcode || 'N/A'}
                            </td>
                            <td className="py-4 px-6 text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                <button
                                  onClick={() => navigate(`/products/edit/${product.id}`)}
                                  className="p-2 hover:bg-slate-800 rounded-lg text-blue-400 hover:text-blue-300 border border-transparent hover:border-slate-850 transition-all cursor-pointer"
                                  title="Edit Product"
                                >
                                  <Edit2 size={15} />
                                </button>
                                <button
                                  onClick={() => handleDelete(product.id, product.name)}
                                  className="p-2 hover:bg-red-500/10 rounded-lg text-red-500 hover:text-red-400 border border-transparent hover:border-red-500/15 transition-all cursor-pointer"
                                  title="Delete Product"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={6} className="py-16 text-center text-slate-500">
                          <div className="flex flex-col items-center justify-center gap-3">
                            <Inbox size={32} className="text-slate-600" />
                            <p className="text-sm font-medium">No matching products found</p>
                            <p className="text-xs text-slate-600 max-w-xs">
                              Try searching for something else or add a new product using the button above.
                            </p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </PremiumCard>
          </motion.div>
        </>
      )}
    </motion.div>
  );
}
