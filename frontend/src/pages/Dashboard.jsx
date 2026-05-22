import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  ShoppingCart, 
  Package, 
  DollarSign, 
  ArrowRight,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { useNavigate } from 'react-router-dom';

import PremiumCard from '../components/PremiumCard';
import StatCard from '../components/StatCard';
import GlassButton from '../components/GlassButton';

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('http://127.0.0.1:8000/api/dashboard/stats');
      if (!response.ok) throw new Error('Could not fetch dashboard statistics');
      const data = await response.json();
      setStats(data);
      
      const defaultTrend = [
        { name: 'Mon', sales: 2400, orders: 12 },
        { name: 'Tue', sales: 3200, orders: 19 },
        { name: 'Wed', sales: 1800, orders: 11 },
        { name: 'Thu', sales: 4500, orders: 25 },
        { name: 'Fri', sales: 3900, orders: 22 },
        { name: 'Sat', sales: 5500, orders: 32 },
        { name: 'Sun', sales: 4800, orders: 28 },
      ];
      
      if (data.recent_sales && data.recent_sales.length > 0) {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const grouped = {};
        
        for (let i = 6; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          const dayName = days[d.getDay()];
          grouped[dayName] = { name: dayName, sales: 0, orders: 0 };
        }
        
        data.recent_sales.forEach(sale => {
          const saleDate = new Date(sale.created_at);
          const dayName = days[saleDate.getDay()];
          if (grouped[dayName]) {
            grouped[dayName].sales += sale.total_amount;
            grouped[dayName].orders += 1;
          }
        });
        
        const generatedData = Object.values(grouped);
        const hasActivity = generatedData.some(d => d.sales > 0);
        setChartData(hasActivity ? generatedData : defaultTrend);
      } else {
        setChartData(defaultTrend);
      }

    } catch (err) {
      console.error(err);
      setError('Connection failure. Check if the POS FastAPI backend is running on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.06 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { 
      opacity: 1, 
      y: 0,
      transition: { type: 'spring', stiffness: 300, damping: 20 }
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4.5">
        <div className="premium-spinner" />
        <p className="text-slate-400 text-xs font-semibold tracking-wider uppercase">Syncing system statistics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 md:p-8">
        <PremiumCard hover={false} className="border-rose-500/20 max-w-2xl mx-auto text-center py-12 space-y-6">
          <div className="w-16 h-16 bg-rose-500/10 text-rose-400 rounded-2xl flex items-center justify-center mx-auto border border-rose-500/15 shadow-glow-rose">
            <AlertCircle size={28} />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-slate-100 font-display uppercase tracking-wider">API Connection Issue</h3>
            <p className="text-slate-400 text-sm max-w-md mx-auto">{error}</p>
          </div>
          <div className="flex justify-center">
            <GlassButton variant="primary" onClick={fetchStats} className="px-6">
              <RefreshCw size={14} className="mr-1.5" /> Retry Connection
            </GlassButton>
          </div>
        </PremiumCard>
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto page-container"
    >
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-100 tracking-wide font-display uppercase">Overview Dashboard</h2>
          <p className="text-slate-400 text-sm mt-1">Review real-time sales performance and system metrics.</p>
        </div>
        <div className="flex gap-2">
          <GlassButton onClick={() => navigate('/pos')} size="md" variant="primary">
            <ShoppingCart size={16} /> Open Cashier (POS)
          </GlassButton>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5.5">
        <StatCard
          title="Gross Sales"
          value={`$${stats?.total_sales?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'}`}
          icon={DollarSign}
          trend={14.8}
          color="accent"
        />
        <StatCard
          title="Orders Processed"
          value={stats?.total_orders || 0}
          icon={ShoppingCart}
          trend={8.2}
          color="teal"
        />
        <StatCard
          title="Active Inventory"
          value={stats?.total_products || 0}
          icon={Package}
          color="amber"
        />
        <StatCard
          title="Average Basket Size"
          value={`$${stats?.average_order_value?.toFixed(2) || '0.00'}`}
          icon={TrendingUp}
          trend={-2.4}
          color="indigo"
        />
      </div>

      {/* Main Charts & Top Products section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Trend Line Chart */}
        <div className="lg:col-span-2">
          <PremiumCard hover={false} className="h-full flex flex-col border border-white/5">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-bold text-slate-200 tracking-widest font-display uppercase">Daily Revenue Performance</h3>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider bg-white/5 border border-white/5 px-3.5 py-1.5 rounded-lg">Last 7 Days</span>
            </div>
            
            <div className="flex-1 w-full min-h-[300px] mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--accent-color)" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="var(--accent-color)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(9, 9, 11, 0.85)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: '12px',
                      color: '#f8fafc',
                      fontSize: '12px',
                      backdropFilter: 'blur(12px)'
                    }}
                    formatter={(value) => [`$${Number(value).toFixed(2)}`, 'Sales']}
                  />
                  <Area
                    type="monotone"
                    dataKey="sales"
                    stroke="var(--accent-color)"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorSales)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </PremiumCard>
        </div>

        {/* Top Selling Products */}
        <div>
          <PremiumCard hover={false} className="h-full border border-white/5">
            <h3 className="text-sm font-bold text-slate-200 mb-6 tracking-widest font-display uppercase">Top Selling Items</h3>
            <div className="space-y-4">
              {stats?.top_products && stats.top_products.length > 0 ? (
                stats.top_products.map((product, idx) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="flex justify-between items-center pb-3.5 border-b border-white/5 last:border-b-0 last:pb-0"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="text-slate-200 text-sm font-semibold truncate">{product.name}</p>
                      <p className="text-slate-500 text-xs mt-1 font-medium">${product.total_revenue.toFixed(2)} gross sales</p>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[var(--accent-color)]/10 text-accent border border-[var(--accent-color)]/15 shadow-[0_2px_8px_var(--accent-shadow)]">
                      {product.quantity_sold} sold
                    </span>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-20 text-slate-500 text-sm">
                  No sales recorded yet.
                </div>
              )}
            </div>
          </PremiumCard>
        </div>
      </div>

      {/* Recent Orders Log */}
      <PremiumCard hover={false} className="border border-white/5">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-sm font-bold text-slate-200 tracking-widest font-display uppercase">Recent Transactions</h3>
          <GlassButton variant="ghost" size="sm" onClick={() => navigate('/orders')}>
            View All Orders <ArrowRight size={14} className="ml-1" />
          </GlassButton>
        </div>

        <div className="overflow-x-auto -mx-6">
          <div className="inline-block min-w-full align-middle px-6">
            <table className="min-w-full border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-left">
                  <th className="py-3.5 text-xs font-bold text-slate-500 uppercase tracking-widest">Order Reference</th>
                  <th className="py-3.5 text-xs font-bold text-slate-500 uppercase tracking-widest">Checkout Date</th>
                  <th className="py-3.5 text-xs font-bold text-slate-500 uppercase tracking-widest text-right">Invoice Amount</th>
                  <th className="py-3.5 text-xs font-bold text-slate-500 uppercase tracking-widest text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {stats?.recent_sales && stats.recent_sales.length > 0 ? (
                  stats.recent_sales.slice(0, 5).map((sale, idx) => (
                    <motion.tr
                      key={sale.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: idx * 0.04 }}
                      className="premium-table-row"
                    >
                      <td className="py-4 text-sm font-semibold text-accent font-mono tracking-wider">
                        {sale.order_number}
                      </td>
                      <td className="py-4 text-sm text-slate-400 font-medium">
                        {new Date(sale.created_at).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      <td className="py-4 text-sm font-extrabold text-slate-100 text-right">
                        ${sale.total_amount.toFixed(2)}
                      </td>
                      <td className="py-4 text-center">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase bg-[var(--accent-color)]/10 text-accent border border-[var(--accent-color)]/15 shadow-[0_2px_8px_var(--accent-shadow)]">
                          Settled
                        </span>
                      </td>
                    </motion.tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-500 text-sm">
                      No order logs available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </PremiumCard>
    </motion.div>
  );
}
