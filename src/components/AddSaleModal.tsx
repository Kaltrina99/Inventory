import React, { useState, useEffect } from 'react';
import { Dress, Client, Sale, SaleItem } from '../types';
import { X, Plus, Trash2, ShoppingBag, Search, Tag, UserPlus } from 'lucide-react';
import { Language, getTranslation } from '../translations';

interface AddSaleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (newSale: Sale) => void;
  dresses: Dress[];
  clients: Client[];
  setClients: React.Dispatch<React.SetStateAction<Client[]>>;
  language: Language;
}

export function AddSaleModal({
  isOpen,
  onClose,
  onSave,
  dresses,
  clients,
  setClients,
  language
}: AddSaleModalProps) {
  const t = getTranslation(language);

  // Core transaction fields
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [clientType, setClientType] = useState<'existing' | 'new'>('existing');

  // New Client fields
  const [newClientName, setNewClientName] = useState('');
  const [newClientHandle, setNewClientHandle] = useState('@');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [newClientType, setNewClientType] = useState<'individual' | 'wholesale'>('wholesale');
  const [newClientEmail, setNewClientEmail] = useState('');

  // Cart logic
  const [cartItems, setCartItems] = useState<Omit<SaleItem, 'id'>[]>([]);

  // Item builder fields (temporary additions) 
  const [builderDressId, setBuilderDressId] = useState<string>('');
  const [builderSize, setBuilderSize] = useState<'38' | '40' | '42' | '44' | '46' | '48' | '50'>('38');
  const [builderQty, setBuilderQty] = useState<number>(1);
  const [builderPrice, setBuilderPrice] = useState<string>('');
  const [builderColor, setBuilderColor] = useState<string>('');
  const [customOverrideColor, setCustomOverrideColor] = useState<string>('');

  // Shipping & source options
  const [orderSource, setOrderSource] = useState<'Instagram' | 'WhatsApp' | 'In-Store' | 'Wholesale Portal'>('Instagram');
  const [orderStatus, setOrderStatus] = useState<'Completed' | 'Pending Dispatch' | 'Reserved'>('Completed');

  const selectedClient = clients.find(c => c.id === selectedClientId);

  // When dress selection changes, auto-populate unit price and color
  useEffect(() => {
    if (builderDressId) {
      const dress = dresses.find(d => d.id === builderDressId);
      if (dress) {
        const availableColors = dress.colors || (dress.color ? [dress.color] : ['Gold']);
        setBuilderColor(availableColors[0] || 'Gold');
        // If client is wholesale, default to wholesale pricing; else default to retail pricing
        const isWholesale = clientType === 'new' 
          ? newClientType === 'wholesale' 
          : (selectedClient?.type === 'wholesale');
        
        const price = isWholesale ? dress.wholesalePrice : dress.retailPrice;
        setBuilderPrice(price.toString());
      }
    }
  }, [builderDressId, clientType, newClientType, selectedClientId]);

  // Set default dress selection when dialog opens
  useEffect(() => {
    if (isOpen && dresses.length > 0 && !builderDressId) {
      setBuilderDressId(dresses[0].id);
    }
  }, [isOpen, dresses]);

  if (!isOpen) return null;

  // Add item from builder layout to the current transaction cart
  const handleAddItemToCart = () => {
    if (!builderDressId) return;
    const dress = dresses.find(d => d.id === builderDressId);
    if (!dress) return;

    const qty = Math.max(1, builderQty);
    const priceNum = Math.max(0, parseFloat(builderPrice) || 0);
    const finalColor = builderColor === 'custom-override' ? (customOverrideColor.trim() || 'Custom') : builderColor;

    const newItem: Omit<SaleItem, 'id'> = {
      dressId: dress.id,
      dressCode: dress.code,
      color: finalColor || dress.color,
      sizeSelected: builderSize,
      quantity: qty,
      unitPrice: priceNum,
      totalPrice: qty * priceNum
    };

    setCartItems(prev => [...prev, newItem]);
    
    // Decrement temporary selection state if needed, or leave to let them stack up more
    setBuilderQty(1);
  };

  const handleRemoveFromCart = (index: number) => {
    setCartItems(prev => prev.filter((_, idx) => idx !== index));
  };

  const cartGrandTotal = cartItems.reduce((sum, item) => sum + item.totalPrice, 0);

  // Submit complete transaction
  const handleSubmitTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      alert(language === 'sq' ? 'Koshit tuaj i duhet të paktën 1 fustan!' : 'Add at least 1 luxury gown to process the transaction!');
      return;
    }

    // Resolve or create Client
    let finalClient: Client;
    if (clientType === 'new') {
      if (!newClientName.trim()) {
        alert(language === 'sq' ? 'Emri i klientit kërkohet.' : 'Client name is required.');
        return;
      }
      const cleanHandle = newClientHandle.startsWith('@') ? newClientHandle : `@${newClientHandle}`;
      const newCreatedClient: Client = {
        id: `client-${Date.now()}`,
        name: newClientName.trim(),
        handle: cleanHandle.trim(),
        phone: newClientPhone.replace(/\D/g, '') || '',
        type: newClientType,
        email: newClientEmail.trim() || `${newClientName.toLowerCase().replace(/\s+/g, '')}@example.com`
      };

      setClients(prev => [...prev, newCreatedClient]);
      finalClient = newCreatedClient;
    } else {
      const existing = clients.find(c => c.id === selectedClientId);
      if (!existing) {
        // Walk-in Guest fallback
        finalClient = {
          id: 'walk-in',
          name: language === 'sq' ? 'Klient pa Regjistrim' : 'Walk-In Guest',
          handle: '@walk_in',
          phone: '',
          type: 'individual',
          email: 'walk-in@aurelia.com'
        };
      } else {
        finalClient = existing;
      }
    }

    // Assign final complete sale object
    const finalCartItems: SaleItem[] = cartItems.map((item, index) => ({
      ...item,
      id: `item-${Date.now()}-${index}`
    }));

    const newSale: Sale = {
      id: `sale-${Date.now()}`,
      clientId: finalClient.id,
      clientName: finalClient.name,
      clientHandle: finalClient.handle,
      date: new Date().toISOString().split('T')[0],
      items: finalCartItems,
      totalPrice: cartGrandTotal,
      isOnlineOrder: orderSource === 'Instagram' || orderSource === 'WhatsApp',
      orderSource: orderSource,
      status: orderStatus
    };

    onSave(newSale);

    // Reset fields
    setSelectedClientId('');
    setClientType('existing');
    setNewClientName('');
    setNewClientHandle('@');
    setNewClientPhone('');
    setNewClientType('wholesale');
    setNewClientEmail('');
    setCartItems([]);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-xs select-none overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden animate-fade-in animate-duration-150 my-8 flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="p-6 border-b border-[#E5E5E1] flex justify-between items-center bg-[#FAF9F6] shrink-0">
          <div>
            <span className="text-xs tracking-widest uppercase text-amber-700 font-bold block mb-1">
              {language === 'sq' ? '📋 REGJISTRIMI I SHITJES' : '📋 NEW INVOICE REGISTRATION'}
            </span>
            <h3 className="font-serif text-lg font-black text-[#1A1A1A]">
              {language === 'sq' ? 'Krijo Faturë të Re me shumë artikuj' : 'Process New Multi-Gown Sale'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-[#E5E5E1] flex items-center justify-center hover:bg-zinc-300 font-mono text-xl font-bold transition-all"
          >
            ×
          </button>
        </div>

        {/* Modal Content */}
        <form onSubmit={handleSubmitTransaction} className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* STEP 1: Associate Boutique/Client */}
          <div className="space-y-4 p-4 bg-[#FAF9F6] border-2 border-zinc-200 rounded-xl">
            <h4 className="font-serif text-sm font-bold text-[#1A1A1A] border-b pb-2 border-zinc-200 flex items-center space-x-1">
              <span>👤</span>
              <span>{language === 'sq' ? 'Mënyra e Regjistrimit të Klientit:' : 'Choose Buyer Category:'}</span>
            </h4>

            <div className="flex space-x-2">
              <button
                type="button"
                onClick={() => setClientType('existing')}
                className={`flex-1 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider border-2 transition-colors ${
                  clientType === 'existing' 
                    ? 'bg-zinc-900 text-white border-zinc-900 shadow-xs' 
                    : 'bg-white text-zinc-700 border-zinc-300 hover:border-zinc-400'
                }`}
              >
                {language === 'sq' ? '1. Partner i Regjistruar' : '1. Registered Partner'}
              </button>
              <button
                type="button"
                onClick={() => setClientType('new')}
                className={`flex-1 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider border-2 transition-colors ${
                  clientType === 'new' 
                    ? 'bg-zinc-900 text-white border-zinc-900 shadow-xs' 
                    : 'bg-white text-zinc-700 border-zinc-300 hover:border-zinc-400'
                }`}
              >
                ➕ {language === 'sq' ? '2. Regjistro të Ri / Walk-in' : '2. Add New / Walk-In'}
              </button>
            </div>

            {clientType === 'existing' ? (
              <div className="space-y-1.5">
                <label className="block text-xs uppercase tracking-wider font-extrabold text-zinc-700">
                  {language === 'sq' ? 'Selekto Klientin nga Lista:' : 'Pick registered buyer details:'}
                </label>
                <select
                  value={selectedClientId}
                  onChange={(e) => setSelectedClientId(e.target.value)}
                  className="w-full bg-white border-2 border-zinc-200 rounded-lg px-3 py-2.5 text-sm font-bold focus:border-black focus:outline-none"
                >
                  <option value="">{language === 'sq' ? '-- Zgjidh Klientin --' : '-- Choose registered client --'}</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.type === 'wholesale' ? (c.company || 'Wholesale') : 'Retail'}) - {c.handle}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-zinc-500 font-medium">
                  {language === 'sq' ? 'Lini bosh për "Klient pa Regjistrim / Walk-In"' : 'Leave empty for "Quick Walk-In Guest"'}
                </p>
              </div>
            ) : (
              <div className="space-y-4 pt-2 animate-fade-in font-sans">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-extrabold text-zinc-700 mb-1">
                      {language === 'sq' ? 'Emri i Klientit (Butikut) *' : 'Client/Boutique Name *'}
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Elena Bridal"
                      value={newClientName}
                      onChange={(e) => setNewClientName(e.target.value)}
                      className="w-full bg-white border-2 border-zinc-200 rounded-lg px-3 py-2.5 text-sm font-bold focus:outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-extrabold text-zinc-700 mb-1">
                      {language === 'sq' ? 'Llogaria Instagram' : 'IG Handle *'}
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. @elena_boutique"
                      value={newClientHandle}
                      onChange={(e) => setNewClientHandle(e.target.value)}
                      className="w-full bg-white border-2 border-zinc-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-black font-mono font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-extrabold text-[#70706B] mb-1">
                      {language === 'sq' ? 'Lloji i Klientit' : 'Partner Tier'}
                    </label>
                    <select
                      value={newClientType}
                      onChange={(e) => setNewClientType(e.target.value as any)}
                      className="w-full bg-white border-2 border-zinc-200 rounded-lg px-3 py-2 text-sm font-bold focus:outline-none"
                    >
                      <option value="wholesale">Wholesale Boutique</option>
                      <option value="individual">Private Customer (Retail)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-extrabold text-zinc-700 mb-1">
                      {language === 'sq' ? 'WhatsApp Numër' : 'WhatsApp Phone *'}
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 355691234567"
                      value={newClientPhone}
                      onChange={(e) => setNewClientPhone(e.target.value)}
                      className="w-full bg-white border-2 border-zinc-200 rounded-lg px-3 py-2 text-sm focus:outline-none font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider font-extrabold text-[#70706B] mb-1">
                      {language === 'sq' ? 'Email (Opsional)' : 'Email'}
                    </label>
                    <input
                      type="email"
                      placeholder="e.g. elena@bridal.com"
                      value={newClientEmail}
                      onChange={(e) => setNewClientEmail(e.target.value)}
                      className="w-full bg-white border-2 border-zinc-200 rounded-lg px-3 py-2 text-sm focus:outline-none font-bold"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* STEP 2: Add Dress Gowns (Item Builder Interface) */}
          <div className="space-y-4 p-4 bg-white border-2 border-zinc-200 rounded-xl shadow-xs">
            <h4 className="font-serif text-sm font-bold text-amber-800 border-b pb-2 border-zinc-200 flex items-center space-x-1">
              <span>👗</span>
              <span>{language === 'sq' ? 'Zgjidhni modelet dhe sasinë për t\'i shtuar faturës:' : 'Select Styles and Sizing Numbers to add:'}</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
              <div className="md:col-span-4">
                <label className="block text-xs uppercase tracking-wider font-extrabold text-zinc-700 mb-1">
                  {language === 'sq' ? 'Zgjidh Modelin' : 'Choose Gown style *'}
                </label>
                <select
                  value={builderDressId}
                  onChange={(e) => setBuilderDressId(e.target.value)}
                  className="w-full bg-[#FAF9F6] border-2 border-zinc-200 rounded-lg px-2.5 py-2.5 text-sm focus:outline-none uppercase font-mono font-black text-zinc-900"
                >
                  <option value="">-- Choose style --</option>
                  {dresses.filter(d => !d.isArchived).map(d => (
                    <option key={d.id} value={d.id}>
                      {d.code} - {d.brand} ({d.color})
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs uppercase tracking-wider font-extrabold text-zinc-700 mb-1">
                  {language === 'sq' ? 'Masa' : 'Size'}
                </label>
                <select
                  value={builderSize}
                  onChange={(e) => setBuilderSize(e.target.value as any)}
                  className="w-full bg-[#FAF9F6] border-2 border-zinc-200 rounded-lg px-2.5 py-2.5 text-sm focus:outline-none font-black text-zinc-950"
                >
                  <option value="38">38</option>
                  <option value="40">40</option>
                  <option value="42">42</option>
                  <option value="44">44</option>
                  <option value="46">46</option>
                  <option value="48">48</option>
                  <option value="50">50</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs uppercase tracking-wider font-extrabold text-zinc-700 mb-1">
                  {language === 'sq' ? 'Sasia' : 'Qty'}
                </label>
                <input
                  type="number"
                  min="1"
                  value={builderQty}
                  onChange={(e) => setBuilderQty(parseInt(e.target.value) || 1)}
                  className="w-full bg-[#FAF9F6] border-2 border-zinc-200 rounded-lg px-2 py-2 text-sm focus:outline-none font-mono text-center font-black"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs uppercase tracking-wider font-extrabold text-zinc-700 mb-1">
                  {language === 'sq' ? 'Ngjyra' : 'Color *'}
                </label>
                {(() => {
                  const d = dresses.find(dr => dr.id === builderDressId);
                  const availableColors = d?.colors || (d?.color ? [d.color] : ['Gold']);
                  return (
                    <select
                      value={builderColor}
                      onChange={(e) => setBuilderColor(e.target.value)}
                      className="w-full bg-[#FAF9F6] border-2 border-zinc-200 rounded-lg px-2 py-2 text-sm focus:outline-none font-black text-zinc-900"
                    >
                      {availableColors.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                      <option value="custom-override">{language === 'sq' ? '+ Ngjyrë tjetër...' : '+ Other custom color...'}</option>
                    </select>
                  );
                })()}
                {builderColor === 'custom-override' && (
                  <input
                    type="text"
                    required
                    placeholder="e.g. Lavender"
                    value={customOverrideColor}
                    onChange={(e) => setCustomOverrideColor(e.target.value)}
                    className="w-full bg-[#FAF9F6] border-2 border-zinc-200 rounded-lg px-2 py-1 text-xs mt-1.5 focus:outline-none font-bold text-zinc-900 animate-fade-in"
                  />
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs uppercase tracking-wider font-extrabold text-[#70706B] mb-1">
                  {language === 'sq' ? 'Çmimi (€)' : 'Unit Price *'}
                </label>
                <input
                  type="number"
                  min="0"
                  value={builderPrice}
                  onChange={(e) => setBuilderPrice(e.target.value)}
                  className="w-full bg-[#FAF9F6] border-2 border-zinc-200 rounded-lg px-2 py-2 text-sm focus:outline-none font-black font-mono text-amber-950"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleAddItemToCart}
                className="w-full py-3 bg-zinc-900 hover:bg-black text-white rounded-xl flex items-center justify-center transition-all font-bold text-xs space-x-2"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>{language === 'sq' ? 'SHTO KËTË ARTIKULL NË KOSH 🛒' : 'ADD THIS GOWN TO CART 🛒'}</span>
              </button>
            </div>

            {/* In-stock count helpers */}
            {builderDressId && (
              <div className="p-3 bg-[#FAF9F6] border border-dashed rounded-lg text-xs text-zinc-650 font-sans flex flex-wrap gap-2.5 shadow-xs">
                <span className="font-extrabold text-[#1A1A1A]">{language === 'sq' ? 'Stoku Gjendje:' : 'Available Stock:'}</span>
                {(() => {
                  const d = dresses.find(dr => dr.id === builderDressId);
                  if (!d) return null;
                  return Object.entries(d.sizes).map(([sz, stock]) => (
                    <span key={sz} className={`px-2 py-0.5 rounded font-mono font-bold ${stock > 0 ? 'bg-amber-100 text-amber-950 border border-amber-200' : 'bg-zinc-100 text-zinc-300'}`}>
                      EU-{sz}: {stock}
                    </span>
                  ));
                })()}
              </div>
            )}
          </div>

          {/* STEP 3: Current Invoice Cart List */}
          <div className="space-y-3">
            <label className="block text-xs uppercase tracking-wider font-black text-zinc-900">
              🛒 {language === 'sq' ? 'Artikujt e Faturës (' : 'Checkout Invoice ('}{cartItems.length} {language === 'sq' ? 'stilet e zgjedhura)' : 'styling counts)'}
            </label>

            {cartItems.length === 0 ? (
              <div className="border-2 border-dashed border-zinc-250 bg-[#FAF9F6] rounded-xl p-8 text-center text-sm font-bold text-zinc-500 font-sans">
                {language === 'sq' ? 'Koshi është bosh. Klikoni butonin "+ SHTO KËTË ARTIKULL NË KOSH" për të mbushur faturën.' : 'Your invoice has no items. Select styles above and click "+ ADD...".'}
              </div>
            ) : (
              <div className="space-y-2 max-h-[220px] overflow-y-auto border-2 border-zinc-200 p-2 bg-zinc-50 rounded-xl animate-fade-in">
                {cartItems.map((item, index) => (
                  <div
                    key={index}
                    className="p-3 bg-white border-2 border-zinc-200 rounded-lg flex justify-between items-center text-sm hover:border-black transition-colors shadow-xs"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-black text-zinc-950 uppercase text-sm">
                          {item.dressCode}
                        </span>
                        <span className="text-xs bg-zinc-100 text-[#70706B] px-2 py-0.5 rounded-md font-bold">
                          EU-{item.sizeSelected}
                        </span>
                        {item.color && (
                          <span className="text-xs bg-amber-50 text-amber-950 border border-amber-200 px-2 py-0.5 rounded-md font-extrabold">
                            🎨 {item.color}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-600 font-bold font-mono">
                        {item.quantity} copë × €{item.unitPrice} 
                      </p>
                    </div>

                    <div className="flex items-center space-x-4 shrink-0">
                      <span className="font-mono font-black text-zinc-950 text-sm">
                        €{item.totalPrice.toLocaleString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveFromCart(index)}
                        className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all"
                        title="Remove"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* STEP 4: Checkout details (Channel & status) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase font-extrabold tracking-wider text-[#70706B] mb-1.5">
                {language === 'sq' ? 'Kanali Burimi i Blerjes' : 'Placement Source'}
              </label>
              <select
                value={orderSource}
                onChange={(e) => setOrderSource(e.target.value as any)}
                className="w-full bg-[#FAF9F6] border-2 border-zinc-200 rounded-lg px-3 py-2.5 text-sm font-bold focus:outline-none"
              >
                <option value="Instagram">Instagram Direct (@aurelia_evening)</option>
                <option value="WhatsApp">WhatsApp Link</option>
                <option value="In-Store">In-Store Walk-In POS</option>
                <option value="Wholesale Portal">Wholesale Salon Portal</option>
              </select>
            </div>

            <div>
              <label className="block text-xs uppercase font-extrabold tracking-wider text-zinc-700 mb-1.5">
                {language === 'sq' ? 'Statusi i Porosisë' : 'Process Status'}
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { label: language === 'sq' ? 'E Kryer' : 'Completed', val: 'Completed' },
                  { label: language === 'sq' ? 'Dërgim' : 'Pending', val: 'Pending Dispatch' },
                  { label: language === 'sq' ? 'Rezervuar' : 'Reserved', val: 'Reserved' },
                ].map(item => (
                  <button
                    key={item.val}
                    type="button"
                    onClick={() => setOrderStatus(item.val as any)}
                    className={`py-2.5 rounded-lg text-xs font-bold transition-all border-2 ${
                      orderStatus === item.val
                        ? 'bg-zinc-900 text-white border-zinc-900 shadow-xs'
                        : 'bg-white text-zinc-700 border-zinc-300 hover:border-black'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Running total footer banner */}
          <div className="bg-[#1A1A1A] text-amber-200 p-5 rounded-xl flex items-center justify-between font-mono border-2 border-black shadow-inner">
            <span className="text-xs tracking-wider text-zinc-300 font-bold uppercase font-sans">
              {language === 'sq' ? 'TOTALI I SHITJES' : 'GROSS CART INVOICE'}
            </span>
            <span className="font-extrabold text-2xl">
              €{cartGrandTotal.toLocaleString()}
            </span>
          </div>

          {/* Action strip */}
          <div className="flex justify-end space-x-2.5 pt-5 border-t border-[#F0F0EE] shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 border-2 border-zinc-300 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-[#FAF9F6] transition-colors"
            >
              {t.cancelBtn}
            </button>
            <button
              type="submit"
              disabled={cartItems.length === 0}
              className="px-8 py-3 bg-zinc-900 hover:bg-black text-white rounded-xl text-xs font-extrabold uppercase tracking-wider disabled:bg-zinc-300 disabled:text-zinc-500 disabled:cursor-not-allowed flex items-center space-x-1.5 shadow-md"
            >
              <ShoppingBag className="w-4 h-4 mr-0.5 text-white" />
              <span>{language === 'sq' ? 'KRIJO FATURËN SHITËSE' : 'COMPLETE CHECKOUT & RECORD'}</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
