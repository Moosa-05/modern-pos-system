import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  Save, 
  Tag, 
  DollarSign, 
  Layers, 
  Barcode, 
  Package, 
  AlertCircle 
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

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    stock_quantity: '',
    category_id: '',
    barcode: ''
  });

  useEffect(() => {
    fetchInitialData();
  }, [id]);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [categoriesRes, productRes] = await Promise.all([
        fetch('http://127.0.0.1:8000/api/categories'),
        fetch(`http://127.0.0.1:8000/api/products/${id}`)
      ]);

      if (!categoriesRes.ok || !productRes.ok) {
        throw new Error('Failed to retrieve editing parameters');
      }

      const categoriesData = await categoriesRes.json();
      const productData = await productRes.json();

      setCategories(categoriesData);
      setFormData({
        name: productData.name || '',
        price: productData.price?.toString() || '',
        stock_quantity: productData.stock_quantity?.toString() || '0',
        category_id: productData.category_id?.toString() || '',
        barcode: productData.barcode || ''
      });
    } catch (err) {
      console.error(err);
      setError('Connection failure. Check if the backend POS system is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    // Validate category selection
    if (!formData.category_id) {
      setError('Please select a product category.');
      setSubmitting(false);
      return;
    }

    try {
      const payload = {
        name: formData.name.trim(),
        price: parseFloat(formData.price),
        stock_quantity: parseInt(formData.stock_quantity, 10),
        category_id: parseInt(formData.category_id, 10),
        barcode: formData.barcode.trim() || null
      };

      const response = await fetch(`http://127.0.0.1:8000/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Could not update database record');
      }

      navigate('/products');
    } catch (err) {
      console.error(err);
      setError(err.message || 'An error occurred while saving changes.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="p-6 md:p-8 max-w-3xl mx-auto space-y-6 page-container"
    >
      {/* Navigation Header */}
      <motion.div variants={itemVariants} className="flex items-center gap-3">
        <GlassButton variant="secondary" size="sm" onClick={() => navigate('/products')}>
          <ArrowLeft size={16} /> Back to List
        </GlassButton>
      </motion.div>

      <motion.div variants={itemVariants} className="space-y-1">
        <h2 className="text-2xl font-bold text-slate-100">Edit Product</h2>
        <p className="text-slate-400 text-sm">Update item details, adjust inventory levels, or modify pricing rules.</p>
      </motion.div>

      {error && (
        <motion.div
          variants={itemVariants}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-3"
        >
          <AlertCircle size={18} className="flex-shrink-0" />
          <span>{error}</span>
        </motion.div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <div className="premium-spinner" />
          <p className="text-slate-500 text-sm font-medium">Loading product records...</p>
        </div>
      ) : (
        <motion.form variants={itemVariants} onSubmit={handleSubmit}>
          <PremiumCard hover={false} className="space-y-6 border border-white/5 shadow-2xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Product Name */}
              <div className="space-y-2 md:col-span-2">
                <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-widest">Product Name</label>
                <GlassInput
                  icon={Tag}
                  name="name"
                  placeholder="Enter product title..."
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              {/* Unit Price */}
              <div className="space-y-2">
                <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-widest">Unit Price ($)</label>
                <GlassInput
                  icon={DollarSign}
                  name="price"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  value={formData.price}
                  onChange={handleInputChange}
                  required
                />
              </div>

              {/* Stock Quantity */}
              <div className="space-y-2">
                <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-widest">In-Stock Quantity</label>
                <GlassInput
                  icon={Package}
                  name="stock_quantity"
                  type="number"
                  min="0"
                  placeholder="0"
                  value={formData.stock_quantity}
                  onChange={handleInputChange}
                  required
                />
              </div>

              {/* Category Select */}
              <div className="space-y-2">
                <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-widest">Product Category</label>
                <div className="relative">
                  <Layers className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
                  <select
                    name="category_id"
                    value={formData.category_id}
                    onChange={handleInputChange}
                    required
                    className="w-full premium-input py-3.5 pl-12 pr-10 text-sm text-slate-100 placeholder-slate-500 cursor-pointer appearance-none"
                  >
                    <option value="">Choose a category...</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id.toString()}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-[10px]">▼</div>
                </div>
              </div>

              {/* Barcode */}
              <div className="space-y-2">
                <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-widest">Barcode Identification (Optional)</label>
                <GlassInput
                  icon={Barcode}
                  name="barcode"
                  placeholder="Universal barcode string..."
                  value={formData.barcode}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex gap-3 pt-4 border-t border-white/5">
              <GlassButton
                type="submit"
                disabled={submitting}
                className="flex-grow"
              >
                <Save size={16} /> {submitting ? 'Saving changes...' : 'Save Product Record'}
              </GlassButton>
              <GlassButton
                variant="secondary"
                onClick={() => navigate('/products')}
                disabled={submitting}
                className="px-6"
              >
                Cancel
              </GlassButton>
            </div>
          </PremiumCard>
        </motion.form>
      )}
    </motion.div>
  );
}
