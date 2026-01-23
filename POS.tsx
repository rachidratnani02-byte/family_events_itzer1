
import React, { useState, useMemo } from 'react';
import { Product, SaleItem, Language, Sale } from '../types';
import { CATEGORIES, TRANSLATIONS } from '../constants';

interface POSProps {
  products: Product[];
  sales: Sale[];
  onCompleteSale: (items: SaleItem[], received: number, type: string, rentalDate?: string) => void;
  onReturnItem: (productId: string) => void;
  lang: Language;
  mode: 'SALE' | 'RENTAL';
}

const POS: React.FC<POSProps> = ({ products, sales, onCompleteSale, onReturnItem, lang, mode }) => {
  const t = TRANSLATIONS[lang];
  const isArabic = lang === 'AR';
  const isRental = mode === 'RENTAL';
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | 'All'>('All');
  const [receivedAmount, setReceivedAmount] = useState<number>(0);
  const [rentalDate, setRentalDate] = useState<string>('');
  const [selectedProductSchedule, setSelectedProductSchedule] = useState<Product | null>(null);

  const todayStr = new Date().toISOString().split('T')[0];

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesMode = isRental ? p.isRental === true : !p.isRental;
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
      return matchesMode && matchesSearch && matchesCategory;
    });
  }, [products, searchTerm, selectedCategory, isRental]);

  const getBookedDates = (productId: string) => {
    return sales
      .filter(s => s.type === 'RENTAL' && s.status !== 'CANCELED' && s.items.some(i => i.productId === productId))
      .map(s => s.rentalDate)
      .filter(Boolean) as string[];
  };

  const addToCart = (product: Product) => {
    if (isRental && rentalDate) {
      const booked = getBookedDates(product.id);
      if (booked.includes(rentalDate)) {
        alert(isArabic ? 'هذا المنتج محجوز بالفعل في التاريخ المختار!' : 'This item is already booked for the selected date!');
        return;
      }
    }
    
    if (!isRental && product.stock <= 0) return;

    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        if (!isRental && existing.quantity >= product.stock) return prev;
        return prev.map(item => item.productId === product.id 
          ? { ...item, quantity: item.quantity + 1 } 
          : item
        );
      }
      return [...prev, { productId: product.id, productName: product.name, quantity: 1, unitPrice: product.sellingPrice }];
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.productId === productId) {
        const product = products.find(p => p.id === productId);
        const newQty = Math.max(0, item.quantity + delta);
        if (product && !isRental && newQty > product.stock) return item;
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(i => i.quantity > 0));
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
  const change = Math.max(0, receivedAmount - subtotal);
  
  const isCartEmpty = cart.length === 0;
  const canCheckout = !isCartEmpty && (isRental ? !!rentalDate : true);

  const handleCheckout = () => {
    if (!canCheckout) return;
    
    if (isRental) {
        for (const item of cart) {
            const booked = getBookedDates(item.productId);
            if (booked.includes(rentalDate)) {
                alert(`${item.productName}: ${isArabic ? 'محجوز في هذا التاريخ' : 'is already booked for this date'}`);
                return;
            }
        }
    }

    const finalReceived = receivedAmount >= subtotal ? receivedAmount : subtotal;
    onCompleteSale(cart, finalReceived, isRental ? 'RENTAL' : 'SALE', rentalDate);
    setCart([]);
    setReceivedAmount(0);
    setSearchTerm('');
    setRentalDate('');
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.select();
  };

  return (
    <div className={`flex flex-col lg:flex-row-reverse gap-8 h-[calc(100vh-140px)] ${isArabic ? 'lg:flex-row' : 'lg:flex-row-reverse'}`}>
      {/* Order Summary */}
      <div className={`w-full lg:w-[400px] bg-white rounded-[32px] border ${isRental ? 'border-blue-100 shadow-blue-50' : 'border-gray-100 shadow-xl'} overflow-hidden flex flex-col shrink-0 animate-in slide-in-from-right-4 duration-500`}>
        <div className={`p-6 border-b border-gray-50 flex justify-between items-center ${isArabic ? 'flex-row-reverse' : 'flex-row'}`}>
          <div className="flex flex-col">
            <h3 className="text-xl font-serif font-bold text-gray-900">{isRental ? (isArabic ? 'تفاصيل الكراء' : 'Rental Details') : (isArabic ? 'ملخص الطلب' : 'Order Summary')}</h3>
            <span className={`text-[10px] font-bold uppercase ${isRental ? 'text-blue-500' : 'text-gold-500'}`}>
                {isRental ? (isArabic ? 'وضع الكراء' : 'Rental Mode') : (isArabic ? 'وضع البيع' : 'Sales Mode')}
            </span>
          </div>
          <span className={`${isRental ? 'bg-blue-100 text-blue-600' : 'bg-gold-100 text-gold-600'} px-3 py-1 rounded-full text-[10px] font-bold uppercase`}>{cart.length} Items</span>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-white/50">
          {isRental && (
             <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 mb-2">
                <label className={`text-[10px] font-bold text-blue-400 uppercase tracking-widest block mb-2 ${isArabic ? 'text-right' : 'text-left'}`}>
                  {isArabic ? 'تاريخ الكراء / المناسبة' : 'Event / Rental Date'}
                </label>
                <input
                  type="date"
                  min={todayStr}
                  className="w-full bg-white border border-blue-100 rounded-xl px-4 py-3 text-sm font-bold outline-none focus:ring-4 focus:ring-blue-100"
                  value={rentalDate}
                  onChange={(e) => setRentalDate(e.target.value)}
                />
             </div>
          )}

          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-3 opacity-60 italic py-10">
              <div className="text-5xl mb-2">{isRental ? '🏠' : '🛍️'}</div>
              <p className="text-sm">{isArabic ? 'اختر المنتجات للبدء' : 'Select products to start'}</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.productId} className={`flex items-center gap-3 bg-white p-3 rounded-2xl border border-gray-100 shadow-sm hover:border-gold-200 transition-all group ${isArabic ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-bold text-gray-800 truncate ${isArabic ? 'text-right' : 'text-left'}`}>{item.productName}</p>
                  <p className={`text-xs font-semibold ${isRental ? 'text-blue-600' : 'text-gold-600'} ${isArabic ? 'text-right' : 'text-left'}`}>{(item.unitPrice * item.quantity).toFixed(2)} DH</p>
                </div>
                <div className="flex items-center gap-2 bg-gray-50 rounded-xl p-1 shadow-inner">
                  <button onClick={() => updateQuantity(item.productId, -1)} className="w-7 h-7 rounded-lg text-gray-400 hover:text-red-500 hover:bg-white transition-all">-</button>
                  <span className="text-xs font-bold w-5 text-center">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.productId, 1)} className="w-7 h-7 rounded-lg text-gray-400 hover:text-green-500 hover:bg-white transition-all">+</button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className={`p-6 ${isRental ? 'bg-blue-50/20' : 'bg-gold-50/20'} space-y-4 border-t ${isRental ? 'border-blue-100' : 'border-gold-100'}`}>
          <div className={`space-y-3 border-b ${isRental ? 'border-blue-100/50' : 'border-gold-100/50'} pb-4`}>
            <div className={`flex justify-between text-sm text-gray-500 font-medium ${isArabic ? 'flex-row-reverse' : 'flex-row'}`}>
              <span>{isArabic ? 'المجموع الفرعي' : 'Subtotal'}</span>
              <span>{subtotal.toFixed(2)} DH</span>
            </div>
            <div className={`flex justify-between text-2xl font-serif font-bold text-gray-900 ${isArabic ? 'flex-row-reverse' : 'flex-row'}`}>
              <span>{isArabic ? 'الإجمالي' : 'Total'}</span>
              <span>{subtotal.toFixed(2)} DH</span>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className={`text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1.5 ml-1 ${isArabic ? 'text-right' : 'text-left'}`}>{t.amount_received}</label>
              <div className="relative">
                <span className={`absolute ${isArabic ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-gray-400 font-bold text-sm`}>DH</span>
                <input
                  type="number"
                  placeholder="0.00"
                  className={`w-full ${isArabic ? 'pr-12 pl-4 text-right' : 'pl-12 pr-4 text-left'} py-4 rounded-2xl border-2 font-bold text-xl outline-none transition-all shadow-sm ${
                    receivedAmount > 0 && receivedAmount < subtotal 
                    ? `border-gold-200 bg-white ${isRental ? 'text-blue-600' : 'text-gold-600'}` 
                    : 'border-green-100 bg-green-50/40 text-green-700 focus:border-gold-400 focus:bg-white'
                  }`}
                  value={receivedAmount || ''}
                  onChange={(e) => setReceivedAmount(Number(e.target.value) || 0)}
                  onFocus={handleFocus}
                />
              </div>
            </div>

            <div className={`flex justify-between items-center px-2 ${isArabic ? 'flex-row-reverse' : 'flex-row'}`}>
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{t.change_due}</span>
              <span className="text-2xl font-serif font-bold text-red-600">{change.toFixed(2)} DH</span>
            </div>

            <button
              disabled={!canCheckout}
              onClick={handleCheckout}
              className={`w-full py-5 rounded-2xl font-bold text-lg shadow-xl transition-all ${
                !canCheckout 
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none' 
                : `${isRental ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-200' : 'bg-gold-500 hover:bg-gold-600 shadow-gold-200'} text-white active:scale-[0.98]`
              }`}
            >
              {isRental ? t.confirm_rental : t.confirm_sale}
            </button>
          </div>
        </div>
      </div>

      {/* Product Selection */}
      <div className="flex-1 flex flex-col gap-6 min-h-0 min-w-0">
        <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm space-y-5 shrink-0">
          <div className="relative">
            <span className={`absolute ${isArabic ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-xl opacity-50`}>🔍</span>
            <input
              type="text"
              placeholder={isArabic ? "البحث عن منتج..." : "Search items by name..."}
              className={`w-full ${isArabic ? 'pr-12 pl-4 text-right' : 'pl-12 pr-4 text-left'} py-4 rounded-2xl border border-gray-200 bg-white focus:ring-4 focus:ring-gold-50 focus:border-gold-300 outline-none transition-all text-sm font-medium shadow-sm`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onFocus={handleFocus}
            />
          </div>
          <div className={`flex gap-2 overflow-x-auto pb-1 scrollbar-hide ${isArabic ? 'flex-row-reverse' : 'flex-row'}`}>
            <button
              onClick={() => setSelectedCategory('All')}
              className={`px-5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                selectedCategory === 'All' 
                ? `${isRental ? 'bg-blue-600 border-blue-600 shadow-blue-100' : 'bg-gold-500 border-gold-500 shadow-gold-100'} text-white shadow-md` 
                : 'bg-white border-gray-100 text-gray-500 hover:border-gold-200 hover:text-gold-600'
              }`}
            >
              {isArabic ? 'الكل' : 'All Items'}
            </button>
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                  selectedCategory === cat 
                  ? `${isRental ? 'bg-blue-600 border-blue-600 shadow-blue-100' : 'bg-gold-500 border-gold-500 shadow-gold-100'} text-white shadow-md` 
                  : 'bg-white border-gray-100 text-gray-500 hover:border-gold-200 hover:text-gold-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pr-2 pb-10 scrollbar-hide">
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredProducts.length === 0 ? (
                <div className="col-span-full py-20 text-center text-gray-400">
                    <p className="text-3xl mb-4">🔍</p>
                    <p className="font-bold">{isArabic ? 'لم يتم العثور على أي منتج' : 'No products found'}</p>
                    <p className="text-sm">{isArabic ? 'تأكد من أنك أضفت منتجات كراء في قسم المخزن' : 'Ensure you have added rental products in the Inventory section'}</p>
                </div>
            ) : filteredProducts.map(product => {
              const inCart = cart.find(item => item.productId === product.id)?.quantity || 0;
              const bookedDates = getBookedDates(product.id);
              const isRentedToday = bookedDates.includes(todayStr);
              
              return (
                <div
                  key={product.id}
                  className={`group relative bg-white border p-4 rounded-[24px] transition-all flex flex-col ${
                    isRentedToday && isRental 
                    ? 'border-red-100 bg-gray-50/50 shadow-none' 
                    : 'border-gray-100 hover:border-gold-400 hover:shadow-xl shadow-sm'
                  }`}
                >
                  {inCart > 0 && (
                    <div className={`absolute -top-2 -right-2 w-8 h-8 ${isRental ? 'bg-blue-600' : 'bg-gold-500'} text-white rounded-full flex items-center justify-center text-xs font-bold border-4 border-white shadow-lg z-10 animate-in zoom-in`}>
                      {inCart}
                    </div>
                  )}
                  
                  {isRentedToday && isRental && (
                      <div className="absolute top-4 left-4 z-10">
                          <span className="bg-red-500 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-lg animate-pulse">
                              {t.already_rented}
                          </span>
                      </div>
                  )}

                  <button 
                    onClick={() => isRental ? setSelectedProductSchedule(product) : addToCart(product)}
                    className={`aspect-square w-full rounded-2xl overflow-hidden mb-4 bg-gray-50 border border-gray-50 flex items-center justify-center ${isRentedToday && isRental ? 'opacity-60' : ''}`}
                  >
                    {product.imageUrl ? (
                      <img 
                        src={product.imageUrl} 
                        alt={product.name} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                      />
                    ) : (
                      <div className="text-5xl opacity-20">📦</div>
                    )}
                  </button>
                  
                  <div className={`space-y-1 mb-3 ${isArabic ? 'text-right' : 'text-left'}`}>
                    <p className={`text-[9px] font-bold ${isRental ? 'text-blue-500' : 'text-gold-500'} uppercase tracking-widest`}>{product.category}</p>
                    <h4 className="font-bold text-sm text-gray-800 line-clamp-2 leading-tight min-h-[2.5rem]">{product.name}</h4>
                  </div>

                  <div className={`flex justify-between items-end mt-auto pt-2 border-t border-gray-50 mb-3 ${isArabic ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div className="flex flex-col">
                      <span className="text-[10px] text-gray-400 font-bold uppercase">{isRental ? (isArabic ? 'سعر الكراء' : 'Rental') : t.price}</span>
                      <span className="text-base font-serif font-bold text-gray-900">{product.sellingPrice.toFixed(2)} DH</span>
                    </div>
                    {isRental ? (
                       <button 
                        onClick={() => setSelectedProductSchedule(product)}
                        className="text-[9px] font-bold px-2 py-1 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100"
                       >
                         {bookedDates.length} {isArabic ? 'مواعيد' : 'Bookings'}
                       </button>
                    ) : (
                      <div className={`text-[9px] font-bold px-2 py-1 rounded-lg ${
                        product.stock <= 0 
                        ? 'bg-red-50 text-red-500' 
                        : product.stock <= product.lowStockThreshold ? 'bg-orange-50 text-orange-500' : 'bg-green-50 text-green-600'
                      }`}>
                        {product.stock <= 0 ? (isArabic ? 'غير متوفر' : 'Unavailable') : `${product.stock} pcs`}
                      </div>
                    )}
                  </div>

                  <button 
                    onClick={() => addToCart(product)}
                    className={`w-full py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 group/btn ${
                        isRental 
                        ? 'bg-blue-500 text-white shadow-blue-100 hover:bg-blue-600' 
                        : 'bg-gold-500 text-white shadow-gold-100 hover:bg-gold-600'
                    }`}
                  >
                    <span>{isRental ? '➕' : '🛒'}</span>
                    {isArabic ? 'إضافة للطلب' : 'Add to Cart'}
                  </button>

                  {isRental && isRentedToday && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); onReturnItem(product.id); }}
                        className="mt-2 w-full py-2 bg-green-500 text-white rounded-xl text-[10px] font-bold shadow-lg shadow-green-100"
                      >
                        {t.mark_returned} (Today)
                      </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* مودال جدول المواعيد */}
      {selectedProductSchedule && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in-95">
             <div className={`p-6 border-b border-gray-100 flex justify-between items-center ${isArabic ? 'flex-row-reverse' : ''}`}>
                <h3 className="font-serif font-bold text-xl">{isArabic ? 'جدول المواعيد' : 'Booking Schedule'}</h3>
                <button onClick={() => setSelectedProductSchedule(null)} className="text-gray-400 hover:text-gray-600">✕</button>
             </div>
             <div className="p-8 space-y-6">
                <div className={`flex items-center gap-4 ${isArabic ? 'flex-row-reverse' : ''}`}>
                   <img src={selectedProductSchedule.imageUrl} className="w-16 h-16 rounded-2xl object-cover" />
                   <div className={isArabic ? 'text-right' : ''}>
                      <p className="font-bold text-gray-900">{selectedProductSchedule.name}</p>
                      <p className="text-xs text-gray-400">{selectedProductSchedule.category}</p>
                   </div>
                </div>
                
                <div className="space-y-3">
                   <p className={`text-[10px] font-bold text-gray-400 uppercase tracking-widest ${isArabic ? 'text-right' : ''}`}>
                      {isArabic ? 'التواريخ المحجوزة' : 'Booked Dates'}
                   </p>
                   {getBookedDates(selectedProductSchedule.id).length === 0 ? (
                      <p className="text-sm text-gray-400 italic text-center py-4">{isArabic ? 'لا توجد حجوزات حالياً' : 'No bookings yet'}</p>
                   ) : (
                      <div className="grid grid-cols-1 gap-2 max-h-[200px] overflow-y-auto pr-2">
                         {getBookedDates(selectedProductSchedule.id).sort().map(date => (
                            <div key={date} className={`flex justify-between items-center p-3 rounded-xl border ${date === todayStr ? 'bg-red-50 border-red-100 text-red-600' : 'bg-gray-50 border-gray-100 text-gray-600'} ${isArabic ? 'flex-row-reverse' : ''}`}>
                               <span className="font-bold text-sm">{date}</span>
                               <span className="text-[10px] font-bold uppercase">{date === todayStr ? (isArabic ? 'اليوم' : 'Today') : (isArabic ? 'محجوز' : 'Booked')}</span>
                            </div>
                         ))}
                      </div>
                   )}
                </div>

                <button 
                   onClick={() => { addToCart(selectedProductSchedule); setSelectedProductSchedule(null); }}
                   className="w-full py-4 bg-gold-500 text-white rounded-2xl font-bold shadow-lg hover:bg-gold-600 transition-all"
                >
                   {isArabic ? 'إضافة للسلة' : 'Add to Cart'}
                </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default POS;
