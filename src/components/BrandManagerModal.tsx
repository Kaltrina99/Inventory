import React, { useState } from 'react';
import { X, Plus, Trash2, Check, Shield } from 'lucide-react';
import { Language, getTranslation } from '../translations';

interface BrandManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  brands: string[];
  setBrands: React.Dispatch<React.SetStateAction<string[]>>;
  language: Language;
}

export function BrandManagerModal({
  isOpen,
  onClose,
  brands,
  setBrands,
  language
}: BrandManagerModalProps) {
  const t = getTranslation(language);
  const [newBrandName, setNewBrandName] = useState('');

  // State-controlled confirmation for bypassing iframe native confirm dialog blocks
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    actionText: string;
    onConfirm: () => void;
  } | null>(null);

  if (!isOpen) return null;

  const handleAddBrand = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newBrandName.trim();
    if (!cleanName) return;

    if (brands.some(b => b.toLowerCase() === cleanName.toLowerCase())) {
      alert(language === 'sq' ? 'Kjo markë ekziston tashmë!' : 'This designer brand is already registered!');
      return;
    }

    setBrands(prev => [...prev, cleanName]);
    setNewBrandName('');
  };

  const handleDeleteBrand = (brandToDelete: string) => {
    // Prevent deleting default brands if desired, but let's allow deleting after a warning
    const title = language === 'sq' ? 'Fshi Markën' : 'Remove House / Brand';
    const message = language === 'sq'
      ? `A jeni të sigurt që dëshironi të fshini markën "${brandToDelete}" nga regjistri?`
      : `Are you sure you want to remove the brand "${brandToDelete}" from your registered options?`;
    
    setConfirmModal({
      isOpen: true,
      title,
      message,
      actionText: language === 'sq' ? 'Fshij markën' : 'Remove Brand',
      onConfirm: () => {
        setBrands(prev => prev.filter(b => b !== brandToDelete));
      }
    });
  };

  return (
    <div className="fixed inset-0 bg-black/45 z-50 flex items-center justify-center p-4 backdrop-blur-xs select-none">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-fade-in animate-duration-150">
        
        {/* Header */}
        <div className="p-6 border-b border-[#E5E5E1] flex justify-between items-center bg-[#FAF9F6]">
          <div>
            <span className="text-xs tracking-widest uppercase text-amber-700 font-extrabold block mb-1">
              {language === 'sq' ? 'MARKAT E DIZAJNERËVE' : 'DESIGNER HOUSES'}
            </span>
            <h3 className="font-serif text-lg font-black text-[#1A1A1A]">
              {language === 'sq' ? 'Menaxho Markat' : 'Manage Designer Brands'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-[#E5E5E1] flex items-center justify-center hover:bg-zinc-300 font-mono text-xl font-bold transition-colors"
          >
            ×
          </button>
        </div>

        {/* Form to add brand */}
        <form onSubmit={handleAddBrand} className="p-6 border-b border-[#F0F0EE] bg-amber-50/20 space-y-3">
          <label className="block text-xs uppercase font-extrabold tracking-wider text-zinc-850">
            {language === 'sq' ? 'Shto Markë të Personalizuar' : 'Register New Brand Name'}
          </label>
          <div className="flex space-x-2">
            <input
              type="text"
              required
              placeholder="e.g. Milla Nova"
              value={newBrandName}
              onChange={(e) => setNewBrandName(e.target.value)}
              className="flex-1 bg-white border-2 border-zinc-200 rounded-lg px-3 py-2.5 text-sm focus:border-black focus:outline-none font-bold"
            />
            <button
              type="submit"
              className="px-5 py-2.5 bg-zinc-900 hover:bg-black text-white rounded-lg text-xs font-black uppercase tracking-wider flex items-center shrink-0 space-x-1"
            >
              <Plus className="w-4 h-4 text-white stroke-[2.5]" />
              <span>{language === 'sq' ? 'SHTO' : 'ADD'}</span>
            </button>
          </div>
        </form>

        {/* Existing Brands list */}
        <div className="p-6 space-y-4">
          <span className="block text-xs uppercase tracking-widest font-black text-[#1A1A1A] font-sans">
            {language === 'sq' ? 'Markat Aktive' : 'Registered Brand Options'} ({brands.length})
          </span>

          <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
            {brands.map((brand, idx) => (
              <div
                key={idx}
                className="p-3 bg-[#FAF9F6] border-2 border-zinc-200 rounded-xl flex justify-between items-center text-sm text-zinc-900 group shadow-xs"
              >
                <div className="flex items-center space-x-2.5">
                  <span className="w-2.5 h-2.5 bg-amber-700 rounded-full shrink-0" />
                  <span className="font-extrabold">{brand}</span>
                </div>

                <button
                  type="button"
                  onClick={() => handleDeleteBrand(brand)}
                  className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                  title={language === 'sq' ? 'Fshi Markën' : 'Remove Option'}
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[#F0F0EE] text-center">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 bg-zinc-150 hover:bg-zinc-200 rounded-xl text-xs font-extrabold text-zinc-800 uppercase tracking-wider transition-all border-2 border-zinc-200"
            >
              {language === 'sq' ? 'Mbyll Dritaren' : 'Close Details'}
            </button>
          </div>

        </div>

      </div>

      {/* STATE-CONTROLLED BILINGUAL CONFIRMATION DIALOG MODAL (Iframe sandbox compliant) */}
      {confirmModal && confirmModal.isOpen && (
        <div className="fixed inset-0 bg-black/55 z-[9999] flex items-center justify-center p-4 backdrop-blur-xs animate-fade-in select-none">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl p-6 space-y-4 border-2 border-zinc-200">
            <div className="flex items-center space-x-3 text-red-650">
              <span className="text-2xl">⚠️</span>
              <h4 className="font-serif text-sm font-bold text-zinc-900 uppercase tracking-wide">
                {confirmModal.title}
              </h4>
            </div>
            <p className="text-xs text-zinc-650 leading-relaxed font-bold">
              {confirmModal.message}
            </p>
            <div className="flex space-x-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="flex-1 py-3 bg-[#FAF9F6] hover:bg-zinc-100 text-zinc-800 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors border"
              >
                {language === 'sq' ? 'Anulo' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  confirmModal.onConfirm();
                  setConfirmModal(null);
                }}
                className="flex-1 py-3 bg-red-650 hover:bg-red-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-xs"
              >
                {confirmModal.actionText}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
