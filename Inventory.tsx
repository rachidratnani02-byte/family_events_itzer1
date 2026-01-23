
import React, { useState } from 'react';
import { Product, Category, Language } from '../types';
import { CATEGORIES, TRANSLATIONS } from '../constants';
import { db } from '../services/supabaseService';

interface InventoryProps {
  lang: Language;
  products: Product[];
  onAdd: (product: Omit<Product, 'id'>) => void;
  onEdit: (product: Product) => void;
  onDelete: (id: string) => void;
}

const Inventory: React.FC<InventoryProps> = ({ lang, products, onAdd, onEdit, onDelete }) => {
  const t = TRANSLATIONS[lang];
  const isArabic = lang === 'AR';
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  
  const [formData, setFormData] = useState<{
    name: string;
    category: Category;
    purchasePrice: number | '';
    sellingPrice: number | '';
    stock: number | '';
    lowStockThreshold: number;
    imageUrl: string;
    isRental: boolean;
  }>({
    name: '',
    category: Category.ACCESSORIES,
    purchasePrice: '',
    sellingPrice: '',
    stock: '',
    lowStockThreshold: 5,
    imageUrl: '',
    isRental: false
  });

  const handleOpenModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({ 
        ...product,
        isRental: product.isRental || false
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        category: Category.ACCESSORIES,
        purchasePrice: '',
        sellingPrice: '',
        stock: '',
        lowStockThreshold: 5,
        imageUrl: '',
        isRental: false
      });
    }
    setIsModalOpen(true);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        setUploadingImage(true);
        const publicUrl = await db.uploadImage(file);
        setFormData(prev => ({ ...prev, imageUrl: publicUrl }));
      } catch (error) {
        console.error("Error uploading image:", error);
        alert(isArabic ? "فشل رفع الصورة. حاول مرة أخرى." : "Failed to upload image. Please try again.");
      } finally {
        setUploadingImage(false);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploadingImage) return;

    setIsSubmitting(true);

    const finalStock = formData.isRental ? 1 : (Number(formData.stock) || 0);
    const finalPurchasePrice = formData.isRental ? 0 : (Number(formData.purchasePrice) || 0);

    const submissionData = {
      ...formData,
      purchasePrice: finalPurchasePrice,
      sellingPrice: Number(formData.sellingPrice) || 0,
      stock: finalStock,
      rentalCount: editingProduct?.rentalCount || 0
    };

    try {
      if (editingProduct) {
        onEdit({ ...submissionData, id: editingProduct.id } as Product);
      } else {
        onAdd(submissionData as Omit<Product, 'id'>);
      }
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`space-y-6 ${isArabic ? 'text-right' : 'text-left'}`}>
      <div className={`flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 ${isArabic ? 'sm:flex-row-reverse' : ''}`}>
        <div>
          <h2 className="text-3xl font-serif font-bold text-gray-900">{isArabic ? 'كتالوج المنتجات' : 'Product Catalog'}</h2>
          <p className="text-gray-500 text-sm">{isArabic ? 'إدارة الأصناف، مستويات المخزون والأسعار' : 'Manage items, stock levels, and pricing'}</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-gold-500 text-white px-8 py-4 rounded-2xl font-bold shadow-xl shadow-gold-100 hover:bg-gold-600 transition-all flex items-center gap-2 active:scale-95 group"
        >
          <span className="group-hover:rotate-90 transition-transform duration-300">+</span> {t.add_product}
        </button>
      </div>

      <div className="bg-white rounded-[32px] border border-gray-100 shadow-sm overflow-hidden overflow-x-auto">
        <table className={`w-full ${isArabic ? 'text-right' : 'text-left'}`}>
          <thead className="bg-gray-50/50 border-b border-gray-100">
            <tr className={isArabic ? 'flex-row-reverse' : ''}>
              <th className={`px-6 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest ${isArabic ? 'text-right' : ''}`}>{t.product_name}</th>
              <th className={`px-6 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest ${isArabic ? 'text-right' : ''}`}>{t.category}</th>
              <th className="px-6 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">{isArabic ? 'التكلفة' : 'Cost'}</th>
              <th className="px-6 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest text-right">{isArabic ? 'السعر' : 'Price'}</th>
              <th className="px-6 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest text-center">{t.stock}</th>
              <th className="px-6 py-5 text-xs font-bold text-gold-600 uppercase tracking-widest text-center">{isArabic ? 'مرات الكراء' : 'Times Rented'}</th>
              <th className={`px-6 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest ${isArabic ? 'text-left' : 'text-right'}`}>{isArabic ? 'إجراءات' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {products.map(p => {
              const isLow = !p.isRental && p.stock <= p.lowStockThreshold;
              return (
                <tr key={p.id} className="hover:bg-gold-50/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className={`flex items-center gap-4 ${isArabic ? 'flex-row-reverse' : ''}`}>
                      <div className="w-12 h-12 rounded-xl overflow-hidden border border-gray-100 bg-white flex items-center justify-center">
                        {p.imageUrl ? (
                          <img src={p.imageUrl} className="w-full h-full object-cover" alt={p.name} />
                        ) : (
                          <div className="text-xl opacity-30">📦</div>
                        )}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold text-gray-900">{p.name}</span>
                        {p.isRental && <span className="text-[8px] font-bold text-gold-600 bg-gold-50 w-fit px-1.5 rounded uppercase tracking-tighter">Rental</span>}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-[10px] font-bold px-3 py-1 bg-white border border-gray-100 text-gray-500 rounded-full uppercase tracking-tighter shadow-sm">{p.category}</span>
                  </td>
                  <td className="px-6 py-4 text-right font-medium text-gray-400">
                    {p.isRental ? <span className="text-[10px] opacity-30">N/A</span> : `${p.purchasePrice.toFixed(2)} DH`}
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-gray-900">{p.sellingPrice.toFixed(2)} DH</td>
                  <td className="px-6 py-4 text-center">
                    <span className={`font-bold text-lg ${isLow ? 'text-red-500' : 'text-gray-900'}`}>
                      {p.isRental ? (p.stock > 0 ? '✓' : '✗') : p.stock}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="font-bold text-gold-600 bg-gold-50 px-3 py-1 rounded-full text-sm">
                        {p.rentalCount || 0}
                    </span>
                  </td>
                  <td className={`px-6 py-4 ${isArabic ? 'text-left' : 'text-right'}`}>
                    <div className={`flex gap-3 ${isArabic ? 'justify-start' : 'justify-end'}`}>
                      <button onClick={() => handleOpenModal(p)} className="p-2.5 bg-white border border-gray-100 rounded-xl text-gray-400 hover:text-gold-600 hover:border-gold-200 shadow-sm transition-all">✏️</button>
                      <button onClick={() => onDelete(p.id)} className="p-2.5 bg-white border border-gray-100 rounded-xl text-gray-400 hover:text-red-500 hover:border-red-200 shadow-sm transition-all">🗑️</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className={`p-8 border-b border-gray-100 flex justify-between items-center bg-white ${isArabic ? 'flex-row-reverse' : ''}`}>
              <h3 className="text-2xl font-serif font-bold text-gray-900">{editingProduct ? (isArabic ? 'تعديل المنتج' : 'Edit Product') : t.add_product}</h3>
              <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-50 text-gray-400 hover:bg-gray-100 transition-colors">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-5">
                <div className="col-span-2">
                   <label className={`flex items-center gap-3 cursor-pointer p-4 rounded-2xl border border-gray-100 bg-gray-50/50 hover:bg-gold-50 transition-colors ${isArabic ? 'flex-row-reverse' : ''}`}>
                      <input 
                        type="checkbox" 
                        checked={formData.isRental} 
                        onChange={e => setFormData({...formData, isRental: e.target.checked})}
                        className="w-5 h-5 accent-gold-500"
                      />
                      <span className="text-sm font-bold text-gray-700">{t.is_rental}</span>
                   </label>
                </div>

                <div className="col-span-2">
                  <label className={`text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block ml-1 ${isArabic ? 'text-right' : ''}`}>{t.product_name}</label>
                  <input
                    required
                    className={`w-full px-5 py-3 rounded-2xl border border-gray-200 bg-white focus:ring-4 focus:ring-gold-50 focus:border-gold-400 outline-none transition-all shadow-sm ${isArabic ? 'text-right' : ''}`}
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    placeholder={isArabic ? 'اسم المنتج هنا...' : 'Enter item name...'}
                  />
                </div>
                <div className="col-span-2 md:col-span-1">
                  <label className={`text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block ml-1 ${isArabic ? 'text-right' : ''}`}>{t.category}</label>
                  <select
                    className={`w-full px-5 py-3 rounded-2xl border border-gray-200 bg-white focus:ring-4 focus:ring-gold-50 focus:border-gold-400 outline-none transition-all shadow-sm ${isArabic ? 'text-right' : ''}`}
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value as Category })}
                  >
                    {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                
                {!formData.isRental && (
                  <div>
                    <label className={`text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block ml-1 ${isArabic ? 'text-right' : ''}`}>{isArabic ? 'عدد الوحدات (Stock)' : 'Stock Units'}</label>
                    <input
                      type="number"
                      className={`w-full px-5 py-3 rounded-2xl border border-gray-200 bg-white focus:ring-4 focus:ring-gold-50 focus:border-gold-400 outline-none transition-all shadow-sm ${isArabic ? 'text-right' : ''}`}
                      value={formData.stock}
                      onChange={e => setFormData({ ...formData, stock: e.target.value === '' ? '' : parseInt(e.target.value) })}
                    />
                  </div>
                )}

                {formData.isRental && (
                  <div className="flex items-center justify-center p-3 bg-gold-50 rounded-2xl border border-gold-100 text-[10px] font-bold text-gold-600 uppercase">
                    {isArabic ? 'قطعة فريدة للكراء (1)' : 'Unique Rental Unit (1)'}
                  </div>
                )}

                {!formData.isRental && (
                  <div>
                    <label className={`text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block ml-1 ${isArabic ? 'text-right' : ''}`}>{isArabic ? 'التكلفة (Cost)' : 'Cost (DH)'}</label>
                    <input
                      type="number"
                      step="0.01"
                      className={`w-full px-5 py-3 rounded-2xl border border-gray-200 bg-white focus:ring-4 focus:ring-gold-50 focus:border-gold-400 outline-none transition-all shadow-sm ${isArabic ? 'text-right' : ''}`}
                      value={formData.purchasePrice}
                      onChange={e => setFormData({ ...formData, purchasePrice: e.target.value === '' ? '' : parseFloat(e.target.value) })}
                    />
                  </div>
                )}
                
                <div className={formData.isRental ? "col-span-2 md:col-span-1" : ""}>
                  <label className={`text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block ml-1 ${isArabic ? 'text-right' : ''}`}>
                    {formData.isRental ? (isArabic ? 'سعر الكراء' : 'Rental Price') : (isArabic ? 'سعر البيع' : 'Selling Price')}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    className={`w-full px-5 py-3 rounded-2xl border border-gray-200 bg-white focus:ring-4 focus:ring-gold-50 focus:border-gold-400 outline-none transition-all shadow-sm ${isArabic ? 'text-right' : ''}`}
                    value={formData.sellingPrice}
                    onChange={e => setFormData({ ...formData, sellingPrice: e.target.value === '' ? '' : parseFloat(e.target.value) })}
                  />
                </div>
                
                <div className="col-span-2">
                  <label className={`text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block ml-1 ${isArabic ? 'text-right' : ''}`}>{t.upload_image}</label>
                  <div className={`flex items-center gap-4 ${isArabic ? 'flex-row-reverse' : ''}`}>
                    <div className="w-20 h-20 rounded-2xl bg-gray-50 border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden shrink-0">
                      {uploadingImage ? (
                        <div className="w-6 h-6 border-2 border-gold-500 border-t-transparent rounded-full animate-spin"></div>
                      ) : formData.imageUrl ? (
                        <img src={formData.imageUrl} className="w-full h-full object-cover" alt="Preview" />
                      ) : (
                        <span className="text-2xl opacity-20">📸</span>
                      )}
                    </div>
                    <label className="flex-1">
                      <div className="px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm font-bold text-gray-500 text-center hover:bg-gray-50 cursor-pointer transition-colors">
                        {uploadingImage ? (isArabic ? 'جاري الرفع...' : 'Uploading...') : t.upload_image}
                      </div>
                      <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} disabled={uploadingImage} />
                    </label>
                  </div>
                </div>
              </div>
              
              <div className={`flex gap-4 pt-6 ${isArabic ? 'flex-row-reverse' : ''}`}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-4 rounded-2xl border border-gray-200 font-bold text-gray-500 hover:bg-gray-50 transition-colors"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || uploadingImage}
                  className={`flex-1 py-4 rounded-2xl font-bold shadow-xl transition-all active:scale-95 flex items-center justify-center ${
                    isSubmitting 
                    ? 'bg-green-500 text-white shadow-green-100' 
                    : 'bg-gold-500 text-white shadow-gold-100 hover:bg-gold-600'
                  }`}
                >
                  {isSubmitting 
                    ? (isArabic ? 'جاري الحفظ...' : 'Saving...') 
                    : editingProduct 
                      ? (isArabic ? 'تحديث المنتج' : 'Update Product') 
                      : (isArabic ? 'إضافة للمجموعة' : 'Add to Collection')
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
