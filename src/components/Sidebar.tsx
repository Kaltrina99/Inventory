import React, { useState, useEffect } from 'react';
import { Layers, ShoppingBag, Users, Plus, Star, BarChart3, ChevronRight, Settings, Award, Database, X } from 'lucide-react';
import { Language, getTranslation } from '../translations';

interface SidebarProps {
  currentView: 'dashboard' | 'inventory' | 'sales' | 'crm' | 'brands';
  setCurrentView: (view: 'dashboard' | 'inventory' | 'sales' | 'crm' | 'brands') => void;
  onOpenAddDressModal: () => void;
  onOpenBrandManagerModal: () => void;
  onOpenDbSettingsModal: () => void;
  brands: string[];
  selectedBrand: string;
  setSelectedBrand: (brand: string) => void;
  totalProductsCount: number;
  language: Language;
  setLanguage: (lang: Language) => void;
  currentUser: { name: string; username: string; role: string } | null;
  onLogout: () => void;
  isOpenOnMobile?: boolean;
  onCloseMobile?: () => void;
}

export function Sidebar({
  currentView,
  setCurrentView,
  onOpenAddDressModal,
  onOpenBrandManagerModal,
  onOpenDbSettingsModal,
  brands,
  selectedBrand,
  setSelectedBrand,
  totalProductsCount,
  language,
  setLanguage,
  currentUser,
  onLogout,
  isOpenOnMobile = false,
  onCloseMobile
}: SidebarProps) {
  const t = getTranslation(language);
  const [dbStatus, setDbStatus] = useState<{ connected: boolean; provider: string }>({
    connected: false,
    provider: 'local_file'
  });

  // Check database availability without downloading every catalog record.
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch('/api/db/status');
        if (!res.ok) {
          throw new Error(`Database status check failed with status ${res.status}`);
        }
        const data = await res.json();
        setDbStatus({
          connected: !!data.connected,
          provider: data.provider || 'local_file'
        });
      } catch (err) {
        console.error('Sidebar database check failed:', err);
        setDbStatus({ connected: false, provider: 'local_file' });
      }
    };
    fetchStatus();
    const interval = setInterval(fetchStatus, 15000); // 15s checks
    return () => clearInterval(interval);
  }, []);

  const handleBrandClick = (brandName: string) => {
    setSelectedBrand(brandName);
    setCurrentView('inventory');
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <>
      {/* Mobile Back-drop overlay */}
      {isOpenOnMobile && (
        <div 
          onClick={onCloseMobile} 
          className="md:hidden fixed inset-0 bg-black/50 backdrop-blur-xs z-40 transition-opacity animate-fade-in"
        />
      )}

      <aside className={`
        fixed md:relative inset-y-0 left-0 w-64 bg-white border-r border-[#E5E5E1] flex flex-col h-full shrink-0 select-none z-50 transition-transform duration-300 md:translate-x-0
        ${isOpenOnMobile ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        
        {/* Brand Header & Mobile Close Button */}
        <div className="p-6 pb-4 flex items-start justify-between">
          <div>
            <h1 className="text-xl font-serif font-light tracking-[0.25em] text-[#1A1A1A] mb-1">
              {t.appName}
            </h1>
            <div className="flex items-center space-x-1">
              <Star className="w-2.5 h-2.5 text-[#C48B58] fill-[#C48B58]" />
              <p className="text-[9px] text-[#A1A19E] tracking-[0.25em] uppercase font-mono font-bold">
                {t.subtitle}
              </p>
            </div>
          </div>
          
          {/* Mobile close toggle */}
          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="md:hidden p-1.5 border border-zinc-200 hover:bg-zinc-100 rounded-full cursor-pointer transition-colors"
              aria-label="Close menu"
            >
              <X className="w-4 h-4 text-zinc-500" />
            </button>
          )}
        </div>

        {/* Main Navigation links */}
        <nav className="px-4 space-y-1.5 mt-2">
        {/* DASHBOARD TAB */}
        <button
          onClick={() => setCurrentView('dashboard')}
          className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-bold tracking-wide uppercase transition-all duration-150 cursor-pointer ${
            currentView === 'dashboard'
              ? 'bg-[#1A1A1A] text-white shadow-md scale-[1.01]'
              : 'text-[#5C5C58] hover:bg-[#F8F8F7] hover:text-[#1A1A1A] border border-transparent'
          }`}
        >
          <div className="flex items-center space-x-3">
            <BarChart3 className="w-4 h-4 text-[#C48B58]" />
            <span>{language === 'sq' ? 'Dashboard' : 'Dashboard'}</span>
          </div>
        </button>

        {/* INVENTORY TAB */}
        <button
          onClick={() => {
            setSelectedBrand('All');
            setCurrentView('inventory');
          }}
          className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-bold tracking-wide uppercase transition-all duration-150 cursor-pointer ${
            currentView === 'inventory' && selectedBrand === 'All'
              ? 'bg-[#1A1A1A] text-white shadow-md scale-[1.01]'
              : 'text-[#5C5C58] hover:bg-[#F8F8F7] hover:text-[#1A1A1A] border border-transparent'
          }`}
        >
          <div className="flex items-center space-x-3">
            <Layers className="w-4 h-4 text-[#C48B58]" />
            <span>{language === 'sq' ? 'Fustanet' : 'Dress Catalog'}</span>
          </div>
          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
            currentView === 'inventory' && selectedBrand === 'All' ? 'bg-[#C48B58] text-white' : 'bg-[#E5E5E1] text-[#1A1A1A]'
          }`}>
            {totalProductsCount}
          </span>
        </button>

        {/* SALES & ORDERS TAB */}
        <button
          onClick={() => setCurrentView('sales')}
          className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-bold tracking-wide uppercase transition-all duration-150 cursor-pointer ${
            currentView === 'sales'
              ? 'bg-[#1A1A1A] text-white shadow-md scale-[1.01]'
              : 'text-[#5C5C58] hover:bg-[#F8F8F7] hover:text-[#1A1A1A] border border-transparent'
          }`}
        >
          <div className="flex items-center space-x-3">
            <ShoppingBag className="w-4 h-4 text-[#C48B58]" />
            <span>{language === 'sq' ? 'Shitjet / Porositë' : 'Sales & Orders'}</span>
          </div>
        </button>

        {/* BRANDS & COLLECTIONS TAB */}
        <button
          onClick={() => setCurrentView('brands')}
          className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-bold tracking-wide uppercase transition-all duration-150 cursor-pointer ${
            currentView === 'brands'
              ? 'bg-[#1A1A1A] text-white shadow-md scale-[1.01]'
              : 'text-[#5C5C58] hover:bg-[#F8F8F7] hover:text-[#1A1A1A] border border-transparent'
          }`}
        >
          <div className="flex items-center space-x-3">
            <Award className="w-4 h-4 text-[#C48B58]" />
            <span>{language === 'sq' ? 'Markat / Koleksionet' : 'Brands & Collections'}</span>
          </div>
        </button>

        {/* WHOLESALE CRM TAB */}
        <button
          onClick={() => setCurrentView('crm')}
          className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-bold tracking-wide uppercase transition-all duration-150 cursor-pointer ${
            currentView === 'crm'
              ? 'bg-[#1A1A1A] text-white shadow-md scale-[1.01]'
              : 'text-[#5C5C58] hover:bg-[#F8F8F7] hover:text-[#1A1A1A] border border-transparent'
          }`}
        >
          <div className="flex items-center space-x-3">
            <Users className="w-4 h-4 text-[#C48B58]" />
            <span>{language === 'sq' ? 'Klientët (CRM)' : 'CRM / Customers'}</span>
          </div>
        </button>


      </nav>

      {/* DESIGNER BRAND LIST - Dynamic Brand Filter */}
      <div className="flex-1 px-4 mt-4 overflow-y-auto font-sans">
        <div className="flex items-center justify-between border-b pb-2 mb-2 px-2 border-[#E5E5E1]">
          <span className="text-[9px] uppercase tracking-wider text-[#70706B] font-bold">
            {language === 'sq' ? 'Filtro sipas Markës' : 'FILTER BY BRAND'}
          </span>
          <button
            onClick={onOpenBrandManagerModal}
            className="text-[10px] text-[#C48B58] hover:text-amber-805 font-bold tracking-tight uppercase cursor-pointer flex items-center space-x-1"
            title={language === 'sq' ? 'Menaxhimi i Markave' : 'Manage Brands List'}
          >
            <span>⚙️ {language === 'sq' ? 'Ndrysho' : 'Edit'}</span>
          </button>
        </div>

        <div className="space-y-1 max-h-[120px] overflow-y-auto pr-1">
          {brands.map((brandName, idx) => {
            const isBrandActive = currentView === 'inventory' && selectedBrand === brandName;
            return (
              <button
                key={idx}
                onClick={() => handleBrandClick(brandName)}
                className={`w-full text-left px-3 py-1.5 rounded-lg text-[11px] transition-colors flex items-center justify-between cursor-pointer ${
                  isBrandActive
                    ? 'bg-amber-100/80 text-amber-950 font-bold border-l-4 border-[#C48B58]'
                    : 'text-[#5C5C58] hover:bg-zinc-100 hover:text-black font-semibold'
                }`}
              >
                <span className="truncate">{brandName}</span>
                {isBrandActive && <ChevronRight className="w-2.5 h-2.5 shrink-0 text-amber-900" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* DB Engine connection state badge indicator */}
      <div 
        onClick={onOpenDbSettingsModal}
        className="px-4 py-2 mx-4 mb-2 bg-[#FAF9F6] border border-zinc-200 hover:border-amber-600 rounded-xl flex items-center space-x-2.5 text-left shrink-0 font-sans transition-all duration-150 cursor-pointer group"
        title={language === 'sq' ? 'Cilësimet e Koneksionit SQL' : 'Configure SQL Server Link'}
      >
        <div className="relative">
          <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-[10px] text-white transition-colors ${
            dbStatus.connected ? 'bg-emerald-600 group-hover:bg-emerald-700' : 'bg-zinc-400 group-hover:bg-zinc-500'
          }`}>
            <Database className="w-3.5 h-3.5" />
          </div>
        </div>
        <div className="min-w-0 flex-1 text-[10px]">
          {dbStatus.connected ? (
            <>
              <p className="font-extrabold text-emerald-700 uppercase tracking-widest text-[8px] flex items-center space-x-1">
                <span className="w-1.5 h-1.5 bg-emerald-505 rounded-full animate-pulse"></span>
                <span>{language === 'sq' ? 'SQL Server' : 'SQL Connected'}</span>
              </p>
              <p className="font-semibold text-zinc-800 truncate leading-none mt-1 flex items-center justify-between">
                <span>MS SQL Server</span>
                <span className="text-[10px] opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all text-[#C48B58]">⚙️</span>
              </p>
            </>
          ) : (
            <>
              <p className="font-extrabold text-amber-700 uppercase tracking-widest text-[8px]">{language === 'sq' ? 'Mënyra Lokale' : 'Local Archive State'}</p>
              <p className="font-bold text-zinc-500 leading-none mt-1 truncate flex items-center justify-between">
                <span>{language === 'sq' ? 'Skedar rezerve' : 'Local Sandbox File'}</span>
                <span className="text-[10px] text-zinc-400 opacity-60 group-hover:opacity-100 group-hover:text-[#C48B58] transition-all">⚙️</span>
              </p>
            </>
          )}
        </div>
      </div>

      {/* Language Toggle section */}
      <div className="p-4 bg-[#FAF9F6] border-t border-zinc-200/60 flex flex-col space-y-1.5 shrink-0">
        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={() => setLanguage('en')}
            className={`py-1.5 px-1 rounded-lg font-bold text-[10px] uppercase flex items-center justify-center space-x-1 transition-all cursor-pointer ${
              language === 'en'
                ? 'bg-[#1A1A1A] text-white shadow-sm ring-1 ring-zinc-950'
                : 'bg-white text-zinc-600 hover:text-black hover:bg-zinc-100 border'
            }`}
          >
            <span>🇬🇧</span>
            <span>English</span>
          </button>
          <button
            onClick={() => setLanguage('sq')}
            className={`py-1.5 px-1 rounded-lg font-bold text-[10px] uppercase flex items-center justify-center space-x-1 transition-all cursor-pointer ${
              language === 'sq'
                ? 'bg-[#1A1A1A] text-white shadow-sm ring-1 ring-zinc-950'
                : 'bg-white text-zinc-600 hover:text-black hover:bg-zinc-100 border'
            }`}
          >
            <span>🇦🇱</span>
            <span>Shqip</span>
          </button>
        </div>
      </div>

      {/* Quick Action Button */}
      <div className="p-4 border-t border-[#E5E5E1] bg-white shrink-0">
        <button
          onClick={onOpenAddDressModal}
          className="w-full flex items-center justify-center space-x-2 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold text-xs tracking-wider uppercase shadow-md transition-all duration-150 active:scale-[0.98] cursor-pointer"
        >
          <Plus className="w-4 h-4 text-white stroke-[2.5]" />
          <span>{language === 'sq' ? 'SHTO FUSTAN TË RI' : 'ADD NEW STYLE'}</span>
        </button>
      </div>
    </aside>
    </>
  );
}
