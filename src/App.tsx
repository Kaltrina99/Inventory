import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { InventoryView } from './components/InventoryView';
import { SalesView } from './components/SalesView';
import { CrmView } from './components/CrmView';
import { DashboardView } from './components/DashboardView';
import { BrandsView } from './components/BrandsView';
import { DbSettingsModal } from './components/DbSettingsModal';
import { BrandManagerModal } from './components/BrandManagerModal';
import { Dress, Client, Sale } from './types';
import { INITIAL_DRESSES, INITIAL_CLIENTS, INITIAL_SALES } from './data';
import { Language } from './translations';

export default function App() {
  // Language State with localStorage persistence
  const [language, setLanguage] = useState<Language>(() => {
    const local = localStorage.getItem('aurelia_lang');
    return (local === 'sq' ? 'sq' : 'en') as Language;
  });

  useEffect(() => {
    localStorage.setItem('aurelia_lang', language);
  }, [language]);

  // Core Persistent States with fallbacks and migrations
  const [dresses, setDresses] = useState<Dress[]>(() => {
    const local = localStorage.getItem('aurelia_dresses_v4');
    if (local) {
      try {
        const parsed = JSON.parse(local) as any[];
        return parsed.map(d => {
          const colorsArray = Array.isArray(d.colors) ? d.colors : (d.color ? [d.color] : ['Gold']);
          return {
            ...d,
            code: d.code || d.name || 'GD-801',
            purchasePrice: typeof d.purchasePrice === 'number' ? d.purchasePrice : 70,
            borderCost: typeof d.borderCost === 'number' ? d.borderCost : 15,
            colors: colorsArray,
            color: d.color || colorsArray[0] || 'Gold',
          };
        }) as Dress[];
      } catch (e) {
        // continue
      }
    }
    return INITIAL_DRESSES.map(d => ({
      ...d,
      colors: Array.isArray(d.colors) ? d.colors : [d.color || 'Gold']
    }));
  });

  const [clients, setClients] = useState<Client[]>(() => {
    const local = localStorage.getItem('aurelia_clients_v4');
    return local ? JSON.parse(local) : INITIAL_CLIENTS;
  });

  const [sales, setSales] = useState<Sale[]>(() => {
    const local = localStorage.getItem('aurelia_sales_v4');
    if (local) {
      try {
        const parsed = JSON.parse(local) as any[];
        return parsed.map(s => ({
          ...s,
          dressCode: s.dressCode || s.dressName || 'GD-801',
        })) as Sale[];
      } catch (e) {
        return INITIAL_SALES;
      }
    }
    return INITIAL_SALES;
  });

  // Dynamic brand list states
  const [brands, setBrands] = useState<string[]>(() => {
    const local = localStorage.getItem('aurelia_brands_v4');
    if (local) {
      try {
        return JSON.parse(local);
      } catch (e) {
        // continue
      }
    }
    return [
      'Aurelia Elite',
      'Sherri Hill',
      'Pronovias',
      'Jovani',
      'Tarik Ediz',
      'Milla Nova',
      'Mac Duggal'
    ];
  });

  // Navigation and active item filters
  const [currentView, setCurrentView] = useState<'dashboard' | 'inventory' | 'sales' | 'crm' | 'brands'>('dashboard');
  const [isDbSettingsModalOpen, setIsDbSettingsModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');
  
  // Collections dynamic state with localStorage persistence
  const [collections, setCollections] = useState<string[]>(() => {
    const local = localStorage.getItem('aurelia_collections_v4');
    if (local) {
      try {
        return JSON.parse(local);
      } catch (e) {
        // continue
      }
    }
    return [
      'Satin Collection',
      'Velvet Royal',
      'Lace Glamour',
      'Baroque Premium',
      'Limited Series',
      'Garden Party'
    ];
  });

  useEffect(() => {
    localStorage.setItem('aurelia_collections_v4', JSON.stringify(collections));
  }, [collections]);

  // Independent Custom Login State (replaces Google)
  const [currentUser, setCurrentUser] = useState<{ name: string; username: string; role: string } | null>(() => {
    const local = localStorage.getItem('aurelia_local_user');
    return local ? JSON.parse(local) : null;
  });

  const [loginUsername, setLoginUsername] = useState('admin');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Modal tracking
  const [isAddDressModalOpen, setIsAddDressModalOpen] = useState(false);
  const [isBrandManagerModalOpen, setIsBrandManagerModalOpen] = useState(false);
  const [selectedDressForAlertWhatsApp, setSelectedDressForAlertWhatsApp] = useState<Dress | null>(null);

  const [isInitialSyncComplete, setIsInitialSyncComplete] = useState(false);

  // Backend Sync Puller on boot
  useEffect(() => {
    fetch('/api/sync/fetch-all')
      .then(res => {
        if (!res.ok) {
          throw new Error(`Initial sync failed with status ${res.status}`);
        }
        return res.json();
      })
      .then(data => {
        if (!Array.isArray(data.dresses) || !Array.isArray(data.clients) || !Array.isArray(data.sales)) {
          throw new Error('Initial sync returned an invalid data shape.');
        }
        if (data.error) {
          console.error('Core sync retrieval error:', data.error);
        }
        if (data.connected || data.dresses.length > 0) {
          setDresses(data.dresses);
        }
        if (data.connected || data.clients.length > 0) {
          setClients(data.clients);
        }
        if (data.connected || data.sales.length > 0) {
          setSales(data.sales);
        }
        if (!data.error) {
          setIsInitialSyncComplete(true);
        }
      })
      .catch(err => {
        console.error('Core sync retrieval error:', err);
      });
  }, []);

  // Synchronizers and Sync Pusher on changes
  const dressesStr = JSON.stringify(dresses);
  const clientsStr = JSON.stringify(clients);
  const salesStr = JSON.stringify(sales);

  useEffect(() => {
    localStorage.setItem('aurelia_dresses_v4', dressesStr);
  }, [dressesStr]);

  useEffect(() => {
    localStorage.setItem('aurelia_clients_v4', clientsStr);
  }, [clientsStr]);

  useEffect(() => {
    localStorage.setItem('aurelia_sales_v4', salesStr);
  }, [salesStr]);

  useEffect(() => {
    const pushToBackend = async () => {
      try {
        const response = await fetch('/api/sync/save-all', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dresses, clients, sales })
        });
        if (!response.ok) {
          throw new Error(`Backend sync failed with status ${response.status}`);
        }
        const result = await response.json();
        if (result.success === false) {
          throw new Error(result.message || 'Backend sync was not successful.');
        }
      } catch (err) {
        console.error('Core sync push fault:', err);
      }
    };
    if (isInitialSyncComplete) {
      pushToBackend();
    }
  }, [dressesStr, clientsStr, salesStr, isInitialSyncComplete]);

  const brandsStr = JSON.stringify(brands);
  useEffect(() => {
    localStorage.setItem('aurelia_brands_v4', brandsStr);
  }, [brandsStr]);

  const handleCustomLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (loginUsername === 'admin' && loginPassword === 'admin123') {
      const user = { name: 'Kaltrina', username: 'admin', role: 'Boutique Admin' };
      setCurrentUser(user);
      localStorage.setItem('aurelia_local_user', JSON.stringify(user));
    } else if (loginUsername === 'staff' && loginPassword === 'staff123') {
      const user = { name: 'Boutique Staff', username: 'staff', role: 'Staff Sales' };
      setCurrentUser(user);
      localStorage.setItem('aurelia_local_user', JSON.stringify(user));
    } else {
      setLoginError(language === 'sq' ? 'Kredenciale të pasakta! Provo përsëri.' : 'Incorrect credentials! Please try again.');
    }
  };

  // Handle WhatsApp trigger routing
  const handleTriggerWhatsAppComposerForGown = (dress: Dress) => {
    setSelectedDressForAlertWhatsApp(dress);
    setCurrentView('crm');
  };

  if (!currentUser) {
    return (
      <div className="h-screen w-screen bg-[#FAF9F5] flex items-center justify-center p-4 relative overflow-hidden select-none">
        
        {/* Editorial Background Art Elements */}
        <div className="absolute top-[-20%] left-[-10%] w-[65%] h-[75%] bg-amber-50/40 rounded-full blur-3xl pointer-events-none animate-pulse" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[65%] h-[75%] bg-stone-100/60 rounded-full blur-3xl pointer-events-none animate-pulse" />
        
        {/* Elegant Top Frame */}
        <div className="absolute top-6 left-8 right-8 flex justify-between items-center text-[10px] tracking-widest text-[#A1A19D] font-bold uppercase pointer-events-none">
          <span>Aurelia Bridal POS</span>
          <span>{new Date().toLocaleDateString(language === 'sq' ? 'sq-AL' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>

        {/* Elegant Interactive Language Toggle right on Login page */}
        <div className="absolute top-4 right-6 z-50">
          <div className="flex items-center space-x-1.5 bg-white border border-[#E3DFD5] p-1 rounded-full shadow-xs">
            <button
              onClick={() => setLanguage('sq')}
              className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                language === 'sq' ? 'bg-zinc-900 text-white' : 'text-[#70706B] hover:text-black hover:bg-zinc-50'
              }`}
            >
              SQ
            </button>
            <button
              onClick={() => setLanguage('en')}
              className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                language === 'en' ? 'bg-zinc-900 text-white' : 'text-[#70706B] hover:text-black hover:bg-zinc-50'
              }`}
            >
              EN
            </button>
          </div>
        </div>

        {/* Core Frame card */}
        <div className="w-full max-w-lg bg-white rounded-3xl border border-[#E3DFD5] shadow-[0_20px_50px_rgba(26,26,26,0.06)] p-8 md:p-12 text-center relative z-10 flex flex-col items-center space-y-8 animate-fade-in">
          
          {/* Brand Logo Header */}
          <div className="space-y-2">
            <span className="text-[10px] tracking-[0.25em] uppercase font-bold text-[#C48B58] block leading-none">
              {language === 'sq' ? 'Zgjidhja Juaj Profesionale' : 'Your Bespoke Commerce Solution'}
            </span>
            <h1 className="font-serif text-3xl md:text-4xl text-[#1A1A1A] tracking-tight font-semibold">
              Aurelia
            </h1>
            <p className="text-[10px] tracking-[0.15em] font-bold uppercase text-[#70706B]">
              {language === 'sq' ? 'Menaxhimi i Stokut & CRM' : 'Inventory Management & CRM Portal'}
            </p>
          </div>

          <div className="w-16 h-[1px] bg-[#E3DFD5]" />

          {/* Prompt/Welcome text */}
          <div className="space-y-2.5 max-w-xs">
            <h3 className="text-sm font-black text-zinc-900 leading-snug">
              {language === 'sq' ? 'Çasje e Kufizuar vetëm për Stafin' : 'Authorized Personnel Vault'}
            </h3>
            <p className="text-xs text-[#70706B] leading-relaxed">
              {language === 'sq' 
                ? 'Ju lutemi të identifikoheni për të hapur katalogun e fustaneve, regjistruar shitjet luksoze dhe çasjen në CRM.'
                : 'Please verify your identity to access the dress catalog, customer registries, and custom analytics dashboard.'}
            </p>
          </div>

          {/* Secure Access Actions */}
          <form onSubmit={handleCustomLogin} className="w-full space-y-3 text-left font-sans text-xs">
            <div className="space-y-1">
              <label className="block text-[9px] font-black uppercase tracking-wider text-[#A1A19D]">
                {language === 'sq' ? 'Përdoruesi (Username)' : 'Username'}
              </label>
              <input
                type="text"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                required
                className="w-full bg-[#FAF9F5] border border-[#E3DFD5] px-3.5 py-2 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#C48B58] transition-colors"
                placeholder="admin"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="block text-[9px] font-black uppercase tracking-wider text-[#A1A19D]">
                  {language === 'sq' ? 'Fjalëkalimi (Password)' : 'Password'}
                </label>
                <span className="text-[8px] text-[#C48B58] font-mono select-none font-bold">
                  (admin123 / staff123)
                </span>
              </div>
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full bg-[#FAF9F5] border border-[#E3DFD5] px-3.5 py-2 rounded-xl text-xs font-semibold focus:outline-none focus:border-[#C48B58] transition-colors"
                placeholder="••••••••"
              />
            </div>

            {loginError && (
              <p className="text-[10px] text-red-650 font-bold bg-red-50 p-2 rounded-lg border border-red-100">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="w-full bg-zinc-950 hover:bg-black text-white text-[10px] py-3.5 rounded-xl font-black uppercase tracking-widest transition-all duration-150 shadow-md cursor-pointer text-center"
            >
              {language === 'sq' ? 'HYR NË SISTEM' : 'AUTHORIZE INBOUND LINK'}
            </button>
          </form>

          {/* Quick Staff Fast Access Buttons */}
          <div className="w-full pt-1.5 space-y-2 border-t border-dashed border-[#FAF9F5]">
            <span className="block text-[8px] font-bold text-[#A1A19D] uppercase tracking-widest text-center">
              {language === 'sq' ? 'Zgjedhje e Shpejtë (Staff)' : 'Quick Team Access'}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  const u = { name: 'Kaltrina', username: 'admin', role: 'Boutique Admin' };
                  setCurrentUser(u);
                  localStorage.setItem('aurelia_local_user', JSON.stringify(u));
                }}
                className="flex items-center space-x-2 p-2 border border-[#E3DFD5] hover:border-[#C48B58] rounded-xl text-[10px] font-bold text-[#1A1A1A] transition-colors bg-[#FAF9F6] cursor-pointer"
              >
                <div className="w-6 h-6 rounded-full bg-[#C48B58] text-white flex items-center justify-center font-bold text-[9px] shrink-0">
                  K
                </div>
                <div className="text-left truncate">
                  <p className="leading-none select-none">Kaltrina</p>
                  <p className="text-[7px] text-[#A1A19D] uppercase select-none mt-0.5">Admin</p>
                </div>
              </button>

              <button
                onClick={() => {
                  const u = { name: 'Boutique Staff', username: 'staff', role: 'Staff Sales' };
                  setCurrentUser(u);
                  localStorage.setItem('aurelia_local_user', JSON.stringify(u));
                }}
                className="flex items-center space-x-2 p-2 border border-[#E3DFD5] hover:border-[#C48B58] rounded-xl text-[10px] font-bold text-[#1A1A1A] transition-colors bg-[#FAF9F6] cursor-pointer"
              >
                <div className="w-6 h-6 rounded-full bg-zinc-900 text-white flex items-center justify-center font-bold text-[9px] shrink-0">
                  S
                </div>
                <div className="text-left truncate">
                  <p className="leading-none select-none">Staff</p>
                  <p className="text-[7px] text-[#A1A19D] uppercase select-none mt-0.5 font-semibold">Sales</p>
                </div>
              </button>
            </div>
          </div>

          <div className="w-full text-center space-y-1 pt-2">
            <p className="text-[9px] text-[#A1A19D] font-bold tracking-widest uppercase">
              {language === 'sq' ? 'KASAFORTA E SIGURT E INTEGRUAR' : 'INTEGRATED SECURE ENVIRONMENT'}
            </p>
            <p className="text-[8px] text-[#C0BFB9] italic font-semibold max-w-xs mx-auto">
              {language === 'sq' 
                ? 'Vetëm personeli i certifikuar mund të çaset në të dhënat e ndjeshme të markës.'
                : 'Sensitive brand metrics & high-fashion catalog metrics are strictly private.'}
            </p>
          </div>

        </div>

        {/* Footer info text */}
        <div className="absolute bottom-6 left-8 right-8 text-center text-[9px] text-[#A1A19D] tracking-widest uppercase">
          <span>&copy; {new Date().getFullYear()} AURELIA BRIDAL SALON. ALL RIGHTS RESERVED.</span>
        </div>

      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen bg-[#F8F8F7] text-[#1A1A1A] font-sans overflow-hidden">
      
      {/* Sidebar navigation unit */}
      <Sidebar
        currentView={currentView}
        setCurrentView={(view) => {
          setCurrentView(view);
          setIsSidebarOpen(false);
        }}
        onOpenAddDressModal={() => setIsAddDressModalOpen(true)}
        onOpenBrandManagerModal={() => setIsBrandManagerModalOpen(true)}
        onOpenDbSettingsModal={() => setIsDbSettingsModalOpen(true)}
        brands={brands}
        selectedBrand={selectedBrand}
        setSelectedBrand={(brand) => {
          setSelectedBrand(brand);
          setIsSidebarOpen(false);
        }}
        totalProductsCount={dresses.filter(d => !d.isArchived).length}
        language={language}
        setLanguage={setLanguage}
        currentUser={currentUser}
        onLogout={() => {
          setCurrentUser(null);
          localStorage.removeItem('aurelia_local_user');
        }}
        isOpenOnMobile={isSidebarOpen}
        onCloseMobile={() => setIsSidebarOpen(false)}
      />

      {/* Main Content Arena with top bar */}
      <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden font-sans">
        
        {/* Universal Top Search bar & Header alerts */}
        <Header
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          dresses={dresses}
          sales={sales}
          language={language}
          setLanguage={setLanguage}
          currentUser={currentUser}
          onLogout={() => {
            setCurrentUser(null);
            localStorage.removeItem('aurelia_local_user');
          }}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        />

        {/* Dynamic Inner Modules routing */}
        <div className="flex-1 overflow-hidden flex flex-col">
          
          {currentView === 'dashboard' && (
            <DashboardView
              dresses={dresses}
              sales={sales}
              clients={clients}
              language={language}
              setCurrentView={setCurrentView}
            />
          )}

          {currentView === 'inventory' && (
            <InventoryView
              dresses={dresses}
              setDresses={setDresses}
              searchTerm={searchTerm}
              isAddModalOpen={isAddDressModalOpen}
              onCloseAddModal={() => setIsAddDressModalOpen(false)}
              onOpenAlertComposer={handleTriggerWhatsAppComposerForGown}
              language={language}
              brands={brands}
              selectedBrand={selectedBrand}
              setSelectedBrand={setSelectedBrand}
              collections={collections}
              setCollections={setCollections}
            />
          )}

          {currentView === 'brands' && (
            <BrandsView
              dresses={dresses}
              setDresses={setDresses}
              brands={brands}
              setBrands={setBrands}
              collections={collections}
              setCollections={setCollections}
              language={language}
            />
          )}

          {currentView === 'sales' && (
            <SalesView
              sales={sales}
              setSales={setSales}
              dresses={dresses}
              setDresses={setDresses}
              clients={clients}
              setClients={setClients}
              searchTerm={searchTerm}
              language={language}
            />
          )}

          {currentView === 'crm' && (
            <CrmView
              clients={clients}
              setClients={setClients}
              sales={sales}
              dresses={dresses}
              searchTerm={searchTerm}
              initialSelectedDress={selectedDressForAlertWhatsApp}
              language={language}
            />
          )}
        </div>

        {/* Floating Luxury Status Indicator Footnote */}
        <footer className="h-8 bg-white border-t border-[#E5E5E1] flex items-center justify-between px-8 text-[9px] text-[#A1A19E] tracking-widest uppercase shrink-0 select-none">
          <span>{language === 'en' ? 'AURELIA DESIGNER POS CENTER' : 'QENDRA LUKSORE POS AURELIA'}</span>
          <div className="flex items-center space-x-1">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
            <span>{language === 'en' ? 'Secure Store Vault Active' : 'Kasaforta e Dyqanit Aktive'}</span>
          </div>
        </footer>

      </div>

      {/* Dynamic Popups */}
      <BrandManagerModal
        isOpen={isBrandManagerModalOpen}
        onClose={() => setIsBrandManagerModalOpen(false)}
        brands={brands}
        setBrands={setBrands}
        language={language}
      />

      <DbSettingsModal
        isOpen={isDbSettingsModalOpen}
        onClose={() => setIsDbSettingsModalOpen(false)}
        language={language}
      />

    </div>
  );
}
