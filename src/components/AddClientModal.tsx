import React, { useState } from 'react';
import { Client } from '../types';
import { X, Check, Users } from 'lucide-react';
import { Language, getTranslation } from '../translations';

interface AddClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (newClient: Client) => void;
  language: Language;
}

export function AddClientModal({
  isOpen,
  onClose,
  onSave,
  language
}: AddClientModalProps) {
  const t = getTranslation(language);

  // Client form states
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('@');
  const [phone, setPhone] = useState('');
  const [type, setType] = useState<'individual' | 'wholesale'>('wholesale');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const cleanHandle = handle.startsWith('@') ? handle : `@${handle}`;
    const newClient: Client = {
      id: `client-${Date.now()}`,
      name: name.trim(),
      handle: cleanHandle.trim(),
      phone: phone.replace(/\D/g, '').trim(),
      type: type,
      company: type === 'wholesale' ? (company.trim() || `${name.trim()} Boutique`) : undefined,
      email: email.trim() || `${name.toLowerCase().replace(/\s+/g, '')}@example.com`
    };

    onSave(newClient);

    // Reset states
    setName('');
    setHandle('@');
    setPhone('');
    setCompany('');
    setEmail('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs select-none">
      <div className="bg-[#FAF9F5] rounded-3xl w-full max-w-md shadow-2xl border border-[#EBE8E0] overflow-hidden animate-fade-in scale-in">
        
        {/* Header */}
        <div className="p-6 md:p-7 border-b border-[#EAE7DF] flex justify-between items-center bg-white">
          <div>
            <span className="text-[9px] tracking-[0.25em] uppercase text-[#C48B58] font-black block mb-0.5">
              {language === 'sq' ? 'Krijoni një Partneritet të Ri' : 'Expand Creative Sales'}
            </span>
            <h3 className="font-serif text-lg font-black text-[#1A1A1A]">
              {language === 'sq' ? 'Regjistro Partner të Ri' : 'Register Boutique Partner'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#FAF9F5] border border-[#EAE7DF] flex items-center justify-center hover:bg-zinc-950 hover:text-white hover:border-black font-semibold text-sm transition-all cursor-pointer shadow-3xs"
          >
            ×
          </button>
        </div>

        {/* Body Form */}
        <form onSubmit={handleSubmit} className="p-6 md:p-7 space-y-5">
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]">
              {t.inputClientName}
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Bella Sposa Boutique"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-white border border-[#DCDAD2] rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-[#C48B58] focus:ring-1 focus:ring-[#C48B58]/30 transition-all shadow-3xs"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]">
              {t.inputClientHandle}
            </label>
            <input
              type="text"
              required
              placeholder="e.g. @bella_sposa"
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              className="w-full bg-white border border-[#DCDAD2] rounded-xl px-4 py-2.5 text-xs font-semibold font-mono focus:outline-none focus:border-[#C48B58] focus:ring-1 focus:ring-[#C48B58]/30 transition-all shadow-3xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]">
                {t.inputClientPhone}
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 355691234567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-white border border-[#DCDAD2] rounded-xl px-4 py-2.5 text-xs font-semibold font-mono focus:outline-none focus:border-[#C48B58] focus:ring-1 focus:ring-[#C48B58]/30 transition-all shadow-3xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]">
                {language === 'sq' ? 'Lloji i Klientit' : 'Partner Tier'}
              </label>
              <select
                value={type}
                onChange={(e) => {
                  setType(e.target.value as any);
                  if (e.target.value === 'individual') setCompany('');
                }}
                className="w-full bg-white border border-[#DCDAD2] rounded-xl px-4 py-2.5 text-xs font-bold text-[#1A1A1A] outline-none focus:outline-none focus:border-[#C48B58] focus:ring-1 focus:ring-[#C48B58]/30 transition-all shadow-3xs cursor-pointer"
              >
                <option value="wholesale">Wholesale (Salon)</option>
                <option value="individual">Individual (Retail)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]">
              {t.inputClientEmail}
            </label>
            <input
              type="email"
              placeholder="e.g. contact@bellasposa.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white border border-[#DCDAD2] rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-[#C48B58] focus:ring-1 focus:ring-[#C48B58]/30 transition-all shadow-3xs"
            />
          </div>

          {type === 'wholesale' && (
            <div className="space-y-1.5 animate-fade-in">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]">
                {t.inputClientCompany}
              </label>
              <input
                type="text"
                placeholder="e.g. Sposa LLC"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full bg-white border border-[#DCDAD2] rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-[#C48B58] focus:ring-1 focus:ring-[#C48B58]/30 transition-all shadow-3xs"
              />
            </div>
          )}

          {/* Action Footer */}
          <div className="flex justify-end space-x-3 pt-5 border-t border-[#EAE7DF]">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 border border-[#DCDAD2] hover:bg-zinc-50 rounded-xl text-[10px] font-extrabold uppercase tracking-widest text-[#1A1A1A] transition-colors cursor-pointer"
            >
              {t.cancelBtn}
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-zinc-950 hover:bg-black text-white rounded-xl text-[10px] font-extrabold uppercase tracking-widest flex items-center space-x-1.5 shadow-md transition-all duration-150 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>{t.saveClientBtn}</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
