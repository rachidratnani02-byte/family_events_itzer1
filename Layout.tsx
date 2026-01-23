
import React from 'react';
import { UserRole, Language } from '../types';
import { APP_NAME, TRANSLATIONS } from '../constants';

interface LayoutProps {
  user: { username: string; role: UserRole } | null;
  lang: Language;
  onSetLang: (l: Language) => void;
  currentView: string;
  onNavigate: (view: string) => void;
  onLogout: () => void;
  notifCount?: number;
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ user, lang, onSetLang, currentView, onNavigate, onLogout, notifCount = 0, children }) => {
  const t = TRANSLATIONS[lang];
  const isArabic = lang === 'AR';

  if (!user) return <>{children}</>;

  const menuItems = [
    { id: 'pos', label: t.pos, icon: '🛒', roles: [UserRole.ADMIN, UserRole.SELLER] },
    { id: 'rental_pos', label: t.rental_pos, icon: '🏠', roles: [UserRole.ADMIN, UserRole.SELLER] },
    { id: 'dashboard', label: t.dashboard, icon: '📊', roles: [UserRole.ADMIN] },
    { id: 'inventory', label: t.inventory, icon: '📦', roles: [UserRole.ADMIN] },
    { id: 'reports', label: t.reports, icon: '📝', roles: [UserRole.ADMIN, UserRole.SELLER] },
    { id: 'settings', label: t.settings, icon: '⚙️', roles: [UserRole.ADMIN] },
  ];

  const visibleMenuItems = menuItems.filter(item => item.roles.includes(user.role));

  return (
    <div className={`flex min-h-screen bg-white font-sans text-gray-900 ${isArabic ? 'flex-row-reverse text-right' : 'flex-row'}`}>
      {/* Sidebar */}
      <aside className={`w-64 bg-gray-50 border-r border-gray-100 hidden md:flex flex-col sticky top-0 h-screen ${isArabic ? 'border-l border-r-0' : 'border-r'}`}>
        <div className="p-8">
          <h1 className="text-xl font-serif font-bold text-gold-600 tracking-tight leading-tight">
            FAMILY_EVENTS<br/>_ITZER
          </h1>
        </div>
        
        <nav className="flex-1 px-4 space-y-2">
          {visibleMenuItems.map(item => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center px-4 py-3 rounded-xl transition-all ${isArabic ? 'flex-row-reverse' : 'flex-row'} ${
                currentView === item.id 
                  ? 'bg-gold-500 text-white shadow-lg shadow-gold-200' 
                  : 'text-gray-500 hover:bg-gold-50 hover:text-gold-600'
              }`}
            >
              <span className={`${isArabic ? 'ml-3' : 'mr-3'} text-lg`}>{item.icon}</span>
              <span className="font-medium">{item.label}</span>
              {item.id === 'settings' && user.role === UserRole.ADMIN && notifCount > 0 && (
                <span className={`flex h-2 w-2 rounded-full bg-red-500 ${isArabic ? 'mr-auto' : 'ml-auto'}`}></span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-100 space-y-4">
          <div className={`flex items-center px-4 py-3 bg-white rounded-xl border border-gray-100 ${isArabic ? 'flex-row-reverse' : 'flex-row'}`}>
            <div className={`w-8 h-8 rounded-full bg-gold-100 flex items-center justify-center text-gold-600 ${isArabic ? 'ml-3' : 'mr-3'}`}>
              {user.username[0].toUpperCase()}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-semibold truncate">{user.username}</p>
              <p className="text-xs text-gray-400 capitalize">{user.role.toLowerCase()}</p>
            </div>
          </div>
          
          <div className="flex gap-1 justify-center p-1 bg-gray-100 rounded-lg">
             {(['EN', 'FR', 'AR'] as Language[]).map(l => (
               <button 
                key={l}
                onClick={() => onSetLang(l)}
                className={`flex-1 py-1 text-[10px] font-bold rounded ${lang === l ? 'bg-white text-gold-600 shadow-sm' : 'text-gray-400'}`}
               >
                 {l}
               </button>
             ))}
          </div>

          <button 
            onClick={onLogout}
            className="w-full px-4 py-2 text-sm text-red-500 hover:bg-red-50 rounded-lg transition-colors flex items-center justify-center"
          >
            <span>{t.logout}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className={`h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6 md:px-10 shrink-0 ${isArabic ? 'flex-row-reverse' : 'flex-row'}`}>
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-semibold text-gray-800 capitalize">
              {visibleMenuItems.find(m => m.id === currentView)?.label || 'Overview'}
            </h2>
          </div>
          <div className="md:hidden">
            <h1 className="text-sm font-serif font-bold text-gold-600 uppercase tracking-widest">FAMILY_EVENTS_ITZER</h1>
          </div>
          <div className="flex items-center gap-6">
            {user.role === UserRole.ADMIN && (
              <button 
                onClick={() => onNavigate('settings')}
                className="relative p-2 text-gray-400 hover:text-gold-600 transition-colors"
              >
                <span className="text-xl">🔔</span>
                {notifCount > 0 && (
                  <span className="absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[8px] font-bold text-white ring-2 ring-white">
                    {notifCount}
                  </span>
                )}
              </button>
            )}
            <div className="text-xs text-gray-400">
              {new Date().toLocaleDateString(lang === 'AR' ? 'ar-SA' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-gray-50/30">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
