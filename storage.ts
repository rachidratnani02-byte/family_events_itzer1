
import { Product, Sale, User, ActivityLog, UserRole, Language, AppNotification, Category } from '../types';
import { DEFAULT_ADMIN_SECRET } from '../constants';

const KEYS = {
  PRODUCTS: 'fee_products',
  SALES: 'fee_sales',
  USERS: 'fee_users',
  LOGS: 'fee_logs',
  SESSION: 'fee_session',
  SECRET: 'fee_admin_secret',
  LANG: 'fee_language',
  NOTIFS: 'fee_notifications'
};

const DEFAULT_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Luxury Oud - عطر ملكي',
    category: Category.PERFUMES,
    purchasePrice: 200,
    sellingPrice: 450,
    stock: 10,
    lowStockThreshold: 2,
    imageUrl: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&q=80&w=300',
    isRental: false
  },
  {
    id: '2',
    name: 'Gold Pearl Necklace - قلادة اللؤلؤ',
    category: Category.ACCESSORIES,
    purchasePrice: 120,
    sellingPrice: 280,
    stock: 5,
    lowStockThreshold: 2,
    imageUrl: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=300',
    isRental: false
  }
];

export const storage = {
  getProducts: (): Product[] => {
    try {
      const data = localStorage.getItem(KEYS.PRODUCTS);
      return data ? JSON.parse(data) : DEFAULT_PRODUCTS;
    } catch (e) {
      console.error("Error parsing products", e);
      return DEFAULT_PRODUCTS;
    }
  },
  saveProducts: (products: Product[]) => localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(products)),

  getSales: (): Sale[] => {
    try {
      const data = localStorage.getItem(KEYS.SALES);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  },
  saveSales: (sales: Sale[]) => localStorage.setItem(KEYS.SALES, JSON.stringify(sales)),

  getUsers: (): User[] => {
    try {
      const data = localStorage.getItem(KEYS.USERS);
      if (data) return JSON.parse(data);
    } catch (e) {}
    return [
      { id: 'admin', username: 'admin', password: 'admin123', role: UserRole.ADMIN, active: true, isApproved: true },
      { id: 'seller', username: 'seller', password: 'seller123', role: UserRole.SELLER, active: true, isApproved: true }
    ];
  },
  saveUsers: (users: User[]) => localStorage.setItem(KEYS.USERS, JSON.stringify(users)),

  getLogs: (): ActivityLog[] => {
    try {
      const data = localStorage.getItem(KEYS.LOGS);
      return data ? JSON.parse(data) : [];
    } catch (e) { return []; }
  },
  saveLogs: (logs: ActivityLog[]) => localStorage.setItem(KEYS.LOGS, JSON.stringify(logs)),

  addLog: (log: Omit<ActivityLog, 'id' | 'timestamp'>) => {
    const logs = storage.getLogs();
    const newLog: ActivityLog = {
      ...log,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now()
    };
    storage.saveLogs([newLog, ...logs].slice(0, 500));
  },

  getNotifications: (): AppNotification[] => {
    const data = localStorage.getItem(KEYS.NOTIFS);
    return data ? JSON.parse(data) : [];
  },
  saveNotifications: (notifs: AppNotification[]) => localStorage.setItem(KEYS.NOTIFS, JSON.stringify(notifs)),

  getAdminSecret: (): string => localStorage.getItem(KEYS.SECRET) || DEFAULT_ADMIN_SECRET,
  saveAdminSecret: (secret: string) => localStorage.setItem(KEYS.SECRET, secret),

  getLanguage: (): Language => (localStorage.getItem(KEYS.LANG) as Language) || 'AR',
  saveLanguage: (lang: Language) => localStorage.setItem(KEYS.LANG, lang)
};
