import React from 'react';
import { Search, TrendingUp, LogOut, User, Menu } from 'lucide-react';
import { Dress, Sale } from '../types';
import { Language, getTranslation } from '../translations';

interface HeaderProps {
  searchTerm: string;
  setSearchTerm: (val: string) => void;
  dresses: Dress[];
  sales: Sale[];
  language: Language;
  setLanguage: (lang: Language) => void;
  currentUser: { name: string; username: string; role: string } | null;
  onLogout: () => void;
  onToggleSidebar?: () => void;
}

export function Header({
  searchTerm,
  setSearchTerm,
  dresses,
  sales,
  language,
  setLanguage,
  currentUser,
  onLogout,
  onToggleSidebar,
}: HeaderProps) {
  const t = getTranslation(language);

  // Compute stats for header
  const lowStockCount = dresses.filter(d => d.status === 'Low Stock').length;
  const outOfStockCount = dresses.filter(d => d.status === 'Out of Stock').length;
  const pendingOrders = sales.filter(s => s.status === 'Reserved' || s.status === 'Pending Dispatch').length;
  
  const [dropdownOpen, setDropdownOpen] = React.useState(false);

  const getInitials = (name: string) => {
    return name ? name.charAt(0).toUpperCase() : 'A';
  };

  return (
    <header className="h-24 bg-white border-b border-[#E5E5E1] flex items-center justify-between px-4 md:px-10 shrink-0 select-none">
      
      {/* Left side matching search and mobile menu */}
      <div className="flex items-center space-x-3 flex-1 min-w-0 mr-4 md:mr-0">
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="md:hidden p-2 border border-zinc-200 hover:bg-zinc-100 rounded-xl transition-all cursor-pointer shrink-0"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5 text-zinc-700" />
          </button>
        )}

        {/* Search Input Box */}
        <div className="relative w-full max-w-xs md:max-w-sm lg:max-w-md group">
          <span className="absolute left-4 md:left-5 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-black transition-colors duration-200">
            <Search className="w-5 h-5 stroke-[2.5]" />
          </span>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full bg-[#FAF9F6] border-2 border-zinc-200/80 rounded-full pl-11 md:pl-13 pr-4 md:pr-6 py-2.5 md:py-3 text-xs text-[#1A1A1A] font-bold focus:outline-none focus:ring-2 focus:ring-black focus:border-black placeholder-[#A1A19E] transition-all duration-200"
          />
        </div>
      </div>

      {/* Stats, Language Selector, and Profile Indicators */}
      <div className="flex items-center space-x-4 md:space-x-6">
        
        {/* Languages Selection Panel */}
        <div className="flex items-center space-x-1 p-1 bg-[#FAF9F6] border-2 border-[#E5E5E1] rounded-full text-xs font-bold">
          <button
            onClick={() => setLanguage('en')}
            className={`px-3 py-1.5 rounded-full text-[10px] font-bold tracking-wider uppercase transition-all whitespace-nowrap ${
              language === 'en'
                ? 'bg-zinc-900 text-white shadow-md'
                : 'text-[#5C5C58] hover:text-black'
            }`}
            title="English"
          >
            🇬🇧 EN
          </button>
          <button
            onClick={() => setLanguage('sq')}
            className={`px-3 py-1.5 rounded-full text-[10px] font-bold tracking-wider uppercase transition-all whitespace-nowrap ${
              language === 'sq'
                ? 'bg-zinc-900 text-white shadow-md'
                : 'text-[#5C5C58] hover:text-black'
            }`}
            title="Shqip"
          >
            🇦🇱 SQ
          </button>
        </div>

        {/* Dynamic Boutique Stats Grid */}
        <div className="hidden xl:flex items-center space-x-5 text-sm">
          <div className="text-right border-r border-[#E5E5E1] pr-5">
            <p className="text-[11px] text-[#70706B] uppercase tracking-wider font-bold">{t.systemStatus}</p>
            <div className="flex items-center space-x-1.5 justify-end mt-1 text-[#C48B58] font-bold">
              <TrendingUp className="w-4 h-4 text-amber-600" />
              <span className="text-sm text-zinc-900">{pendingOrders} {t.pendingOrdersValue}</span>
            </div>
          </div>
          
          <div className="text-right">
            <p className="text-[11px] text-[#70706B] uppercase tracking-wider font-bold">{t.stockAlerts}</p>
            <p className="text-sm font-bold text-red-650 mt-1">
              {lowStockCount > 0 ? `${lowStockCount} ${t.stylesLow}` : t.stockOptimal}
              {outOfStockCount > 0 && ` • ${outOfStockCount} ${t.emptyStock}`}
            </p>
          </div>
        </div>

        {/* Personnel Custom Profile & Logout Trigger */}
        <div className="relative pl-3 border-l border-zinc-200">
          {currentUser ? (
            <div className="flex items-center space-x-3.5 cursor-pointer" onClick={() => setDropdownOpen(!dropdownOpen)}>
              <div className="relative">
                <div className="w-11 h-11 rounded-full border-2 border-[#C48B58] flex items-center justify-center font-bold bg-[#A37B53] text-white shadow-inner transform hover:scale-105 transition-transform">
                  {getInitials(currentUser.name)}
                </div>
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-semibold bg-emerald-500 rounded-full border-2 border-white"></span>
              </div>
              <div className="hidden sm:block text-left select-none">
                <p className="text-xs font-black text-[#1A1A1A] leading-tight flex items-center space-x-1">
                  <span>{currentUser.name}</span>
                  <svg className="w-2.5 h-2.5 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                  </svg>
                </p>
                <p className="text-[9px] text-[#70706B] font-semibold leading-none uppercase mt-0.5 tracking-wider">{currentUser.role}</p>
              </div>

              {/* Personnel Dropdown */}
              {dropdownOpen && (
                <div className="absolute right-0 top-13 bg-white border border-[#E5E5E1] rounded-xl shadow-xl w-48 py-2 z-50 animate-fade-in text-left">
                  <div className="px-3.5 py-2 border-b border-[#FAF9F6] text-[10px] text-zinc-400 font-bold uppercase tracking-wider">
                    {language === 'sq' ? 'Personeli i Dyqanit' : 'Boutique Personnel'}
                  </div>
                  <div className="px-3.5 py-1.5 flex items-center space-x-2">
                    <User className="w-4 h-4 text-[#C48B58]" />
                    <div className="truncate">
                      <div className="text-xs font-bold text-[#1A1A1A] truncate">{currentUser.name}</div>
                      <div className="text-[8px] font-bold text-[#70706B] uppercase tracking-wide truncate">{currentUser.role}</div>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onLogout();
                      setDropdownOpen(false);
                    }}
                    className="w-full text-left px-3.5 py-2.5 text-xs font-black text-red-650 hover:bg-red-50 uppercase tracking-widest mt-1.5 transition-colors border-t border-[#FAF9F6] flex items-center space-x-2"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{language === 'sq' ? 'Kycuni jashtë' : 'Log Out'}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-xs text-zinc-400 font-bold italic select-none">
              {language === 'sq' ? 'I Paidentifikuar' : 'Unauthenticated Session'}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
