
import { supabase } from '../lib/supabase';
import { Product, Sale, User, ActivityLog, AppNotification } from '../types';

export const db = {
  // رفع الصور
  uploadImage: async (file: File): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `product-images/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('products')
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from('products')
      .getPublicUrl(filePath);

    return data.publicUrl;
  },

  // المنتجات
  getProducts: async () => {
    const { data, error } = await supabase.from('products').select('*').order('name');
    if (error) throw error;
    return data as Product[];
  },
  addProduct: async (product: Omit<Product, 'id'>) => {
    const { data, error } = await supabase.from('products').insert([product]).select();
    if (error) throw error;
    return data[0] as Product;
  },
  updateProduct: async (product: Product) => {
    const { error } = await supabase.from('products').update(product).eq('id', product.id);
    if (error) throw error;
  },
  deleteProduct: async (id: string) => {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) throw error;
  },

  // المبيعات
  getSales: async () => {
    const { data, error } = await supabase.from('sales').select('*').order('timestamp', { ascending: false });
    if (error) throw error;
    return data as Sale[];
  },
  addSale: async (sale: Sale) => {
    const { error } = await supabase.from('sales').insert([sale]);
    if (error) throw error;
  },
  updateSale: async (sale: Sale) => {
    const { error } = await supabase.from('sales').update(sale).eq('id', sale.id);
    if (error) throw error;
  },
  deleteSale: async (id: string) => {
      const { error } = await supabase.from('sales').delete().eq('id', id);
      if (error) throw error;
  },

  // المستخدمين
  getUsers: async () => {
    const { data, error } = await supabase.from('users_table').select('*');
    if (error) throw error;
    return data as User[];
  },
  addUser: async (user: User) => {
    const { error } = await supabase.from('users_table').insert([user]);
    if (error) throw error;
  },
  updateUser: async (user: User) => {
    const { error } = await supabase.from('users_table').update(user).eq('id', user.id);
    if (error) throw error;
  },
  deleteUser: async (id: string) => {
    const { error } = await supabase.from('users_table').delete().eq('id', id);
    if (error) throw error;
  },

  // الإشعارات
  getNotifications: async () => {
    const { data, error } = await supabase.from('notifications').select('*').order('timestamp', { ascending: false });
    if (error) throw error;
    return data as AppNotification[];
  },
  addNotification: async (notif: AppNotification) => {
    const { error } = await supabase.from('notifications').insert([notif]);
    if (error) throw error;
  },
  updateNotification: async (notif: AppNotification) => {
    const { error } = await supabase.from('notifications').update(notif).eq('id', notif.id);
    if (error) throw error;
  },
  clearNotifications: async () => {
    const { error } = await supabase.from('notifications').delete().neq('id', '0');
    if (error) throw error;
  },

  // السجلات
  addLog: async (log: Omit<ActivityLog, 'id' | 'timestamp'>) => {
    const newLog = { ...log, timestamp: Date.now() };
    await supabase.from('logs').insert([newLog]);
  },
  getLogs: async () => {
    const { data, error } = await supabase.from('logs').select('*').order('timestamp', { ascending: false }).limit(100);
    if (error) throw error;
    return data as ActivityLog[];
  }
};
