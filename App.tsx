
import React, { useState, useEffect } from 'react';
import { User, UserRole, Product, Sale, ActivityLog, SaleStatus, SaleItem, Language, AppNotification, NotificationType } from './types';
import { storage } from './services/storage';
import { db } from './services/supabaseService';
import Layout from './components/Layout';
import Auth from './components/Auth';
import POS from './components/POS';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import Reports from './components/Reports';
import Settings from './components/Settings';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<string>('pos');
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [authError, setAuthError] = useState<string | null>(null);
  const [adminSecret, setAdminSecret] = useState<string>(storage.getAdminSecret());
  const [language, setLanguage] = useState<Language>(storage.getLanguage());
  const [loading, setLoading] = useState(true);

  // Load Initial Data from Supabase
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [p, s, u, n, l] = await Promise.all([
          db.getProducts(),
          db.getSales(),
          db.getUsers(),
          db.getNotifications(),
          db.getLogs()
        ]);
        setProducts(p);
        setSales(s);
        setUsers(u);
        setNotifications(n);
        setLogs(l);
      } catch (err) {
        console.error("Error loading data from Supabase", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => { storage.saveLanguage(language); }, [language]);
  useEffect(() => { storage.saveAdminSecret(adminSecret); }, [adminSecret]);

  const handleLogin = (username: string, password: string, role: UserRole) => {
    setAuthError(null);
    const existing = users.find(u => 
      u.username.toLowerCase() === username.toLowerCase() && 
      u.role === role && 
      u.password === password
    );

    if (existing) {
      if (!existing.isApproved) {
        setAuthError(language === 'AR' ? "حسابك بانتظار موافقة المدير." : "Your account is waiting for manager approval.");
        return;
      }
      if (!existing.active) {
        setAuthError(language === 'AR' ? "هذا الحساب تم توقيفه من طرف المدير." : "This account has been deactivated by the manager.");
        return;
      }
      setUser(existing);
      setCurrentView(role === UserRole.ADMIN ? 'dashboard' : 'pos');
      db.addLog({ userId: existing.id, username: existing.username, action: 'Logged in' });
    } else {
      setAuthError(language === 'AR' ? "معلومات الدخول غير صحيحة. يرجى التأكد من الاسم وكلمة السر." : "Invalid credentials. Please check your username, password and role.");
    }
  };

  const handleRegister = async (username: string, password: string, role: UserRole, secret?: string) => {
    setAuthError(null);
    if (role === UserRole.ADMIN && secret !== adminSecret) {
      setAuthError(language === 'AR' ? "رمز المدير السري غير صحيح." : "Invalid Admin Secret Code. Manager approval required.");
      return;
    }
    
    if (users.find(u => u.username.toLowerCase() === username.toLowerCase())) {
      setAuthError(language === 'AR' ? "هذا الاسم مستخدم بالفعل." : "This username is already taken. Try another one.");
      return;
    }

    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      username,
      password,
      role,
      active: true,
      isApproved: false
    };
    
    await db.addUser(newUser);
    setUsers([...users, newUser]);

    const newNotif: AppNotification = {
      id: Date.now().toString(),
      type: NotificationType.REGISTRATION,
      title: language === 'AR' ? "طلب تسجيل جديد" : "New Registration Request",
      message: `${username} (${role})`,
      timestamp: Date.now(),
      read: false,
      data: { userId: newUser.id }
    };
    await db.addNotification(newNotif);
    setNotifications([newNotif, ...notifications]);

    alert(language === 'AR' ? "تم إرسال طلبك! يرجى انتظار موافقة المدير." : "Request sent! Please wait for manager approval.");
  };

  const handleLogout = () => {
    if (user) {
      db.addLog({ userId: user.id, username: user.username, action: 'Logged out' });
    }
    setUser(null);
    setAuthError(null);
  };

  const handleCompleteSale = async (items: SaleItem[], received: number, type: 'SALE' | 'RENTAL' = 'SALE', rentalDate?: string) => {
    if (!user) return;
    
    const today = new Date().toISOString().split('T')[0];
    const totalAmount = items.reduce((sum, i) => sum + (i.unitPrice * i.quantity), 0);
    const newSale: Sale = {
      id: (type === 'RENTAL' ? 'RENT-' : 'SALE-') + Math.random().toString(36).substr(2, 6).toUpperCase(),
      timestamp: Date.now(),
      items,
      totalAmount,
      receivedAmount: received,
      changeAmount: received - totalAmount,
      status: SaleStatus.COMPLETED,
      sellerId: user.id,
      sellerName: user.username,
      type,
      rentalDate 
    };

    // Update Local and Remote State
    const updatedProducts = products.map(p => {
      const soldItem = items.find(i => i.productId === p.id);
      if (soldItem) {
        const isRentedToday = type === 'RENTAL' && rentalDate === today;
        const stockChange = type === 'RENTAL' ? (isRentedToday ? -1 : 0) : -soldItem.quantity;
        const updated = { 
          ...p, 
          stock: Math.max(0, p.stock + stockChange),
          rentalCount: type === 'RENTAL' ? (p.rentalCount || 0) + 1 : (p.rentalCount || 0)
        };
        db.updateProduct(updated); // Async update
        return updated;
      }
      return p;
    });

    await db.addSale(newSale);
    setProducts(updatedProducts);
    setSales([newSale, ...sales]);
    db.addLog({ userId: user.id, username: user.username, action: `Completed ${type.toLowerCase()} ${newSale.id}` });
  };

  const handleReturnProduct = async (productId: string) => {
    if (!user) return;
    const prod = products.find(p => p.id === productId);
    if (prod) {
      const updated = { ...prod, stock: 1 };
      await db.updateProduct(updated);
      setProducts(products.map(p => p.id === productId ? updated : p));
      db.addLog({ userId: user.id, username: user.username, action: `Returned rental item: ${productId}` });
    }
  };

  const handleCancelSale = async (id: string, reason: string) => {
    if (!user) return;
    const sale = sales.find(s => s.id === id);
    if (!sale) return;

    const updatedProducts = products.map(p => {
      const returnedItem = sale.items.find(i => i.productId === p.id);
      if (returnedItem) {
        const newStock = sale.type === 'RENTAL' ? 1 : p.stock + returnedItem.quantity;
        const updated = { 
          ...p, 
          stock: newStock,
          rentalCount: sale.type === 'RENTAL' ? Math.max(0, (p.rentalCount || 0) - 1) : (p.rentalCount || 0)
        };
        db.updateProduct(updated);
        return updated;
      }
      return p;
    });

    await db.updateSale({ ...sale, status: SaleStatus.CANCELED, cancelReason: reason, canceledAt: Date.now() });
    setProducts(updatedProducts);
    setSales(sales.map(s => s.id === id ? { ...s, status: SaleStatus.CANCELED } : s));

    const newNotif: AppNotification = {
      id: Date.now().toString(),
      type: NotificationType.REFUND,
      title: language === 'AR' ? "استرجاع عملية بيع" : "Sale Refunded",
      message: `${sale.id} by ${user.username}: ${reason}`,
      timestamp: Date.now(),
      read: false,
      data: { saleId: sale.id, reason, seller: user.username }
    };
    await db.addNotification(newNotif);
    setNotifications([newNotif, ...notifications]);

    db.addLog({ userId: user.id, username: user.username, action: `Refunded ${sale.type.toLowerCase()} ${id}: ${reason}` });
  };

  const handleMarkNotifRead = async (id: string) => {
    const notif = notifications.find(n => n.id === id);
    if (notif) {
      const updated = { ...notif, read: true };
      await db.updateNotification(updated);
      setNotifications(notifications.map(n => n.id === id ? updated : n));
    }
  };

  const handleClearNotifs = async () => {
    await db.clearNotifications();
    setNotifications([]);
  };

  const handleApproveUser = async (id: string) => {
    const u = users.find(user => user.id === id);
    if (u) {
      const updated = { ...u, isApproved: true };
      await db.updateUser(updated);
      setUsers(users.map(user => user.id === id ? updated : user));
      // Remove registration notif
      const relatedNotif = notifications.find(n => n.type === NotificationType.REGISTRATION && n.data?.userId === id);
      if (relatedNotif) {
          await db.updateNotification({...relatedNotif, read: true});
          setNotifications(notifications.filter(n => n.id !== relatedNotif.id));
      }
    }
  };

  const handleRejectUser = async (id: string) => {
    await db.deleteUser(id);
    setUsers(users.filter(u => u.id !== id));
    setNotifications(notifications.filter(n => !(n.type === NotificationType.REGISTRATION && n.data?.userId === id)));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-gold-200 border-t-gold-500 rounded-full animate-spin"></div>
        <p className="text-gold-600 font-serif font-bold animate-pulse">FAMILY_EVENTS_ITZER</p>
      </div>
    );
  }

  const renderView = () => {
    if (!user) return <Auth onLogin={handleLogin} onRegister={handleRegister} error={authError} lang={language} onSetLang={setLanguage} />;

    switch (currentView) {
      case 'pos': return <POS products={products} sales={sales} onCompleteSale={(items, received) => handleCompleteSale(items, received, 'SALE')} onReturnItem={handleReturnProduct} lang={language} mode="SALE" />;
      case 'rental_pos': return <POS products={products} sales={sales} onCompleteSale={(items, received, _, rDate) => handleCompleteSale(items, received, 'RENTAL', rDate)} onReturnItem={handleReturnProduct} lang={language} mode="RENTAL" />;
      case 'dashboard': return <Dashboard sales={sales} products={products} />;
      case 'inventory': return (
        <Inventory 
          lang={language}
          products={products} 
          onAdd={async p => {
             const newP = await db.addProduct(p);
             setProducts([...products, newP]);
          }}
          onEdit={async p => {
            await db.updateProduct(p);
            setProducts(products.map(old => old.id === p.id ? p : old));
          }}
          onDelete={async id => {
            await db.deleteProduct(id);
            setProducts(products.filter(p => p.id !== id));
          }}
        />
      );
      case 'reports': return <Reports lang={language} sales={sales} products={products} onCancelSale={handleCancelSale} />;
      case 'settings': return (
        <Settings 
          lang={language}
          users={users} 
          logs={logs}
          notifications={notifications}
          onMarkNotifRead={handleMarkNotifRead}
          onClearNotifs={handleClearNotifs}
          onApproveUser={handleApproveUser}
          onRejectUser={handleRejectUser}
          adminSecret={adminSecret}
          setAdminSecret={setAdminSecret}
          onAddUser={async u => {
             const newUser = { ...u, id: Date.now().toString(), isApproved: true };
             await db.addUser(newUser);
             setUsers([...users, newUser]);
          }}
          onUpdateUser={async u => {
            await db.updateUser(u);
            setUsers(users.map(old => old.id === u.id ? u : old));
          }}
          onDeleteUser={async id => {
            await db.deleteUser(id);
            setUsers(users.filter(u => u.id !== id));
          }}
        />
      );
      default: return <POS products={products} sales={sales} onCompleteSale={(items, received) => handleCompleteSale(items, received, 'SALE')} onReturnItem={handleReturnProduct} lang={language} mode="SALE" />;
    }
  };

  return (
    <Layout 
      user={user} 
      lang={language}
      onSetLang={setLanguage}
      currentView={currentView} 
      onNavigate={setCurrentView} 
      onLogout={handleLogout}
      notifCount={notifications.filter(n => !n.read).length}
    >
      {renderView()}
    </Layout>
  );
};

export default App;
