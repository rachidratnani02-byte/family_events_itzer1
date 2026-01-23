
import React, { useState } from 'react';
import { User, UserRole, ActivityLog, Language, AppNotification, NotificationType } from '../types';
import { TRANSLATIONS } from '../constants';

interface SettingsProps {
  lang: Language;
  users: User[];
  logs: ActivityLog[];
  notifications: AppNotification[];
  onMarkNotifRead: (id: string) => void;
  onClearNotifs: () => void;
  onApproveUser: (id: string) => void;
  onRejectUser: (id: string) => void;
  adminSecret: string;
  setAdminSecret: (s: string) => void;
  onAddUser: (u: Omit<User, 'id'>) => void;
  onUpdateUser: (u: User) => void;
  onDeleteUser: (id: string) => void;
}

const Settings: React.FC<SettingsProps> = ({ 
  lang, users, logs, notifications, onMarkNotifRead, onClearNotifs, 
  onApproveUser, onRejectUser, adminSecret, setAdminSecret, 
  onAddUser, onUpdateUser, onDeleteUser 
}) => {
  const t = TRANSLATIONS[lang];
  const isArabic = lang === 'AR';
  const [activeTab, setActiveTab] = useState<'users' | 'notifications' | 'security' | 'logs'>('notifications');
  const [showUserModal, setShowUserModal] = useState(false);
  const [newUser, setNewUser] = useState({ username: '', password: '', role: UserRole.SELLER, active: true });
  const [newSecret, setNewSecret] = useState(adminSecret);

  const handleAddUser = () => {
    if (newUser.username.trim() && newUser.password.trim()) {
      onAddUser(newUser);
      setShowUserModal(false);
      setNewUser({ username: '', password: '', role: UserRole.SELLER, active: true });
    }
  };

  const handleUpdateSecret = () => {
    if (newSecret.trim()) {
      setAdminSecret(newSecret);
      alert(isArabic ? "تم تحديث الرمز السري بنجاح!" : "Manager secret code updated successfully!");
    }
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.select();
  };

  return (
    <div className={`space-y-8 max-w-5xl mx-auto ${isArabic ? 'text-right' : 'text-left'}`}>
      <div className={`flex gap-2 bg-gray-50 p-1.5 rounded-2xl w-fit border border-gray-100 shadow-sm ${isArabic ? 'flex-row-reverse' : 'flex-row'}`}>
        <button onClick={() => setActiveTab('notifications')} className={`px-6 py-3 rounded-xl text-sm font-bold transition-all relative ${activeTab === 'notifications' ? 'bg-white shadow-md text-gold-600' : 'text-gray-400'}`}>
          {t.notifications}
          {notifications.some(n => !n.read) && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>}
        </button>
        <button onClick={() => setActiveTab('users')} className={`px-6 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'users' ? 'bg-white shadow-md text-gold-600' : 'text-gray-400'}`}>Staff</button>
        <button onClick={() => setActiveTab('security')} className={`px-6 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'security' ? 'bg-white shadow-md text-gold-600' : 'text-gray-400'}`}>Security</button>
        <button onClick={() => setActiveTab('logs')} className={`px-6 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'logs' ? 'bg-white shadow-md text-gold-600' : 'text-gray-400'}`}>Logs</button>
      </div>

      {activeTab === 'notifications' && (
        <div className="space-y-6 animate-in fade-in">
          <div className={`flex justify-between items-center ${isArabic ? 'flex-row-reverse' : ''}`}>
            <div>
              <h3 className="text-2xl font-serif font-bold text-gray-900">{t.notifications}</h3>
              <p className="text-gray-500 text-sm">{isArabic ? 'طلبات التسجيل وتقارير الاسترجاع' : 'Registration requests and refund reports'}</p>
            </div>
            {notifications.length > 0 && (
              <button onClick={onClearNotifs} className="text-xs font-bold text-gray-400 hover:text-red-500 uppercase tracking-widest">
                {isArabic ? 'مسح الكل' : 'Clear All'}
              </button>
            )}
          </div>

          <div className="space-y-4">
            {notifications.length === 0 ? (
              <div className="bg-white p-20 rounded-[32px] border border-dashed border-gray-200 flex flex-col items-center text-gray-400 italic">
                <span className="text-4xl mb-4">📭</span>
                {t.no_notifications}
              </div>
            ) : notifications.map(notif => (
              <div 
                key={notif.id} 
                onClick={() => onMarkNotifRead(notif.id)}
                className={`bg-white p-6 rounded-[28px] border transition-all relative overflow-hidden group ${
                  notif.read ? 'border-gray-50 bg-gray-50/30 opacity-70' : 'border-gold-100 shadow-xl shadow-gold-50 bg-white'
                } ${isArabic ? 'text-right' : 'text-left'}`}
              >
                {!notif.read && <div className="absolute top-0 bottom-0 left-0 w-1 bg-gold-500"></div>}
                
                <div className={`flex items-start gap-4 ${isArabic ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shrink-0 ${
                    notif.type === NotificationType.REGISTRATION ? 'bg-blue-50 text-blue-500' : 'bg-red-50 text-red-500'
                  }`}>
                    {notif.type === NotificationType.REGISTRATION ? '👤' : '🔄'}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className={`flex justify-between items-start mb-1 ${isArabic ? 'flex-row-reverse' : ''}`}>
                      <h4 className="font-bold text-gray-900">{notif.title}</h4>
                      <span className="text-[10px] font-medium text-gray-400">{new Date(notif.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <p className="text-sm text-gray-600 mb-4">{notif.message}</p>
                    
                    {notif.type === NotificationType.REGISTRATION && !notif.read && (
                      <div className={`flex gap-3 pt-2 ${isArabic ? 'flex-row-reverse' : ''}`}>
                        <button 
                          onClick={(e) => { e.stopPropagation(); onApproveUser(notif.data.userId); }}
                          className="px-6 py-2 bg-green-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-green-100 hover:bg-green-600 active:scale-95 transition-all"
                        >
                          {t.approve}
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); onRejectUser(notif.data.userId); }}
                          className="px-6 py-2 border border-gray-200 text-gray-400 rounded-xl text-xs font-bold hover:bg-red-50 hover:text-red-500 hover:border-red-100 transition-all"
                        >
                          {t.reject}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="space-y-8 animate-in fade-in">
          <div className={`flex justify-between items-end ${isArabic ? 'flex-row-reverse' : 'flex-row'}`}>
            <div>
              <h3 className="text-3xl font-serif font-bold text-gray-900">{isArabic ? 'إدارة الموظفين' : 'Staff Management'}</h3>
              <p className="text-gray-500 text-sm">Control access roles and account status</p>
            </div>
            <button onClick={() => setShowUserModal(true)} className="px-8 py-4 bg-gold-500 text-white rounded-2xl font-bold shadow-xl shadow-gold-100 hover:bg-gold-600 transition-all active:scale-95">+ {isArabic ? 'إنشاء حساب' : 'Create'}</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {users.map(u => (
              <div key={u.id} className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm flex flex-col items-center hover:shadow-md transition-shadow">
                <div className="w-16 h-16 rounded-3xl bg-gold-50 text-gold-600 flex items-center justify-center text-2xl font-bold mb-4">{u.username[0].toUpperCase()}</div>
                <h4 className="font-bold text-lg">{u.username}</h4>
                <div className="flex gap-2 items-center mb-4">
                    <p className="text-xs font-bold text-gold-500 uppercase tracking-widest">{u.role}</p>
                    {!u.isApproved && <span className="text-[8px] bg-red-50 text-red-500 px-2 py-0.5 rounded font-black uppercase">{isArabic ? 'قيد الانتظار' : 'Pending'}</span>}
                </div>
                <button onClick={() => onUpdateUser({...u, active: !u.active})} className={`w-full py-2 text-xs font-bold rounded-xl border ${u.active ? 'bg-green-50 text-green-600 border-green-100' : 'bg-red-50 text-red-500 border-red-100'}`}>
                  {u.active ? 'Active' : 'Disabled'}
                </button>
                <button onClick={() => onDeleteUser(u.id)} className="mt-4 text-[10px] text-gray-300 hover:text-red-500 font-bold uppercase transition-colors">Delete Account</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'security' && (
        <div className="bg-white p-10 rounded-[32px] border border-gray-100 shadow-xl max-w-md mx-auto animate-in fade-in">
          <h3 className="text-2xl font-serif font-bold mb-6">{t.secret_code}</h3>
          <p className="text-sm text-gray-500 mb-8">This code is required for creating new Manager accounts. Keep it secure.</p>
          <div className="space-y-6">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase mb-2 block">{t.secret_code}</label>
              <input
                type="text"
                className="w-full px-5 py-4 rounded-2xl border border-gray-200 bg-white outline-none focus:ring-4 focus:ring-gold-50 shadow-sm font-mono text-center text-lg"
                value={newSecret}
                onChange={e => setNewSecret(e.target.value)}
                onFocus={handleFocus}
              />
            </div>
            <button onClick={handleUpdateSecret} className="w-full py-4 bg-gold-500 text-white rounded-2xl font-bold shadow-lg hover:bg-gold-600 transition-all">{t.save}</button>
          </div>
        </div>
      )}

      {activeTab === 'logs' && (
        <div className="bg-white rounded-[32px] border border-gray-100 shadow-xl overflow-hidden animate-in fade-in">
          <div className="p-8 border-b border-gray-50 font-bold text-gray-900">System Activity</div>
          <div className="divide-y divide-gray-50 max-h-[500px] overflow-y-auto">
            {logs.length === 0 ? (
                <div className="p-20 text-center text-gray-300 italic">No activity logs recorded.</div>
            ) : logs.map(log => (
              <div key={log.id} className="p-6 flex justify-between items-center">
                <div>
                  <p className="text-sm font-bold text-gray-900">{log.action}</p>
                  <p className="text-xs text-gray-400">@{log.username}</p>
                </div>
                <div className="text-right text-[10px] text-gray-400">
                  {new Date(log.timestamp).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showUserModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-[32px] shadow-2xl p-10 animate-in zoom-in-95">
            <h3 className="text-2xl font-serif font-bold mb-8">New Account</h3>
            <div className="space-y-6">
              <input className="w-full px-5 py-4 rounded-2xl border border-gray-200 bg-white shadow-sm" placeholder="Username" value={newUser.username} onChange={e => setNewUser({...newUser, username: e.target.value})} onFocus={handleFocus} />
              <input className="w-full px-5 py-4 rounded-2xl border border-gray-200 bg-white shadow-sm" type="password" placeholder="Password" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} onFocus={handleFocus} />
              <select className="w-full px-5 py-4 rounded-2xl border border-gray-200 bg-white shadow-sm" value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value as UserRole})}>
                <option value={UserRole.SELLER}>Seller</option>
                <option value={UserRole.ADMIN}>Manager</option>
              </select>
              <div className="flex gap-4 pt-4">
                <button onClick={() => setShowUserModal(false)} className="flex-1 py-4 border rounded-2xl font-bold text-gray-400 hover:bg-gray-50">Cancel</button>
                <button onClick={handleAddUser} className="flex-1 py-4 bg-gold-500 text-white rounded-2xl font-bold shadow-lg shadow-gold-100 hover:bg-gold-600">Create</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
