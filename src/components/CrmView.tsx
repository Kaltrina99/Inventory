import React, { useState, useEffect } from 'react';
import { Client, Sale, Dress } from '../types';
import { 
  Users, 
  Search, 
  MessageSquare, 
  Plus, 
  ShoppingBag, 
  Phone, 
  Mail, 
  Instagram, 
  TrendingUp, 
  Check, 
  ExternalLink, 
  Sparkles, 
  ChevronRight,
  MapPin,
  Edit2,
  Trash2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Language, getTranslation } from '../translations';

interface CrmViewProps {
  clients: Client[];
  setClients: React.Dispatch<React.SetStateAction<Client[]>>;
  sales: Sale[];
  dresses: Dress[];
  searchTerm: string;
  initialSelectedDress?: Dress | null;
  language: Language;
}

export function CrmView({
  clients,
  setClients,
  sales,
  dresses,
  searchTerm,
  initialSelectedDress = null,
  language
}: CrmViewProps) {
  const t = getTranslation(language);

  // States
  const [selectedClientId, setSelectedClientId] = useState<string>(clients[0]?.id || '');
  const [targetDressId, setTargetDressId] = useState<string>(initialSelectedDress?.id || dresses[0]?.id || '');
  const [customDraft, setCustomDraft] = useState<string>('');
  const [sentAlertClientIds, setSentAlertClientIds] = useState<string[]>([]);

  // Add client form toggling
  const [isAddingClient, setIsAddingClient] = useState(false);
  const [newName, setNewName] = useState('');
  const [newHandle, setNewHandle] = useState('@');
  const [newPhone, setNewPhone] = useState('');
  const [newType, setNewType] = useState<'individual' | 'wholesale'>('wholesale');
  const [newCompany, setNewCompany] = useState('');
  const [newEmail, setNewEmail] = useState('');

  // Editing Client state & form states (Full Client Update CRUD)
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [editName, setEditName] = useState('');
  const [editHandle, setEditHandle] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editType, setEditType] = useState<'individual' | 'wholesale'>('wholesale');
  const [editCompany, setEditCompany] = useState('');
  const [editEmail, setEditEmail] = useState('');

  // Sizing matrix & WhatsApp controls expanded/collapsed toggling to maintain simple modern layout
  const [isBroadcastOpen, setIsBroadcastOpen] = useState(false);

  // State-controlled confirmation for bypassing iframe native confirm dialog blocks
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    actionText: string;
    onConfirm: () => void;
  } | null>(null);


  // Populate edit fields when client loaded
  useEffect(() => {
    if (editingClient) {
      setEditName(editingClient.name);
      setEditHandle(editingClient.handle || '@');
      setEditPhone(editingClient.phone || '');
      setEditType(editingClient.type);
      setEditCompany(editingClient.company || '');
      setEditEmail(editingClient.email || '');
    }
  }, [editingClient]);

  // Draft template compiler
  const handleDressSelectForAlert = (dressId: string) => {
    setTargetDressId(dressId);
    const dress = dresses.find(d => d.id === dressId);
    if (dress) {
      if (language === 'sq') {
        setCustomDraft(
          `✨ AURELIA Njoftim Mbrëmjeje ✨\n\nPërshëndetje! Model i ri me Kodin "${dress.code}" (${dress.collection}), sapo mbërriti në stok!\n\nÇmimi shumicë: €${dress.wholesalePrice} (Min. ${dress.wholesaleMinQty} copë)\nÇmimi pakicë: €${dress.retailPrice}\n\nJu lutem na ktheni përgjigje nëse dëshironi ta rezervoni për sallonin tuaj. Faleminderit! 👑`
        );
      } else {
        setCustomDraft(
          `✨ AURELIA Evening Check-In ✨\n\nHello! Just a quick alert that our new style with Code "${dress.code}" (${dress.collection}), has arrived in stock!\n\nWholesale rate: €${dress.wholesalePrice} (Min ${dress.wholesaleMinQty} units)\nRetail price: €${dress.retailPrice}\n\nLet us know how many packs you would like to secure for your salon. Message us back to capture this batch! 👑`
        );
      }
    }
  };

  useEffect(() => {
    if (targetDressId) {
      handleDressSelectForAlert(targetDressId);
    } else if (dresses.length > 0) {
      handleDressSelectForAlert(dresses[0].id);
    }
  }, [targetDressId, dresses, language]);

  useEffect(() => {
    if (initialSelectedDress) {
      setTargetDressId(initialSelectedDress.id);
      handleDressSelectForAlert(initialSelectedDress.id);
    }
  }, [initialSelectedDress]);

  // Handle Create Submit
  const handleCreateClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const cleanHandle = newHandle.startsWith('@') ? newHandle : `@${newHandle}`;
    const newClient: Client = {
      id: `client-${Date.now()}`,
      name: newName.trim(),
      handle: cleanHandle.trim(),
      phone: newPhone.replace(/\D/g, '').trim(),
      type: newType,
      company: newType === 'wholesale' ? (newCompany.trim() || `${newName.trim()} Boutique`) : undefined,
      email: newEmail.trim() || `${newName.toLowerCase().replace(/\s+/g, '')}@example.com`
    };

    setClients(prev => [...prev, newClient]);
    setSelectedClientId(newClient.id);
    setIsAddingClient(false);

    // Reset fields
    setNewName('');
    setNewHandle('@');
    setNewPhone('');
    setNewCompany('');
    setNewEmail('');
  };

  // Handle Edit Submit
  const handleEditClientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClient || !editName.trim()) return;

    const cleanHandle = editHandle.startsWith('@') ? editHandle : `@${editHandle}`;
    const updatedClient: Client = {
      ...editingClient,
      name: editName.trim(),
      handle: cleanHandle.trim(),
      phone: editPhone.replace(/\D/g, '').trim(),
      type: editType,
      company: editType === 'wholesale' ? editCompany.trim() : undefined,
      email: editEmail.trim(),
    };

    setClients(prev => prev.map(c => c.id === editingClient.id ? updatedClient : c));
    setEditingClient(null);
  };

  // Handle Delete Client
  const handleDeleteClient = (client: Client) => {
    const title = language === 'sq' ? 'Fshi Klientin' : 'Delete Customer';
    const message = language === 'sq'
      ? `A jeni të sigurt që dëshironi të fshini klientin "${client.name}"? Të gjitha të dhënat historike do të mbeten por kontakti do të largohet.`
      : `Are you sure you want to permanently delete custom profile of "${client.name}"?`;

    setConfirmModal({
      isOpen: true,
      title,
      message,
      actionText: language === 'sq' ? 'Fshij' : 'Delete contact',
      onConfirm: () => {
        setClients(prev => prev.filter(c => c.id !== client.id));
        if (selectedClientId === client.id) {
          setSelectedClientId('');
        }
      }
    });
  };

  // Redirect to WhatsApp message
  const triggerWhatsAppRedirect = (client: Client) => {
    if (!client.phone) {
      const errMsg = language === 'sq'
        ? `Nuk ka numër kontakti për ${client.name}. Ndryshoni detajet e kontaktit.`
        : `No active phone number is listed for ${client.name}. Please edit their client card to proceed.`;
      alert(errMsg);
      return;
    }

    const greetingWord = language === 'sq' ? `Përshëndetje ${client.name}!` : `Hello ${client.name}!`;
    const personalText = customDraft.replace('Përshëndetje!', greetingWord).replace('Hello!', greetingWord);
    const encodedMsg = encodeURIComponent(personalText);
    const liveLink = `https://api.whatsapp.com/send?phone=${client.phone}&text=${encodedMsg}`;
    
    window.open(liveLink, '_blank');
    
    if (!sentAlertClientIds.includes(client.id)) {
      setSentAlertClientIds(prev => [...prev, client.id]);
    }
  };

  // Filter list
  const filteredClients = clients.filter(c => {
    const query = searchTerm.toLowerCase();
    return (
      c.name.toLowerCase().includes(query) ||
      (c.handle && c.handle.toLowerCase().includes(query)) ||
      (c.company && c.company.toLowerCase().includes(query)) ||
      (c.email && c.email.toLowerCase().includes(query))
    );
  });

  const activeClient = clients.find(c => c.id === selectedClientId) || filteredClients[0] || clients[0];
  const clientPurchases = activeClient ? sales.filter(s => s.clientId === activeClient.id) : [];
  const lifetimeSpent = clientPurchases.reduce((acc, curr) => acc + (curr.totalPrice || 0), 0);
  const totalGownsUsed = clientPurchases.reduce((acc, curr) => {
    if (curr.items && curr.items.length > 0) {
      return acc + curr.items.reduce((sum, item) => sum + (item.quantity || 0), 0);
    }
    return acc + (curr.quantity || 0);
  }, 0);
  
  const sizeDistribution = clientPurchases.reduce(
    (acc, curr) => {
      const itemsList = curr.items && curr.items.length > 0
        ? curr.items
        : [{ sizeSelected: curr.sizeSelected || '40', quantity: curr.quantity || 0 }];
      
      itemsList.forEach(item => {
        const sz = String(item.sizeSelected);
        if (sz in acc) {
          acc[sz] = (acc[sz] || 0) + (item.quantity || 0);
        }
      });
      return acc;
    },
    { '38': 0, '40': 0, '42': 0, '44': 0, '46': 0, '48': 0, '50': 0 } as Record<string, number>
  );

  return (
    <div className="flex-1 overflow-y-auto bg-[#F8F8F7] p-6 lg:p-8 animate-fade-in select-none flex flex-col xl:flex-row gap-6">
      
      {/* COLUMN LEFT: Client Directory */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex items-center justify-between mb-5 border-b border-[#E5E5E1] pb-3">
          <div>
            <h2 className="text-lg font-serif text-[#1A1A1A] tracking-wider font-semibold">
              {language === 'sq' ? 'Sallonet & Butiqet' : 'Boutiques & Partners'}
            </h2>
            <p className="text-[11px] text-[#70706B] font-sans mt-0.5">
              {language === 'sq' 
                ? 'Klikoni mbi klientët për të shfaqur historikun e plotë dhe madhësitë e porositura.'
                : 'Click client nodes to verify their historic size metrics and registered transactions.'}
            </p>
          </div>

          <button
            onClick={() => setIsAddingClient(!isAddingClient)}
            className="px-3 py-1.5 border border-[#1A1A1A] text-[#1A1A1A] hover:bg-black hover:text-white rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors flex items-center space-x-1"
          >
            <Plus className="w-3 mx-0.5" />
            <span>{isAddingClient ? t.cancelBtn : t.newClientBtn}</span>
          </button>
        </div>

        {/* Add Client form (simplified layout) */}
        {isAddingClient && (
          <form
            onSubmit={handleCreateClient}
            className="bg-white border border-[#C48B58] rounded-xl p-5 mb-5 space-y-3.5 animate-fade-in"
          >
            <h4 className="font-serif text-xs font-semibold text-zinc-900 border-b pb-1.5 border-[#F0F0EE]">
              {language === 'sq' ? 'Regjistro Partner të Ri' : 'Register New Partner'}
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[9px] uppercase tracking-wider font-bold text-[#70706B] mb-0.5">
                  {t.inputClientName}
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Fiona Bennett"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-[#FAF9F6] border border-[#E5E5E1] rounded px-3 py-1.5 text-xs focus:ring-1 focus:ring-black focus:outline-none font-medium"
                />
              </div>

              <div>
                <label className="block text-[9px] uppercase tracking-wider font-bold text-[#70706B] mb-0.5">
                  {t.inputClientHandle}
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. @fiona_boutique"
                  value={newHandle}
                  onChange={(e) => setNewHandle(e.target.value)}
                  className="w-full bg-[#FAF9F6] border border-[#E5E5E1] rounded px-3 py-1.5 text-xs focus:ring-1 focus:ring-black focus:outline-none font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-[9px] uppercase tracking-wider font-bold text-[#70706B] mb-0.5">
                  {t.inputClientPhone}
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 355691234567"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="w-full bg-[#FAF9F6] border border-[#E5E5E1] rounded px-3 py-1.5 text-xs focus:ring-1 focus:ring-black focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-[9px] uppercase tracking-wider font-bold text-[#70706B] mb-0.5">
                  {t.inputClientEmail}
                </label>
                <input
                  type="email"
                  placeholder="e.g. studio@bridal.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full bg-[#FAF9F6] border border-[#E5E5E1] rounded px-3 py-1.5 text-xs focus:ring-1 focus:ring-black focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[9px] uppercase tracking-wider font-bold text-[#70706B] mb-0.5">
                  {language === 'sq' ? 'Lloji i Klientit' : 'Partner Tier'}
                </label>
                <select
                  value={newType}
                  onChange={(e) => {
                    setNewType(e.target.value as any);
                    if (e.target.value === 'individual') setNewCompany('');
                  }}
                  className="w-full bg-[#FAF9F6] border border-[#E5E5E1] rounded px-3 py-1.5 text-xs focus:ring-1 focus:ring-black focus:outline-none"
                >
                  <option value="wholesale">{language === 'sq' ? 'Sallon / Dyqan Shumicë' : 'Wholesale Boutique'}</option>
                  <option value="individual">{language === 'sq' ? 'Klient Privat i Thjeshtë' : 'Private Customer'}</option>
                </select>
              </div>
            </div>

            {newType === 'wholesale' && (
              <div>
                <label className="block text-[9px] uppercase tracking-wider font-bold text-[#70706B] mb-0.5">
                  {t.inputClientCompany}
                </label>
                <input
                  type="text"
                  placeholder="e.g. Elite Bridal Boutique"
                  value={newCompany}
                  onChange={(e) => setNewCompany(e.target.value)}
                  className="w-full bg-[#FAF9F6] border border-[#E5E5E1] rounded px-3 py-1.5 text-xs focus:ring-1 focus:ring-black focus:outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2 bg-black hover:bg-zinc-900 text-white rounded-lg text-xs font-bold uppercase tracking-wider"
            >
              {t.saveClientBtn}
            </button>
          </form>
        )}

        {/* Directory cards listing */}
        {filteredClients.length === 0 ? (
          <div className="bg-white border border-[#E5E5E1] rounded-2xl p-12 text-center">
            <Users className="w-8 h-8 text-[#A1A19E] mx-auto mb-3" />
            <h3 className="font-serif text-sm text-[#1A1A1A]">{t.noClientsFound}</h3>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {filteredClients.map(client => {
              const isSelected = selectedClientId === client.id;
              const isWholesale = client.type === 'wholesale';
              
              return (
                <div
                  key={client.id}
                  onClick={() => setSelectedClientId(client.id)}
                  className={`p-5 rounded-xl border-2 cursor-pointer text-left transition-all bg-white flex justify-between items-start ${
                    isSelected
                      ? 'border-amber-700 ring-1 ring-amber-700 shadow-md'
                      : 'border-[#E5E5E1] hover:border-black'
                  }`}
                >
                  <div className="space-y-3 flex-1 min-w-0">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className={`w-2 h-2 rounded-full ${isWholesale ? 'bg-amber-700' : 'bg-zinc-500'}`} />
                        <span className="text-xs text-amber-900 uppercase font-black tracking-wider">
                          {isWholesale ? (language === 'sq' ? 'SALLON (SHUMICË)' : 'SALON (WHOLESALE)') : (language === 'sq' ? 'KLIENT INDIVID' : 'PRIVATE CLIENT')}
                        </span>
                      </div>
                      <h4 className="font-serif font-black text-sm text-[#1A1A1A] mt-1.5 truncate">
                        {client.name}
                      </h4>
                      {client.company && (
                        <p className="text-xs text-amber-700 font-extrabold mt-1 truncate uppercase tracking-tight">🏢 {client.company}</p>
                      )}
                    </div>

                    <div className="space-y-1 text-xs text-zinc-700 font-sans">
                      <p className="flex items-center space-x-1.5">
                        <Instagram className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                        <span className="truncate text-zinc-900 font-mono font-bold">{client.handle}</span>
                      </p>
                      {client.phone && (
                        <p className="flex items-center space-x-1.5 text-green-800 font-mono font-bold">
                          <Phone className="w-3.5 h-3.5 text-green-600 shrink-0" />
                          <span>+{client.phone}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-end justify-between h-full pl-2">
                    <ChevronRight className={`w-5 h-5 text-zinc-400 transition-transform ${
                      isSelected ? 'translate-x-1 text-amber-700' : ''
                    }`} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* COLUMN RIGHT: Interactive Scanner Log */}
      <div className="w-full xl:w-[380px] space-y-4 shrink-0">
        
        {activeClient ? (
          <div className="bg-white border border-[#E5E5E1] rounded-2xl p-5 shadow-xs space-y-5">
            
            {/* Scanned Header */}
            <div className="pb-4 border-b border-zinc-200 flex items-center justify-between">
              <div>
                <span className="text-[11px] tracking-widest uppercase text-amber-700 font-extrabold block">
                  {language === 'sq' ? 'SKANERI INTELIGJENT' : 'SCANNER METRICS'}
                </span>
                <h3 className="font-serif text-base text-[#1A1A1A] font-black mt-1">
                  {t.clientDetailCard}
                </h3>
              </div>

              {/* CRM Update/Delete buttons inside details */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setEditingClient(activeClient)}
                  className="p-2 border-2 border-zinc-200 hover:border-black rounded-lg text-zinc-700 hover:text-black hover:bg-zinc-50 transition-all font-bold"
                  title={language === 'sq' ? 'Ndrysho Detajet' : 'Edit Contact'}
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteClient(activeClient)}
                  className="p-2 border-2 border-red-200 hover:bg-red-50 hover:border-red-300 rounded-lg text-red-600 transition-all font-bold"
                  title={language === 'sq' ? 'Fshi Klientin' : 'Delete Contact'}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Profile Avatar Spot */}
            <div className="p-4 bg-[#FAF9F6] border-2 border-zinc-200 rounded-xl flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-zinc-900 flex items-center justify-center font-serif text-sm text-amber-200 font-black tracking-wider select-none shrink-0">
                {activeClient.name.slice(0, 2).toUpperCase()}
              </div>

              <div className="min-w-0">
                <h4 className="font-serif text-sm font-black text-zinc-900 truncate">{activeClient.name}</h4>
                <p className="text-xs uppercase font-black tracking-wider text-amber-800 mt-1 truncate">
                  {activeClient.company || (language === 'sq' ? 'Klient Privat' : 'Private Client')}
                </p>
                <p className="text-xs text-zinc-650 font-mono font-bold mt-1 truncate">{activeClient.email}</p>
              </div>
            </div>

            {/* Past stats cards */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 border-2 border-zinc-200 rounded-xl bg-zinc-50 shadow-inner">
                <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-extrabold block mb-1">
                  {language === 'sq' ? 'FUSTANE TOTAL' : 'TOTAL GOWNS'}
                </span>
                <span className="text-sm font-black text-black font-mono">
                  {totalGownsUsed} {language === 'sq' ? 'copë' : 'pcs'}
                </span>
              </div>
              <div className="p-3 border-2 border-zinc-200 rounded-xl bg-zinc-50 shadow-inner">
                <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-extrabold block mb-1">
                  {language === 'sq' ? 'TOTALI SHPENZUAR' : 'TOTAL SPENT'}
                </span>
                <span className="text-sm font-black text-amber-800 font-mono">
                  €{lifetimeSpent.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Historical Bought List */}
            <div className="space-y-3">
              <span className="block text-xs uppercase tracking-widest font-black text-zinc-900 mb-1 border-b-2 pb-1.5 border-zinc-200">
                {language === 'sq' ? 'HISTORIKU I BLERJEVE' : 'CLIENT PURCHASE HISTORY'}
              </span>

              {clientPurchases.length === 0 ? (
                <div className="bg-[#FAF9F6] border-2 border-dashed border-zinc-250 rounded-2xl p-6 text-center text-xs font-bold text-[#70706B] font-sans">
                  {language === 'sq' 
                    ? 'Nuk ka pasur porosi ose blerje aktive për këtë kontakt.'
                    : 'No past customer transactions cataloged.'}
                </div>
              ) : (
                <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
                  {clientPurchases.map(pc => {
                    const purchaseItems = pc.items && pc.items.length > 0
                      ? pc.items
                      : [{
                          id: `leg-${pc.id}`,
                          dressId: pc.dressId || '',
                          dressCode: pc.dressCode || 'AU-801',
                          color: '',
                          sizeSelected: pc.sizeSelected || '40',
                          quantity: pc.quantity || 1,
                          unitPrice: pc.unitPrice || pc.totalPrice,
                          totalPrice: pc.totalPrice
                        }];

                    return (
                      <div
                        key={pc.id}
                        className="bg-white border border-[#E5E5E1] rounded-xl p-3.5 space-y-3 shadow-3xs hover:shadow-xs transition-shadow duration-200"
                      >
                        {/* Order Meta Header */}
                        <div className="flex items-center justify-between border-b border-[#F0F0EE] pb-2 text-[10px] text-zinc-500 font-mono">
                          <div className="flex items-center space-x-1.5">
                            <span className="px-1.5 py-0.5 bg-zinc-900 text-white text-[8px] font-bold rounded uppercase tracking-tighter">
                              {pc.orderSource}
                            </span>
                            <span className="font-semibold text-zinc-650">{pc.date}</span>
                          </div>
                          
                          <span className={`px-2 py-0.5 rounded-full font-sans text-[8px] font-black uppercase tracking-wider ${
                            pc.status === 'Completed' 
                              ? 'bg-emerald-100 text-emerald-950' 
                              : pc.status === 'Pending Dispatch' 
                                ? 'bg-amber-100 text-amber-950' 
                                : 'bg-zinc-100 text-zinc-800'
                          }`}>
                            {pc.status === 'Completed' 
                              ? (language === 'sq' ? 'Përfunduar' : 'Completed') 
                              : pc.status === 'Pending Dispatch' 
                                ? (language === 'sq' ? 'Në Pritje' : 'Pending') 
                                : (language === 'sq' ? 'Rezervuar' : 'Reserved')}
                          </span>
                        </div>

                        {/* Items listed */}
                        <div className="space-y-2">
                          {purchaseItems.map((it, idx) => {
                            // Find corresponding dress to render image preview
                            const matchedDress = dresses.find(d => d.id === it.dressId || d.code === it.dressCode);
                            const imgUrl = matchedDress?.image || 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=150&auto=format&fit=crop';
                            
                            return (
                              <div key={idx} className="flex gap-3 items-center text-xs">
                                <div className="w-11 h-14 bg-stone-100 rounded-lg overflow-hidden border border-[#E5E5E1] shrink-0 relative shadow-3xs">
                                  <img
                                    src={imgUrl}
                                    alt={it.dressCode}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover transition-transform hover:scale-105"
                                  />
                                </div>
                                
                                <div className="flex-1 min-w-0 font-sans space-y-0.5">
                                  <div className="flex items-center justify-between">
                                    <span className="font-mono font-black text-xs text-[#1A1A1A] uppercase truncate block">
                                      Style: {it.dressCode}
                                    </span>
                                    <span className="font-mono font-bold text-zinc-900">
                                      €{it.totalPrice || (it.unitPrice * it.quantity)}
                                    </span>
                                  </div>
                                  <div className="flex items-center text-[11px] text-[#70706B] font-medium space-x-1.5">
                                    <span>EU-{it.sizeSelected}</span>
                                    <span>•</span>
                                    <span>{it.quantity} {language === 'sq' ? 'copë' : 'unit'}{it.quantity > 1 ? 's' : ''}</span>
                                    {it.color && (
                                      <>
                                        <span>•</span>
                                        <span className="italic">{it.color}</span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Order summary footer if multiple items */}
                        {purchaseItems.length > 1 && (
                          <div className="pt-2 border-t border-[#F0F0EE] flex justify-between items-center text-[10px] font-bold font-mono uppercase text-[#C48B58]">
                            <span>{language === 'sq' ? 'TOTALI I SHITJES:' : 'INVOICE TOTAL:'}</span>
                            <span className="text-xs text-zinc-950">€{pc.totalPrice}</span>
                          </div>
                        )}

                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Sizing distribution metrics */}
            <div className="space-y-2">
              <span className="block text-xs uppercase tracking-widest font-black text-zinc-900 mb-2 border-b-2 pb-1.5 border-zinc-200">
                {language === 'sq' ? 'SHPËNDARJA E MADHËSIVE / MASAVE' : 'SIZING MATRIX CAPTURED'}
              </span>
              <div className="grid grid-cols-7 text-center gap-1.5 font-mono text-xs">
                {Object.entries(sizeDistribution).map(([size, value]) => (
                  <div key={size} className="p-1.5 border-2 border-zinc-200 rounded-lg bg-zinc-50">
                    <p className="text-[9px] text-zinc-500 font-sans font-extrabold">{size}</p>
                    <p className={`font-black text-xs mt-1 ${value > 0 ? 'text-amber-800' : 'text-zinc-350'}`}>
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        ) : (
          <div className="bg-white border border-[#E5E5E1] rounded-2xl p-8 text-center text-xs text-[#70706B]">
            Waiting for client selection...
          </div>
        )}

        {/* WhatsApp CRM Core (accordion drawer to simplify UI) */}
        <div className="bg-white border border-[#E5E5E1] rounded-2xl p-4 shadow-xs">
          <button
            onClick={() => setIsBroadcastOpen(!isBroadcastOpen)}
            className="w-full flex items-center justify-between text-left font-serif text-xs font-semibold text-[#1A1A1A] tracking-wider uppercase"
          >
            <div className="flex items-center space-x-2">
              <MessageSquare className="w-4 h-4 text-green-600" />
              <span>{language === 'sq' ? 'Njoftime WhatsApp' : 'WhatsApp Broadcast Core'}</span>
            </div>
            {isBroadcastOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {isBroadcastOpen && (
            <div className="mt-4 space-y-4 pt-4 border-t border-[#F0F0EE] animate-fade-in font-sans">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A] mb-1">
                  {language === 'sq' ? 'Modeli i Ri për Njoftim' : 'Choose Back-In-Stock Style'}
                </label>
                <select
                  value={targetDressId}
                  onChange={(e) => handleDressSelectForAlert(e.target.value)}
                  className="w-full bg-[#FAF9F6] border border-[#E5E5E1] rounded px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-black focus:outline-none"
                >
                  {dresses.map(d => (
                    <option key={d.id} value={d.id}>
                      {d.code} (Wholesale: €{d.wholesalePrice})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A] mb-1">
                  {language === 'sq' ? 'Drafti i Mesazhit' : 'Alert Message Preview'}
                </label>
                <textarea
                  rows={4}
                  value={customDraft}
                  onChange={(e) => setCustomDraft(e.target.value)}
                  className="w-full bg-[#FAF9F6] border border-[#E5E5E1] rounded p-2 text-xs font-mono leading-relaxed focus:ring-1 focus:ring-black focus:outline-none"
                />
              </div>

              <div>
                <span className="block text-[10px] uppercase tracking-widest font-bold text-[#1A1A1A] mb-2">
                  {language === 'sq' ? 'Butiqet me Shumicë' : 'Select Wholesale Contacts'}
                </span>
                
                <div className="space-y-1.5 max-h-[150px] overflow-y-auto pr-1">
                  {clients.filter(c => c.type === 'wholesale').map(client => {
                    const wasSent = sentAlertClientIds.includes(client.id);
                    
                    return (
                      <div
                        key={client.id}
                        className="p-2 border border-[#E5E5E1] rounded-lg flex items-center justify-between text-xs bg-[#FAF9F6]"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-black truncate text-[11px]">{client.name}</p>
                          <p className="text-[9px] text-green-700 font-mono mt-0.5 truncate flex items-center space-x-0.5">
                            <span className="font-bold">+{client.phone}</span>
                          </p>
                        </div>

                        <button
                          onClick={() => triggerWhatsAppRedirect(client)}
                          className={`px-2.5 py-1 rounded text-[9px] font-bold uppercase tracking-wider flex items-center space-x-1 transition-all shrink-0 ${
                            wasSent
                              ? 'bg-zinc-200 text-zinc-500 border border-transparent'
                              : 'bg-green-600 hover:bg-green-700 text-white'
                          }`}
                        >
                          {wasSent ? (
                            <>
                              <Check className="w-2.5 h-2.5" />
                              <span>Sent</span>
                            </>
                          ) : (
                            <>
                              <ExternalLink className="w-2.5 h-2.5" />
                              <span>Send</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* MODAL DIALOG FOR EDITING CLIENT CARD (Part of complete CRM CRUD) */}
      {editingClient && (
        <div className="fixed inset-0 bg-black/45 z-50 flex items-center justify-center p-4 backdrop-blur-xs select-none">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-fade-in animate-duration-150">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-[#E5E5E1] flex justify-between items-center bg-[#FAF9F6]">
              <div>
                <span className="text-xs tracking-widest uppercase text-amber-700 font-extrabold block mb-1">
                  {language === 'sq' ? 'PËRDITËSIMI I CRM' : 'CRM UPDATE'}
                </span>
                <h3 className="font-serif text-lg font-black text-[#1A1A1A]">
                  {language === 'sq' ? 'Ndrysho Partnerin' : 'Edit Boutique Partner'}
                </h3>
              </div>
              <button
                onClick={() => setEditingClient(null)}
                className="w-10 h-10 rounded-full bg-[#E5E5E1] flex items-center justify-center hover:bg-zinc-300 font-mono text-xl font-bold transition-colors"
              >
                ×
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleEditClientSubmit} className="p-6 space-y-5">
              <div>
                <label className="block text-xs uppercase font-extrabold tracking-wider text-zinc-950 mb-1.5">
                  {t.inputClientName}
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-[#FAF9F6] border-2 border-zinc-200 rounded-lg px-3 py-2.5 text-sm focus:border-black focus:outline-none font-bold text-zinc-900"
                />
              </div>

              <div>
                <label className="block text-xs uppercase font-extrabold tracking-wider text-zinc-950 mb-1.5">
                  {t.inputClientHandle}
                </label>
                <input
                  type="text"
                  required
                  value={editHandle}
                  onChange={(e) => setEditHandle(e.target.value)}
                  className="w-full bg-[#FAF9F6] border-2 border-zinc-200 rounded-lg px-3 py-2.5 text-sm focus:border-black focus:outline-none font-mono font-bold text-zinc-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase font-extrabold tracking-wider text-zinc-950 mb-1.5">
                    {t.inputClientPhone}
                  </label>
                  <input
                    type="text"
                    required
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full bg-[#FAF9F6] border-2 border-zinc-200 rounded-lg px-3 py-2.5 text-sm focus:border-black focus:outline-none font-mono font-bold text-zinc-900"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase font-extrabold tracking-wider text-zinc-950 mb-1.5">
                    {language === 'sq' ? 'Lloji' : 'Tier'}
                  </label>
                  <select
                    value={editType}
                    onChange={(e) => {
                      setEditType(e.target.value as any);
                      if (e.target.value === 'individual') setEditCompany('');
                    }}
                    className="w-full bg-[#FAF9F6] border-2 border-zinc-200 rounded-lg px-3 py-2.5 text-sm focus:border-black focus:outline-none font-bold"
                  >
                    <option value="wholesale">Wholesale</option>
                    <option value="individual">Individual</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase font-extrabold tracking-wider text-zinc-950 mb-1.5">
                  {t.inputClientEmail}
                </label>
                <input
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full bg-[#FAF9F6] border-2 border-zinc-200 rounded-lg px-3 py-2.5 text-sm focus:border-black focus:outline-none font-semibold text-zinc-900"
                />
              </div>

              {editType === 'wholesale' && (
                <div>
                  <label className="block text-xs uppercase font-extrabold tracking-wider text-zinc-950 mb-1.5">
                    {t.inputClientCompany}
                  </label>
                  <input
                    type="text"
                    required
                    value={editCompany}
                    onChange={(e) => setEditCompany(e.target.value)}
                    className="w-full bg-[#FAF9F6] border-2 border-zinc-200 rounded-lg px-3 py-2.5 text-sm focus:border-black focus:outline-none font-black text-zinc-900"
                  />
                </div>
              )}

              {/* Action bar */}
              <div className="flex justify-end space-x-3 pt-5 border-t border-zinc-200">
                <button
                  type="button"
                  onClick={() => setEditingClient(null)}
                  className="px-6 py-3 border-2 border-zinc-300 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-[#FAF9F6] transition-colors"
                >
                  {t.cancelBtn}
                </button>
                <button
                  type="submit"
                  className="px-8 py-3 bg-zinc-900 hover:bg-black text-white rounded-xl text-xs font-extrabold uppercase tracking-wider flex items-center space-x-1.5 shadow-md"
                >
                  <Check className="w-4 h-4 text-white" />
                  <span>{language === 'sq' ? 'Përpërditëso' : 'Update Partner'}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* STATE-CONTROLLED BILINGUAL CONFIRMATION DIALOG MODAL (Iframe sandbox compliant) */}
      {confirmModal && confirmModal.isOpen && (
        <div className="fixed inset-0 bg-black/55 z-[9999] flex items-center justify-center p-4 backdrop-blur-xs animate-fade-in select-none">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl p-6 space-y-4 border border-zinc-100">
            <div className="flex items-center space-x-3 text-red-650">
              <span className="text-2xl">⚠️</span>
              <h4 className="font-serif text-sm font-bold text-zinc-900 uppercase tracking-wide">
                {confirmModal.title}
              </h4>
            </div>
            <p className="text-xs text-[#70706B] leading-relaxed font-semibold">
              {confirmModal.message}
            </p>
            <div className="flex space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="flex-1 py-2 bg-[#FAF9F6] hover:bg-zinc-100 text-zinc-800 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors border"
              >
                {language === 'sq' ? 'Anulo' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  confirmModal.onConfirm();
                  setConfirmModal(null);
                }}
                className="flex-1 py-1 px-3 bg-red-650 hover:bg-red-700 text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-colors shadow-xs"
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
