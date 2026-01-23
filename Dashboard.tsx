
import React, { useMemo } from 'react';
import { Sale, Product, SaleStatus } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, AreaChart, Area } from 'recharts';

interface DashboardProps {
  sales: Sale[];
  products: Product[];
}

const Dashboard: React.FC<DashboardProps> = ({ sales, products }) => {
  const stats = useMemo(() => {
    const today = new Date().setHours(0, 0, 0, 0);
    const validSales = sales.filter(s => s.status === SaleStatus.COMPLETED);
    
    const todaySales = validSales.filter(s => s.timestamp >= today);
    const revenue = validSales.reduce((acc, s) => acc + s.totalAmount, 0);
    
    // Profit Calculation: (Selling - Purchase) * Qty
    const totalProfit = validSales.reduce((acc, sale) => {
      const saleProfit = sale.items.reduce((itemAcc, item) => {
        const product = products.find(p => p.id === item.productId);
        const profitPerUnit = (product?.sellingPrice || 0) - (product?.purchasePrice || 0);
        return itemAcc + (profitPerUnit * item.quantity);
      }, 0);
      return acc + saleProfit;
    }, 0);

    const lowStockItems = products.filter(p => p.stock <= p.lowStockThreshold);

    return {
      totalRevenue: revenue,
      totalProfit,
      todayRevenue: todaySales.reduce((acc, s) => acc + s.totalAmount, 0),
      lowStockCount: lowStockItems.length,
    };
  }, [sales, products]);

  // Aggregate sales by day for the chart
  const chartData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toLocaleDateString('en-US', { weekday: 'short' });
    });

    const dataMap: Record<string, number> = {};
    sales.filter(s => s.status === SaleStatus.COMPLETED).forEach(s => {
      const day = new Date(s.timestamp).toLocaleDateString('en-US', { weekday: 'short' });
      dataMap[day] = (dataMap[day] || 0) + s.totalAmount;
    });

    return last7Days.map(day => ({ name: day, amount: dataMap[day] || 0 }));
  }, [sales]);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Metric Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {[
          { label: "Today's Revenue", value: `${stats.todayRevenue.toFixed(0)} DH`, icon: '💰', color: 'bg-gold-500' },
          { label: "Total Profit", value: `${stats.totalProfit.toFixed(0)} DH`, icon: '📈', color: 'bg-green-500' },
          { label: "Active Inventory", value: products.length, icon: '📦', color: 'bg-blue-500' },
          { label: "Low Stock Alert", value: stats.lowStockCount, icon: '⚠️', color: stats.lowStockCount > 0 ? 'bg-red-500' : 'bg-gray-400' },
        ].map((m, idx) => (
          <div key={idx} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className={`w-12 h-12 rounded-2xl ${m.color} flex items-center justify-center text-xl text-white mb-4`}>
              {m.icon}
            </div>
            <p className="text-sm font-medium text-gray-400">{m.label}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{m.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Sales Chart */}
        <div className="xl:col-span-2 bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="text-lg font-bold text-gray-900">Revenue Performance</h3>
              <p className="text-xs text-gray-400">Weekly sales activity overview (DH)</p>
            </div>
            <div className="px-3 py-1 bg-gold-50 text-gold-600 rounded-lg text-xs font-bold uppercase tracking-wider">
              Last 7 Days
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#d4af37" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#d4af37" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#9ca3af'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#9ca3af'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  cursor={{ stroke: '#d4af37', strokeWidth: 2 }}
                />
                <Area type="monotone" dataKey="amount" stroke="#d4af37" strokeWidth={3} fillOpacity={1} fill="url(#colorAmt)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Low Stock Sidebar */}
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Stock Status</h3>
          <div className="space-y-4 flex-1 overflow-y-auto pr-2">
            {products.slice(0, 10).map(p => {
              const stockPercentage = Math.min(100, (p.stock / (p.lowStockThreshold * 3)) * 100);
              const isLow = p.stock <= p.lowStockThreshold;
              return (
                <div key={p.id} className="group">
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-gray-600 font-medium group-hover:text-gold-600 transition-colors">{p.name}</span>
                    <span className={`font-bold ${isLow ? 'text-red-500' : 'text-gray-900'}`}>{p.stock} units</span>
                  </div>
                  <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-1000 ${isLow ? 'bg-red-400' : 'bg-gold-500'}`} 
                      style={{ width: `${stockPercentage}%` }} 
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <button className="mt-6 w-full py-3 text-sm font-semibold text-gold-600 bg-gold-50 rounded-xl hover:bg-gold-100 transition-colors">
            Manage Inventory
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
