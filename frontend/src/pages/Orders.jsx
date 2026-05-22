import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Receipt, 
  Search, 
  Eye, 
  Calendar, 
  CreditCard, 
  DollarSign, 
  X,
  AlertCircle,
  FileSpreadsheet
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

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Search state
  const [searchTerm, setSearchTerm] = useState('');

  // Selected order details state
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('http://127.0.0.1:8000/api/orders');
      if (!response.ok) throw new Error('Could not retrieve transactions history');
      const data = await response.json();
      setOrders(data);
    } catch (err) {
      console.error(err);
      setError('Connection failure. Check if the POS FastAPI backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const fetchOrderDetails = async (orderId) => {
    setDetailsLoading(true);
    setShowDetailsModal(true);
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/orders/${orderId}`);
      if (!response.ok) throw new Error('Could not retrieve order details');
      const data = await response.json();
      setSelectedOrder(data);
    } catch (err) {
      console.error(err);
      alert(err.message || 'Error loading transaction details');
      setShowDetailsModal(false);
    } finally {
      setDetailsLoading(false);
    }
  };

  const getPaymentIcon = (method) => {
    switch (method.toLowerCase()) {
      case 'cash':
        return <DollarSign size={13} className="text-emerald-400" />;
      case 'card':
        return <CreditCard size={13} className="text-blue-400" />;
      default:
        return <Receipt size={13} className="text-slate-400" />;
    }
  };

  // Filters logic
  const filteredOrders = orders.filter(o => 
    o.order_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.payment_method.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="p-6 md:p-8 max-w-7xl mx-auto space-y-6 page-container"
    >
      
      {/* Header section */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-100 mb-1.5 font-display uppercase tracking-wider">Transactions Ledger</h2>
          <p className="text-slate-400 text-sm">Review, audit, or reprint completed sales transactions.</p>
        </div>
        
        <GlassButton variant="secondary" onClick={fetchOrders} size="md">
          Refresh Table
        </GlassButton>
      </motion.div>

      {error ? (
        <motion.div variants={itemVariants}>
          <PremiumCard hover={false} className="border-red-500/20 text-center py-10 space-y-4">
            <div className="w-12 h-12 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mx-auto border border-red-500/15">
              <AlertCircle size={24} />
            </div>
            <p className="text-slate-300 text-sm font-medium">{error}</p>
            <GlassButton variant="secondary" size="sm" onClick={fetchOrders} className="mx-auto">
              Retry Loading
            </GlassButton>
          </PremiumCard>
        </motion.div>
      ) : loading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <div className="premium-spinner" />
          <p className="text-slate-500 text-sm font-medium">Syncing accounting logs...</p>
        </div>
      ) : (
        <>
          {/* Controls: Search */}
          <motion.div variants={itemVariants} className="flex gap-4">
            <GlassInput
              icon={Search}
              placeholder="Search by order reference number or payment method..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="flex-grow"
            />
          </motion.div>

          {/* Orders Table */}
          <motion.div variants={itemVariants}>
            <PremiumCard hover={false} className="p-0 overflow-hidden border border-white/5 shadow-2xl">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 text-left bg-slate-950/40">
                      <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-widest">Order Number</th>
                      <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-widest">Checkout Date</th>
                      <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-widest text-right">Items Purchased</th>
                      <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-widest">Payment Channel</th>
                      <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-widest text-right">Net Revenue</th>
                      <th className="py-4 px-6 text-xs font-bold text-slate-500 uppercase tracking-widest text-center">Invoice</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.length > 0 ? (
                      filteredOrders.map((order, idx) => (
                        <tr
                          key={order.id}
                          className="premium-table-row border-b border-white/5 last:border-0"
                        >
                          <td className="py-4 px-6 text-sm font-mono font-semibold text-accent">
                            {order.order_number}
                          </td>
                          <td className="py-4 px-6 text-sm text-slate-400">
                            {new Date(order.created_at).toLocaleString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </td>
                          <td className="py-4 px-6 text-sm text-slate-300 text-right font-medium">
                            {order.item_count} items
                          </td>
                          <td className="py-4 px-6 text-sm text-slate-400 font-semibold">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-white/5 text-slate-300 border border-white/5 uppercase text-[10px] tracking-wide">
                              {getPaymentIcon(order.payment_method)}
                              {order.payment_method}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-sm font-bold text-slate-100 text-right">
                            ${order.total_amount.toFixed(2)}
                          </td>
                          <td className="py-4 px-6 text-center">
                            <button
                              onClick={() => fetchOrderDetails(order.id)}
                              className="p-2 hover:bg-slate-800 rounded-lg text-accent hover:text-accent/80 border border-transparent hover:border-slate-850 transition-all cursor-pointer inline-flex items-center gap-1"
                            >
                              <Eye size={15} />
                              <span className="text-xs font-semibold">Inspect</span>
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="py-16 text-center text-slate-500">
                          <div className="flex flex-col items-center justify-center gap-3">
                            <FileSpreadsheet size={32} className="text-slate-600" />
                            <p className="text-sm font-medium">No sales transactions logged</p>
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

      {/* Invoice Details Overlay Modal */}
      <AnimatePresence>
        {showDetailsModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md bg-slate-950/90 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-2xl space-y-6 relative overflow-hidden"
            >
              <button
                onClick={() => {
                  setShowDetailsModal(false);
                  setSelectedOrder(null);
                }}
                className="absolute top-5 right-5 p-1 text-slate-400 hover:text-white hover:bg-slate-900/60 rounded-lg cursor-pointer transition-colors border border-transparent hover:border-white/5"
              >
                <X size={18} />
              </button>

              <div>
                <h3 className="text-base font-bold text-slate-200">Invoice Audit</h3>
                <p className="text-slate-500 text-xs mt-0.5">Detailed breakdown of customer purchase.</p>
              </div>

              {detailsLoading || !selectedOrder ? (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                  <div className="premium-spinner !w-8 !h-8" />
                  <p className="text-slate-500 text-xs">Querying transaction rows...</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Ledger Details Header */}
                  <div className="p-4 bg-white/5 border border-white/5 rounded-2xl space-y-2 text-xs text-slate-400 font-mono">
                    <div className="flex justify-between">
                      <span>Order Number:</span>
                      <span className="text-accent font-semibold">{selectedOrder.order_number}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Date/Time:</span>
                      <span className="text-slate-300">
                        {new Date(selectedOrder.created_at).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Payment Channel:</span>
                      <span className="text-slate-300 uppercase font-bold">{selectedOrder.payment_method}</span>
                    </div>
                  </div>

                  {/* Items List */}
                  <div className="space-y-2.5 max-h-[25vh] overflow-y-auto pr-1">
                    <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider border-b border-white/5 pb-1.5">
                      Basket Items
                    </p>
                    {selectedOrder.items && selectedOrder.items.map((item) => (
                      <div key={item.id} className="flex justify-between items-center text-xs pb-2 border-b border-white/5 last:border-b-0 last:pb-0">
                        <div className="min-w-0 pr-2">
                          <p className="font-semibold text-slate-200 truncate">{item.product?.name || 'Deleted Product'}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">
                            {item.quantity} units x ${item.unit_price.toFixed(2)}
                          </p>
                        </div>
                        <span className="font-mono font-bold text-slate-300">
                          ${item.subtotal.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Accounting Breakdown */}
                  <div className="pt-4 border-t border-white/5 space-y-2 text-xs text-slate-400">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="font-semibold text-slate-300">${selectedOrder.subtotal_amount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>VAT Tax (10%)</span>
                      <span className="font-semibold text-slate-300">${selectedOrder.tax_amount.toFixed(2)}</span>
                    </div>
                    {selectedOrder.discount_amount > 0 && (
                      <div className="flex justify-between text-amber-400">
                        <span>Discount Deducted</span>
                        <span className="font-semibold">-${selectedOrder.discount_amount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-base font-bold text-slate-100 pt-3 border-t border-white/5">
                      <span>Net Revenue</span>
                      <span className="text-accent">${selectedOrder.total_amount.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="flex pt-3 justify-end">
                    <GlassButton
                      onClick={() => {
                        setShowDetailsModal(false);
                        setSelectedOrder(null);
                      }}
                      className="px-6"
                    >
                      Close Summary
                    </GlassButton>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </motion.div>
  );
}
