
import React, { useState, useMemo } from 'react';
import { Sale, SaleStatus, Product, Language } from '../types';
import { TRANSLATIONS } from '../constants';

interface ReportsProps {
  sales: Sale[];
  products: Product[];
  onCancelSale: (id: string, reason: string) => void;
  lang: Language;
}

const Reports: React.FC<ReportsProps> = ({ sales, products, onCancelSale, lang }) => {
  const t = TRANSLATIONS[lang];
  const isArabic = lang === 'AR';
  const [filter, setFilter] = useState<'Daily' | 'Weekly' | 'Monthly'>('Daily');
  const [showCancelModal, setShowCancelModal] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  const filteredSales = useMemo(() => {
    let startTimestamp = 0;
    if (filter === 'Daily') {
      startTimestamp = new Date().setHours(0, 0, 0, 0);
    } else if (filter === 'Weekly') {
      const d = new Date();
      d.setDate(d.getDate() - 7);
      startTimestamp = d.getTime();
    } else if (filter === 'Monthly') {
      const d = new Date();
      d.setMonth(d.getMonth() - 1);
      startTimestamp = d.getTime();
    }
    return sales.filter(s => s.timestamp >= startTimestamp).sort((a, b) => b.timestamp - a.timestamp);
  }, [sales, filter]);

  const stats = useMemo(() => {
    const valid = filteredSales.filter(s => s.status === SaleStatus.COMPLETED);
    const revenue = valid.reduce((acc, s) => acc + s.totalAmount, 0);
    const cost = valid.reduce((acc, sale) => {
      return acc + sale.items.reduce((itemAcc, item) => {
        const prod = products.find(p => p.id === item.productId);
        // Cost is 0 for rentals as per new requirement
        return itemAcc + ((prod?.purchasePrice || 0) * item.quantity);
      }, 0);
    }, 0);
    return { revenue, cost, profit: revenue - cost, count: valid.length };
  }, [filteredSales, products]);

  const handleCancelSubmit = () => {
    if (showCancelModal && cancelReason.trim()) {
      onCancelSale(showCancelModal, cancelReason);
      setShowCancelModal(null);
      setCancelReason('');
    }
  };

  const handleFocus = (e: React.FocusEvent<HTMLTextAreaElement>) => {
    e.target.select();
  };

  return (
    <div className={`space-y-8 ${isArabic ? 'text-right' : 'text-left'}`}>
      <div className={`flex flex-col md:flex-row md:items-center justify-between gap-4 ${isArabic ? 'md:flex-row-reverse' : ''}`}>
        <div>
          <h2 className="text-2xl font-serif font-bold">{isArabic ? 'سجل العمليات' : 'Transaction History'}</h2>
          <p className="text-gray-500 text-sm">{isArabic ? 'مراقبة جميع المبيعات والاستردادات المعالجة' : 'Monitor all processed sales and cancellations'}</p>
        </div>
        <div className={`flex bg-gray-100 p-1 rounded-xl ${isArabic ? 'flex-row-reverse' : ''}`}>
          {(['Daily', 'Weekly', 'Monthly'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                filter === f ? 'bg-white text-gold-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {isArabic ? (f === 'Daily' ? 'يومي' : f === 'Weekly' ? 'أسبوعي' : 'شهري') : f}
            </button>
          ))}
        </div>
      </div>

      <div className={`grid grid-cols-1 md:grid-cols-3 gap-6 ${isArabic ? 'md:flex-row-reverse' : ''}`}>
        <div className="bg-gold-500 p-6 rounded-3xl text-white shadow-xl shadow-gold-100">
          <p className="text-gold-100 text-xs font-bold uppercase tracking-wider mb-2">{t.total_revenue}</p>
          <p className="text-3xl font-serif font-bold">{stats.revenue.toFixed(2)} DH</p>
          <p className="text-xs text-gold-100 mt-4 opacity-80">{stats.count} {isArabic ? 'عملية' : 'transactions'}</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">{isArabic ? 'تكلفة السلع (بيع)' : 'Cost of Goods (Sales)'}</p>
          <p className="text-3xl font-serif font-bold text-gray-900">{stats.cost.toFixed(2)} DH</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">{t.total_profit}</p>
          <p className="text-3xl font-serif font-bold text-green-600">{stats.profit.toFixed(2)} DH</p>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden overflow-x-auto">
        <table className={`w-full ${isArabic ? 'text-right' : 'text-left'}`}>
          <thead className="bg-gray-50/50 border-b border-gray-100">
            <tr className={isArabic ? 'flex-row-reverse' : ''}>
              <th className={`px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider ${isArabic ? 'text-right' : 'text-left'}`}>{isArabic ? 'الوقت' : 'Time'}</th>
              <th className={`px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider ${isArabic ? 'text-right' : 'text-left'}`}>{isArabic ? 'التفاصيل' : 'Details'}</th>
              <th className={`px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider ${isArabic ? 'text-right' : 'text-left'}`}>{isArabic ? 'المبلغ' : 'Amount'}</th>
              <th className={`px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-center`}>{isArabic ? 'الحالة' : 'Status'}</th>
              <th className={`px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider ${isArabic ? 'text-left' : 'text-right'}`}>{isArabic ? 'إجراءات' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filteredSales.map(sale => (
              <tr key={sale.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4">
                  <p className="text-sm font-semibold text-gray-900">{new Date(sale.timestamp).toLocaleTimeString()}</p>
                  <p className="text-[10px] text-gray-400">{new Date(sale.timestamp).toLocaleDateString()}</p>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col gap-1">
                    <div className="max-w-[200px] text-xs text-gray-600 truncate">
                      {sale.items.map(i => `${i.quantity}x ${i.productName}`).join(', ')}
                    </div>
                    {sale.type === 'RENTAL' && (
                       <div className={`flex items-center gap-1.5 ${isArabic ? 'flex-row-reverse' : ''}`}>
                          <span className="text-[9px] font-bold text-blue-500 bg-blue-50 px-1.5 py-0.5 rounded uppercase tracking-tighter">Event Date</span>
                          <span className="text-[10px] font-bold text-gray-900">{sale.rentalDate || 'N/A'}</span>
                       </div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 font-bold text-gray-900">{sale.totalAmount.toFixed(2)} DH</td>
                <td className="px-6 py-4 text-center">
                  <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-tighter ${
                    sale.status === SaleStatus.COMPLETED ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                  }`}>
                    {sale.status === SaleStatus.COMPLETED ? (isArabic ? 'مكتمل' : 'COMPLETED') : sale.status}
                  </span>
                </td>
                <td className={`px-6 py-4 ${isArabic ? 'text-left' : 'text-right'}`}>
                  {sale.status === SaleStatus.COMPLETED && (
                    <button onClick={() => setShowCancelModal(sale.id)} className="text-red-400 hover:text-red-600 text-xs font-bold">{t.refund}</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showCancelModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-[32px] shadow-2xl p-8 animate-in zoom-in-95">
            <h3 className={`text-xl font-serif font-bold mb-4 ${isArabic ? 'text-right' : 'text-left'}`}>{t.refund}</h3>
            <p className={`text-gray-500 text-sm mb-6 ${isArabic ? 'text-right' : 'text-left'}`}>{isArabic ? 'قم بتأكيد سبب الاسترجاع لحذف هذه العملية وإعادة السلع للمخزن.' : 'Confirm the reason for refunding this transaction.'}</p>
            <textarea
              className={`w-full px-5 py-4 rounded-2xl border border-gray-200 bg-white focus:ring-4 focus:ring-gold-50 outline-none mb-6 h-32 resize-none shadow-sm ${isArabic ? 'text-right' : 'text-left'}`}
              placeholder={t.reason}
              value={cancelReason}
              onChange={e => setCancelReason(e.target.value)}
              onFocus={handleFocus}
            />
            <div className={`flex gap-4 ${isArabic ? 'flex-row-reverse' : ''}`}>
              <button onClick={() => setShowCancelModal(null)} className="flex-1 py-4 rounded-2xl border border-gray-200 font-bold hover:bg-gray-50 transition-all">{t.cancel}</button>
              <button disabled={!cancelReason.trim()} onClick={handleCancelSubmit} className="flex-1 py-4 rounded-2xl bg-red-500 text-white font-bold hover:bg-red-600 disabled:bg-gray-200 transition-all shadow-lg shadow-red-100">{t.confirm}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
