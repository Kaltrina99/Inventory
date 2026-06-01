import React, { useState } from 'react';
import { Language } from '../translations';

interface GoogleLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: { name: string; email: string; avatar: string }) => void;
  language: Language;
}

export function GoogleLoginModal({
  isOpen,
  onClose,
  onSuccess,
  language
}: GoogleLoginModalProps) {
  const [emailInput, setEmailInput] = useState('kaltrina99a@gmail.com');
  const [nameInput, setNameInput] = useState('Kaltrina');
  const [step, setStep] = useState<'intro' | 'fields'>('intro');

  if (!isOpen) return null;

  const handleQuickLogin = () => {
    onSuccess({
      name: 'Kaltrina',
      email: 'kaltrina99a@gmail.com',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop'
    });
    onClose();
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;
    onSuccess({
      name: nameInput.trim() || emailInput.split('@')[0],
      email: emailInput.trim(),
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop'
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/55 z-[9999] flex items-center justify-center p-4 backdrop-blur-3xl animate-fade-in select-none">
      <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl flex flex-col font-sans border border-zinc-100 p-8 space-y-6">
        
        {/* Google Logo */}
        <div className="flex flex-col items-center justify-center space-y-3.5 text-center">
          <svg className="w-10 h-10" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22-.03-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          
          <div>
            <h3 className="text-[#202124] text-xl font-bold tracking-tight">
              {language === 'sq' ? 'Konekohesh me Google' : 'Sign in with Google'}
            </h3>
            <p className="text-zinc-650 text-xs mt-1">
              {language === 'sq' ? 'për të shkuar tek Aurelia Pos Executive' : 'to continue to Aurelia Pos Executive'}
            </p>
          </div>
        </div>

        {step === 'intro' ? (
          <div className="space-y-4">
            {/* Preferred Account (from metadata - kaltrina99a@gmail.com) */}
            <button
              type="button"
              onClick={handleQuickLogin}
              className="w-full flex items-center p-3.5 border border-zinc-200 rounded-xl hover:bg-zinc-50 transition-all text-left group"
            >
              <div className="w-10 h-10 rounded-full bg-amber-600 text-amber-100 flex items-center justify-center font-bold text-sm tracking-wider mr-3">
                K
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-black text-zinc-900 truncate">Kaltrina</p>
                <p className="text-[10px] font-semibold text-zinc-650 truncate">kaltrina99a@gmail.com</p>
              </div>
              <span className="text-[10px] text-amber-800 font-extrabold group-hover:underline uppercase shrink-0">
                {language === 'sq' ? 'Kliko' : 'Click'}
              </span>
            </button>

            {/* Custom Account toggle */}
            <button
              onClick={() => setStep('fields')}
              className="w-full text-center py-2 text-xs font-bold text-blue-600 hover:text-blue-700 uppercase tracking-wider block"
            >
              {language === 'sq' ? 'Përdor një llogari tjetër' : 'Use another account'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleCustomSubmit} className="space-y-4">
            <div>
              <label className="block text-[9px] uppercase tracking-wider font-bold text-zinc-700 mb-1">
                {language === 'sq' ? 'Emri i Përdoruesit' : 'Your Name'}
              </label>
              <input
                type="text"
                required
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full border-2 border-zinc-200 rounded-xl px-3 py-2 text-xs focus:border-blue-600 focus:outline-none font-bold"
                placeholder="e.g. Kaltrina"
              />
            </div>

            <div>
              <label className="block text-[9px] uppercase tracking-wider font-bold text-zinc-700 mb-1">
                {language === 'sq' ? 'Adresa Email i Google' : 'Google Email Address'}
              </label>
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full border-2 border-zinc-200 rounded-xl px-3 py-2 text-xs focus:border-blue-600 focus:outline-none font-mono font-bold"
                placeholder="e.g. user@gmail.com"
              />
            </div>

            <div className="flex space-x-2 pt-2.5">
              <button
                type="button"
                onClick={() => setStep('intro')}
                className="flex-1 py-2.5 border border-zinc-200 hover:bg-zinc-50 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors"
              >
                {language === 'sq' ? 'Prapa' : 'Back'}
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 bg-zinc-900 hover:bg-black text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-md"
              >
                {language === 'sq' ? 'Hyr tani' : 'Sign In Now'}
              </button>
            </div>
          </form>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-zinc-150 text-[10px] text-zinc-500 font-medium">
          <span>{language === 'sq' ? 'Sistemi i Sigurisë Google' : 'Google One-Tap Secure'}</span>
          <button onClick={onClose} className="hover:underline hover:text-black">
            {language === 'sq' ? 'Mbyll' : 'Cancel'}
          </button>
        </div>

      </div>
    </div>
  );
}
