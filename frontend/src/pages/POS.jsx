import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  ShoppingCart, 
  Trash2, 
  Minus, 
  Plus, 
  CreditCard, 
  DollarSign, 
  Receipt,
  AlertCircle,
  Sparkles,
  Printer,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';

import PremiumCard from '../components/PremiumCard';
import GlassButton from '../components/GlassButton';
import GlassInput from '../components/GlassInput';

export default function POS() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Search state
  const [searchTerm, setSearchTerm] = useState('');

  // Checkout modal states
  const [showCheckout, setShowCheckout] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [cashAmountPaid, setCashAmountPaid] = useState('');
  
  // Success receipt states
  const [lastOrder, setLastOrder] = useState(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('http://127.0.0.1:8000/api/products');
      if (!response.ok) throw new Error('Could not retrieve product list');
      const data = await response.json();
      setProducts(data);
    } catch (err) {
      console.error(err);
      setError('Connection failure. Check if the POS FastAPI backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (product) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      if (existing.quantity < product.stock_quantity) {
        setCart(cart.map(item => 
          item.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        ));
      } else {
        alert(`Cannot add more. Only ${product.stock_quantity} units available in inventory.`);
      }
    } else if (product.stock_quantity > 0) {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const updateQuantity = (productId, qty) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    if (qty <= 0) {
      setCart(cart.filter(item => item.id !== productId));
    } else {
      setCart(cart.map(item => 
        item.id === productId 
          ? { ...item, quantity: Math.min(qty, product.stock_quantity) } 
          : item
      ));
    }
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.id !== productId));
  };

  const clearCart = () => {
    setCart([]);
  };

  // Math Calculations
  const calculateInvoice = () => {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax_amount = subtotal * 0.10; // 10% tax rate
    const discount_amount = subtotal * (discountPercent / 100);
    const total_amount = subtotal + tax_amount - discount_amount;

    return {
      subtotal,
      tax_amount,
      discount_amount,
      total_amount
    };
  };

  const { subtotal, tax_amount, discount_amount, total_amount } = calculateInvoice();

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Cash Paid validation
    if (paymentMethod === 'cash') {
      const paid = parseFloat(cashAmountPaid);
      if (isNaN(paid) || paid < total_amount) {
        setError(`Insufficient cash payment amount. Customer must pay at least $${total_amount.toFixed(2)}.`);
        return;
      }
    }

    try {
      const payload = {
        items: cart.map(item => ({
          product_id: item.id,
          quantity: item.quantity
        })),
        subtotal_amount: subtotal,
        tax_amount: tax_amount,
        discount_amount: discount_amount,
        total_amount: total_amount,
        payment_method: paymentMethod
      };

      const response = await fetch('http://127.0.0.1:8000/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Could not process and log order transaction');
      }

      const orderResult = await response.json();
      
      // Store checkout result for receipt view
      setLastOrder({
        ...orderResult,
        cash_paid: paymentMethod === 'cash' ? parseFloat(cashAmountPaid) : total_amount,
        change_returned: paymentMethod === 'cash' ? parseFloat(cashAmountPaid) - total_amount : 0
      });
      
      // Clear checkout screen
      setCart([]);
      setShowCheckout(false);
      setDiscountPercent(0);
      setCashAmountPaid('');
      
      // Show printing popup
      setShowReceiptModal(true);
      
      // Refresh inventory levels
      fetchProducts();
    } catch (err) {
      console.error(err);
      setError(err.message || 'An error occurred during checkout.');
    }
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  // Filter Catalog
  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (p.barcode && p.barcode.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6 page-container">
      
      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Products Catalog Screen */}
        <div className="lg:col-span-2 flex-grow space-y-6">
          
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2 tracking-wide font-display uppercase">
                <Sparkles className="text-accent" size={18} /> Checkout Catalog
              </h2>
              <p className="text-slate-500 text-xs mt-1">Select items to populate customer cart.</p>
            </div>
            
            <GlassInput
              icon={Search}
              placeholder="Scan barcode or search name..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full sm:w-80"
            />
          </div>

          {error && !showCheckout && (
            <div className="p-4.5 rounded-xl bg-rose-500/10 border border-rose-500/15 text-rose-400 text-sm flex items-center gap-3">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4.5">
              <div className="premium-spinner" />
              <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Synchronizing cash registers...</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4 max-h-[64vh] overflow-y-auto pr-1">
              {filteredProducts.map(product => {
                const isOutOfStock = product.stock_quantity === 0;
                const isLowStock = product.stock_quantity > 0 && product.stock_quantity <= 5;

                return (
                  <motion.button
                    key={product.id}
                    onClick={() => addToCart(product)}
                    disabled={isOutOfStock}
                    whileHover={!isOutOfStock ? { scale: 1.025, y: -2 } : {}}
                    whileTap={!isOutOfStock ? { scale: 0.975 } : {}}
                    className={`p-4.5 rounded-2xl border text-left flex flex-col justify-between h-40 transition-all duration-300 cursor-pointer relative overflow-hidden select-none ${
                      isOutOfStock
                        ? 'border-white/2 bg-white/2 text-slate-600 opacity-40 cursor-not-allowed'
                        : 'border-white/5 bg-slate-900/40 hover:bg-slate-900/65 hover:border-[var(--accent-color)]/30 hover:shadow-glow-accent shadow-md'
                    }`}
                  >
                    <div>
                      <h4 className={`font-bold text-sm truncate ${isOutOfStock ? 'text-slate-600' : 'text-slate-200'}`}>
                        {product.name}
                      </h4>
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">
                        {product.category_name || 'General Item'}
                      </p>
                    </div>

                    <div className="mt-4 flex items-end justify-between">
                      <p className="text-base font-extrabold text-accent">
                        ${product.price.toFixed(2)}
                      </p>
                      
                      <span
                        className={`text-[9px] px-2.5 py-1.5 rounded-md font-bold uppercase tracking-wider ${
                          isOutOfStock 
                            ? 'bg-rose-500/10 text-rose-400 border border-rose-500/15' 
                            : isLowStock 
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/15' 
                            : 'bg-white/5 text-slate-400 border border-white/5'
                        }`}
                      >
                        {isOutOfStock ? 'Out' : `${product.stock_quantity} left`}
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          )}
        </div>

        {/* Invoice Summary and Cart Side Screen */}
        <div className="w-full lg:w-[380px] flex-shrink-0">
          <PremiumCard hover={false} className="sticky top-24 flex flex-col justify-between max-h-[82vh] border border-white/5 shadow-glow-slate p-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2.5 tracking-wider font-display uppercase">
                  <ShoppingCart className="text-accent" size={16} /> Order Cart
                </h3>
                
                {cart.length > 0 && (
                  <button
                    onClick={clearCart}
                    className="text-[10px] font-bold text-rose-400 hover:text-rose-300 transition-colors uppercase tracking-widest cursor-pointer"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {/* Cart List */}
              <div className="space-y-3.5 max-h-[36vh] overflow-y-auto pr-1">
                {cart.length > 0 ? (
                  cart.map(item => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-3.5 bg-[#030712]/35 border border-white/5 rounded-xl flex items-center justify-between gap-3 shadow-inner"
                    >
                      <div className="min-w-0 flex-grow">
                        <p className="text-slate-200 text-xs font-semibold truncate">{item.name}</p>
                        <p className="text-[10px] font-bold text-accent mt-1">
                          ${item.price.toFixed(2)} / unit
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-1 hover:bg-white/5 text-slate-400 hover:text-slate-200 border border-white/5 hover:border-white/10 rounded-lg transition-colors cursor-pointer"
                        >
                          <Minus size={11} />
                        </button>
                        
                        <span className="w-6 text-center text-xs font-bold text-slate-100 font-mono">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-1 hover:bg-white/5 text-slate-400 hover:text-slate-200 border border-white/5 hover:border-white/10 rounded-lg transition-colors cursor-pointer"
                        >
                          <Plus size={11} />
                        </button>
                        
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="p-1.5 hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 rounded-lg transition-colors cursor-pointer ml-1"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="text-center py-20 text-slate-500 space-y-3">
                    <ShoppingCart size={32} className="mx-auto text-slate-700 opacity-60" />
                    <p className="text-xs font-bold uppercase tracking-wider">Cart is empty</p>
                  </div>
                )}
              </div>
            </div>

            {/* Calculations & Checkout Button */}
            {cart.length > 0 && (
              <div className="mt-6 pt-5 border-t border-white/5 space-y-4">
                <div className="space-y-2.5 text-xs text-slate-400 font-semibold">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="text-slate-300">${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax (10%)</span>
                    <span className="text-slate-300">${tax_amount.toFixed(2)}</span>
                  </div>
                  {discountPercent > 0 && (
                    <div className="flex justify-between text-amber-400">
                      <span>Discount ({discountPercent}%)</span>
                      <span>-${discount_amount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-extrabold text-slate-100 pt-3 border-t border-white/5">
                    <span className="font-display uppercase tracking-wider">Total Invoice</span>
                    <span className="text-accent font-mono">${total_amount.toFixed(2)}</span>
                  </div>
                </div>

                <GlassButton
                  onClick={() => setShowCheckout(true)}
                  className="w-full justify-center py-3.5"
                  variant="primary"
                >
                  Proceed to Payment <ArrowRight size={15} />
                </GlassButton>
              </div>
            )}
          </PremiumCard>
        </div>
      </div>

      {/* Checkout Payment Modal */}
      <AnimatePresence>
        {showCheckout && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md bg-[#090b11] border border-white/5 rounded-3xl p-6.5 shadow-2xl relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-tr from-[var(--accent-color)]/5 via-transparent to-transparent pointer-events-none" />
              
              <div className="relative z-10 space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-200 tracking-wide font-display uppercase">Order Payment Settlement</h3>
                  <p className="text-slate-500 text-xs mt-1">Define discounts and select a payment method.</p>
                </div>

                {error && (
                  <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/15 text-rose-400 text-xs flex items-center gap-2">
                    <AlertCircle size={16} />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleCheckoutSubmit} className="space-y-4">
                  {/* Discount Select */}
                  <div className="space-y-2">
                    <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                      Apply Discount Percent
                    </label>
                    <div className="relative">
                      <select
                        value={discountPercent}
                        onChange={e => setDiscountPercent(parseInt(e.target.value, 10))}
                        className="w-full bg-[#030712]/55 border border-white/5 rounded-xl py-3.5 px-4 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-[var(--accent-color)]/40 focus:border-[var(--accent-color)]/60 cursor-pointer appearance-none shadow-inner"
                      >
                        <option value={0}>No Discount (0%)</option>
                        <option value={5}>Promotion (5%)</option>
                        <option value={10}>VIP Member (10%)</option>
                        <option value={15}>Store Campaign (15%)</option>
                        <option value={20}>Special discount (20%)</option>
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none text-xs">▼</div>
                    </div>
                  </div>

                  {/* Payment Method */}
                  <div className="space-y-2">
                    <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                      Payment Method
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { id: 'cash', label: 'Cash Paid', icon: DollarSign },
                        { id: 'card', label: 'Credit Card', icon: CreditCard },
                        { id: 'check', label: 'Bank Check', icon: Receipt },
                      ].map(method => {
                        const IconComponent = method.icon;
                        const isSelected = paymentMethod === method.id;

                        return (
                          <button
                            key={method.id}
                            type="button"
                            onClick={() => {
                              setPaymentMethod(method.id);
                              setError(null);
                            }}
                            className={`p-3 rounded-2xl border text-center flex flex-col items-center justify-center gap-1.5 transition-all duration-300 cursor-pointer ${
                              isSelected
                                ? 'bg-[var(--accent-color)]/10 border-[var(--accent-color)]/40 text-accent shadow-glow-accent'
                                : 'bg-[#030712]/45 border-white/5 text-slate-400 hover:text-slate-200 hover:border-white/10 hover:bg-[#030712]/75'
                            }`}
                          >
                            <IconComponent size={15} />
                            <span className="text-[9px] font-bold uppercase tracking-widest">{method.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Cash Paid input */}
                  {paymentMethod === 'cash' && (
                    <div className="space-y-2">
                      <label className="block text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                        Cash Received from Customer
                      </label>
                      <GlassInput
                        type="number"
                        step="0.01"
                        min={total_amount}
                        placeholder={`Min $${total_amount.toFixed(2)}`}
                        value={cashAmountPaid}
                        onChange={e => setCashAmountPaid(e.target.value)}
                        required
                        icon={DollarSign}
                      />
                    </div>
                  )}

                  {/* Math Summary */}
                  <div className="p-4.5 bg-[#030712]/60 border border-white/5 rounded-2xl space-y-2.5 text-xs font-semibold shadow-inner">
                    <div className="flex justify-between text-slate-400">
                      <span>Total Invoice</span>
                      <span className="font-mono text-slate-200">${total_amount.toFixed(2)}</span>
                    </div>
                    {paymentMethod === 'cash' && cashAmountPaid && parseFloat(cashAmountPaid) >= total_amount && (
                      <div className="flex justify-between text-accent font-bold pt-2.5 border-t border-white/5">
                        <span>Change Due</span>
                        <span className="font-mono text-accent/80">${(parseFloat(cashAmountPaid) - total_amount).toFixed(2)}</span>
                      </div>
                    )}
                  </div>

                  {/* Modal Actions */}
                  <div className="flex gap-3 pt-3 border-t border-white/5">
                    <GlassButton type="submit" className="flex-grow" variant="primary">
                      Settle Order
                    </GlassButton>
                    <GlassButton
                      variant="secondary"
                      onClick={() => {
                        setShowCheckout(false);
                        setError(null);
                      }}
                      className="px-6"
                    >
                      Back
                    </GlassButton>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Success Printable Receipt Modal */}
      <AnimatePresence>
        {showReceiptModal && lastOrder && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-sm bg-[#090b11] border border-white/5 rounded-3xl p-6.5 shadow-2xl space-y-6 no-print"
            >
              <div className="text-center space-y-2.5">
                <div className="w-12 h-12 bg-[var(--accent-color)]/10 text-accent border border-[var(--accent-color)]/15 rounded-2xl flex items-center justify-center mx-auto shadow-sm shadow-glow-accent">
                  <CheckCircle2 size={24} className="animate-pulse" />
                </div>
                <h3 className="text-base font-bold text-slate-200 tracking-wide font-display uppercase">Transaction Complete</h3>
                <p className="text-xs text-slate-500">Order successfully registered in checkout ledger.</p>
              </div>

              {/* Receipt Viewbox */}
              <div className="p-4.5 bg-white text-slate-900 rounded-2xl font-mono text-[11px] space-y-4 shadow-lg border border-slate-200">
                <div className="text-center border-b border-dashed border-slate-300 pb-3.5 space-y-1">
                  <h4 className="font-extrabold text-[12px] uppercase tracking-wider text-black">APEX POS STORE</h4>
                  <p className="text-[9px] text-slate-500 font-bold">FASTAPI REACT POS SAAS</p>
                  <p className="text-[9px] text-slate-500 font-semibold">Ref: {lastOrder.order_number}</p>
                  <p className="text-[9px] text-slate-500 font-semibold">
                    {new Date(lastOrder.created_at).toLocaleString()}
                  </p>
                </div>

                {/* Items */}
                <div className="border-b border-dashed border-slate-300 pb-3.5 space-y-2.5">
                  {lastOrder.items && lastOrder.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-start">
                      <div className="min-w-0 pr-2">
                        <p className="font-bold truncate text-black">{item.product?.name || 'Store Product'}</p>
                        <p className="text-[9px] text-slate-500 font-semibold">
                          {item.quantity} units x ${item.unit_price.toFixed(2)}
                        </p>
                      </div>
                      <span className="font-bold whitespace-nowrap text-black">
                        ${item.subtotal.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Summary Math */}
                <div className="space-y-1.5 text-right font-medium">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>${lastOrder.subtotal_amount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>VAT Tax (10%)</span>
                    <span>${lastOrder.tax_amount.toFixed(2)}</span>
                  </div>
                  {lastOrder.discount_amount > 0 && (
                    <div className="flex justify-between text-slate-500 font-semibold">
                      <span>Discount</span>
                      <span>-${lastOrder.discount_amount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-xs pt-2 border-t border-slate-300 text-black">
                    <span>Net Invoice</span>
                    <span>${lastOrder.total_amount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-slate-100 text-slate-500 uppercase text-[9px] font-bold">
                    <span>Method</span>
                    <span className="text-slate-800">{lastOrder.payment_method}</span>
                  </div>
                  {lastOrder.payment_method === 'cash' && (
                    <>
                      <div className="flex justify-between">
                        <span>Paid Cash</span>
                        <span>${lastOrder.cash_paid.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-extrabold text-black">
                        <span>Change</span>
                        <span>${lastOrder.change_returned.toFixed(2)}</span>
                      </div>
                    </>
                  )}
                </div>

                <div className="text-center border-t border-dashed border-slate-300 pt-3">
                  <p className="text-[9px] uppercase tracking-widest text-slate-400 font-bold">Thank You For Your Visit</p>
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="flex gap-3">
                <GlassButton onClick={handlePrintReceipt} className="flex-grow" variant="primary">
                  <Printer size={15} /> Print Invoice
                </GlassButton>
                <GlassButton
                  variant="secondary"
                  onClick={() => setShowReceiptModal(false)}
                  className="px-5"
                >
                  Close
                </GlassButton>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Embedded print receipt wrapper (invisible in screen, displays in print media) */}
      <div className="hidden print:block print-container bg-white text-slate-900 p-6 font-mono text-xs">
        {lastOrder && (
          <div className="space-y-4">
            <div className="text-center border-b border-dashed border-slate-300 pb-3 space-y-1">
              <h4 className="font-bold text-lg uppercase tracking-wider">APEX POS STORE</h4>
              <p className="text-slate-500">FastAPI React POS SaaS</p>
              <p className="text-slate-500">Ref: {lastOrder.order_number}</p>
              <p className="text-slate-500">
                {new Date(lastOrder.created_at).toLocaleString()}
              </p>
            </div>

            <div className="border-b border-dashed border-slate-300 pb-3 space-y-2">
              {lastOrder.items && lastOrder.items.map((item, idx) => (
                <div key={idx} className="flex justify-between items-start">
                  <div className="min-w-0 pr-2">
                    <p className="font-bold truncate">{item.product?.name || 'Store Product'}</p>
                    <p className="text-slate-500">
                      {item.quantity} units x ${item.unit_price.toFixed(2)}
                    </p>
                  </div>
                  <span className="font-bold whitespace-nowrap">
                    ${item.subtotal.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-1 text-right">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>${lastOrder.subtotal_amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>VAT Tax (10%)</span>
                <span>${lastOrder.tax_amount.toFixed(2)}</span>
              </div>
              {lastOrder.discount_amount > 0 && (
                <div className="flex justify-between">
                  <span>Discount</span>
                  <span>-${lastOrder.discount_amount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-sm pt-1.5 border-t border-slate-300">
                <span>Net Invoice</span>
                <span>${lastOrder.total_amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-slate-100">
                <span className="uppercase text-slate-500">Method</span>
                <span className="uppercase">{lastOrder.payment_method}</span>
              </div>
              {lastOrder.payment_method === 'cash' && (
                <>
                  <div className="flex justify-between">
                    <span>Paid Cash</span>
                    <span>${lastOrder.cash_paid.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold">
                    <span>Change</span>
                    <span>${lastOrder.change_returned.toFixed(2)}</span>
                  </div>
                </>
              )}
            </div>

            <div className="text-center border-t border-dashed border-slate-300 pt-3">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Thank You For Your Visit</p>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
