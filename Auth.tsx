
import React, { useState } from 'react';
import { UserRole, Language } from '../types';
import { TRANSLATIONS } from '../constants';

interface AuthProps {
  onLogin: (u: string, p: string, r: UserRole) => void;
  onRegister: (u: string, p: string, r: UserRole, s?: string) => void;
  onSetLang: (l: Language) => void;
  error?: string | null;
  lang: Language;
}

const Auth: React.FC<AuthProps> = ({ onLogin, onRegister, onSetLang, error, lang }) => {
  const t = TRANSLATIONS[lang];
  const isArabic = lang === 'AR';
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.SELLER);
  const [secret, setSecret] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      onLogin(username, password, role);
    } else {
      onRegister(username, password, role, secret);
    }
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.select();
  };

  return (
    <div className={`min-h-screen w-full flex bg-white font-sans ${isArabic ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Decorative Side */}
      <div className="hidden lg:flex w-1/2 gold-gradient flex-col items-center justify-center p-20 text-white relative">
        <div className="max-w-md space-y-8 text-center">
          <h1 className="text-6xl font-serif font-bold tracking-tight mb-4">FAMILY_EVENTS<br/>_ITZER</h1>
          <div className="w-24 h-1 bg-white/30 mx-auto mb-8 rounded-full"></div>
          <p className="text-xl font-light opacity-90 leading-relaxed italic">
            "Elegance is the only beauty that never fades."
          </p>
        </div>
      </div>

      {/* Form Side */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white overflow-y-auto relative">
        {/* Language Switcher for Auth */}
        <div className={`absolute top-8 ${isArabic ? 'left-8' : 'right-8'} flex gap-1 p-1 bg-gray-50 rounded-xl border border-gray-100`}>
          {(['EN', 'FR', 'AR'] as Language[]).map(l => (
            <button 
              key={l}
              onClick={() => onSetLang(l)}
              className={`px-3 py-1.5 text-[10px] font-bold rounded-lg transition-all ${lang === l ? 'bg-white text-gold-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
            >
              {l}
            </button>
          ))}
        </div>

        <div className="w-full max-w-sm space-y-8 py-10">
          <div className="text-center lg:hidden">
            <h1 className="text-3xl font-serif font-bold text-gold-600 mb-2">FAMILY_EVENTS_ITZER</h1>
          </div>
          
          <div className={`space-y-2 text-center ${isArabic ? 'lg:text-right' : 'lg:text-left'}`}>
            <h2 className="text-4xl font-bold text-gray-900 tracking-tight">{isLogin ? t.welcome : (isArabic ? 'إنشاء حساب' : 'Join the team')}</h2>
            <p className="text-gray-400 font-medium">{isArabic ? 'يرجى إدخال بياناتك للمتابعة.' : 'Please enter your details to continue.'}</p>
          </div>

          {error && (
            <div className={`bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-2xl text-sm font-bold animate-in fade-in slide-in-from-top-2 flex items-center gap-3 ${isArabic ? 'flex-row-reverse' : ''}`}>
              <span className="text-lg">⚠️</span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-5">
              <div className={isArabic ? 'text-right' : 'text-left'}>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block ml-1">{isArabic ? 'اسم المستخدم' : 'Staff Username'}</label>
                <input
                  required
                  type="text"
                  placeholder={isArabic ? 'الاسم هنا' : 'Enter username'}
                  className={`w-full px-5 py-4 rounded-2xl bg-white border border-gray-200 focus:border-gold-500 focus:ring-4 focus:ring-gold-50 outline-none transition-all shadow-sm ${isArabic ? 'text-right' : 'text-left'}`}
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  onFocus={handleFocus}
                />
              </div>

              <div className={isArabic ? 'text-right' : 'text-left'}>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block ml-1">{isArabic ? 'كلمة السر' : 'Password'}</label>
                <input
                  required
                  type="password"
                  placeholder="••••••••"
                  className={`w-full px-5 py-4 rounded-2xl bg-white border border-gray-200 focus:border-gold-500 focus:ring-4 focus:ring-gold-50 outline-none transition-all shadow-sm ${isArabic ? 'text-right' : 'text-left'}`}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  onFocus={handleFocus}
                />
              </div>

              <div className={isArabic ? 'text-right' : 'text-left'}>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block ml-1">{isArabic ? 'نوع الصلاحية' : 'Access Role'}</label>
                <div className={`grid grid-cols-2 gap-3 p-1.5 bg-gray-50 rounded-2xl border border-gray-100 ${isArabic ? 'flex-row-reverse' : ''}`}>
                  <button
                    type="button"
                    onClick={() => setRole(UserRole.SELLER)}
                    className={`py-3 rounded-xl text-sm font-bold transition-all ${role === UserRole.SELLER ? 'bg-white text-gold-600 shadow-md ring-1 ring-gray-100' : 'text-gray-400'}`}
                  >
                    {isArabic ? 'بائع' : 'Seller'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole(UserRole.ADMIN)}
                    className={`py-3 rounded-xl text-sm font-bold transition-all ${role === UserRole.ADMIN ? 'bg-white text-gold-600 shadow-md ring-1 ring-gray-100' : 'text-gray-400'}`}
                  >
                    {isArabic ? 'مدير' : 'Admin'}
                  </button>
                </div>
              </div>

              {!isLogin && role === UserRole.ADMIN && (
                <div className="animate-in fade-in slide-in-from-top-2 text-right">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block ml-1">{t.secret_code}</label>
                  <input
                    required
                    type="password"
                    placeholder={isArabic ? 'الرمز السري الخاص بالمدير' : 'Enter admin code'}
                    className={`w-full px-5 py-4 rounded-2xl bg-white border border-gold-200 focus:border-gold-500 focus:ring-4 focus:ring-gold-50 outline-none transition-all shadow-sm ${isArabic ? 'text-right' : 'text-left'}`}
                    value={secret}
                    onChange={e => setSecret(e.target.value)}
                    onFocus={handleFocus}
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-5 rounded-2xl bg-gold-500 text-white font-bold text-lg shadow-xl shadow-gold-100 hover:bg-gold-600 active:scale-[0.98] transition-all"
            >
              {isLogin ? (isArabic ? 'تسجيل الدخول' : 'Sign In') : (isArabic ? 'إنشاء حساب' : 'Create Account')}
            </button>
          </form>

          <div className="text-center pt-2 space-y-8">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-sm font-semibold text-gray-500 hover:text-gold-600 transition-colors"
            >
              {isLogin 
                ? (isArabic ? "ليس لديك حساب؟ سجل هنا" : "Don't have an account? Register") 
                : (isArabic ? "لديك حساب بالفعل؟ ادخل هنا" : "Already have an account? Login")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
