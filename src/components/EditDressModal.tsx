import React, { useState, useEffect } from 'react';
import { Dress } from '../types';
import { Check, Trash2, Film, Image } from 'lucide-react';
import { Language, getTranslation, formatColorName } from '../translations';

interface EditDressModalProps {
  dress: Dress;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedDress: Dress) => void;
  language: Language;
}

export function EditDressModal({
  dress,
  isOpen,
  onClose,
  onSave,
  language,
}: EditDressModalProps) {
  const t = getTranslation(language);

  // Form input states
  const [code, setCode] = useState(dress.code);
  const [brand, setBrand] = useState(dress.brand);
  const [collection, setCollection] = useState(dress.collection);
  const [createdAt, setCreatedAt] = useState(dress.createdAt || '');
  const [purchasePrice, setPurchasePrice] = useState(dress.purchasePrice.toString());
  const [borderCost, setBorderCost] = useState(dress.borderCost.toString());
  const [retailPrice, setRetailPrice] = useState(dress.retailPrice.toString());
  const [wholesalePrice, setWholesalePrice] = useState(dress.wholesalePrice.toString());
  const [wholesaleMinQty, setWholesaleMinQty] = useState(dress.wholesaleMinQty.toString());
  const [description, setDescription] = useState(dress.description || '');
  const [isArchived, setIsArchived] = useState(!!dress.isArchived);

  // Media state supporting multiple photos and videos
  const [mediaList, setMediaList] = useState<{ id: string; type: 'image' | 'video'; url: string; name: string }[]>([]);

  // Multiple colors support
  const COLOR_OPTIONS = [
    'Gold / Flori',
    'Midnight Blue / Blu e Errët',
    'Emerald Green / Jeshil Emerald',
    'Champagne Gold / Shampanjë',
    'Rose Pink / Rozë e Çelur',
    'Crimson Red / E Kuqe e Errët',
    'Royal Blue / Blu Mbretërore',
    'Classic Black / E Zezë Klasike',
    'Pure White / E Bardhë e Pastër',
    'Lavender / Jargavan',
    'Peach / Pjeshkë'
  ];
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [customColorEn, setCustomColorEn] = useState('');
  const [customColorSq, setCustomColorSq] = useState('');

  const handleToggleColor = (col: string) => {
    if (selectedColors.includes(col)) {
      if (selectedColors.length > 1) {
        setSelectedColors(selectedColors.filter(c => c !== col));
      }
    } else {
      setSelectedColors([...selectedColors, col]);
    }
  };

  // Sizes stock
  const [size38, setSize38] = useState(dress.sizes['38'].toString());
  const [size40, setSize40] = useState(dress.sizes['40'].toString());
  const [size42, setSize42] = useState(dress.sizes['42'].toString());
  const [size44, setSize44] = useState(dress.sizes['44'].toString());
  const [size46, setSize46] = useState(dress.sizes['46'].toString());
  const [size48, setSize48] = useState(dress.sizes['48'].toString());
  const [size50, setSize50] = useState(dress.sizes['50'].toString());

  const [activeFormTab, setActiveFormTab] = useState<'info' | 'media' | 'pricing_stock'>('info');

  useEffect(() => {
    setCode(dress.code);
    setBrand(dress.brand);
    setCollection(dress.collection);
    setCreatedAt(dress.createdAt || new Date().toISOString().split('T')[0]);
    setPurchasePrice(dress.purchasePrice.toString());
    setBorderCost(dress.borderCost.toString());
    setRetailPrice(dress.retailPrice.toString());
    setWholesalePrice(dress.wholesalePrice.toString());
    setWholesaleMinQty(dress.wholesaleMinQty.toString());
    setDescription(dress.description || '');
    setSelectedColors(dress.colors || (dress.color ? [dress.color] : ['Gold / Flori']));
    setIsArchived(!!dress.isArchived);
    
    // Set media list
    setMediaList(dress.media || (dress.image ? [{ id: 'legacy-img', type: 'image', url: dress.image, name: 'Main image' }] : []));
    
    setSize38(dress.sizes['38'].toString());
    setSize40(dress.sizes['40'].toString());
    setSize42(dress.sizes['42'].toString());
    setSize44(dress.sizes['44'].toString());
    setSize46(dress.sizes['46'].toString());
    setSize48(dress.sizes['48'].toString());
    setSize50(dress.sizes['50'].toString());
  }, [dress, isOpen]);

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      Array.from(e.target.files).forEach((file: any) => {
        const reader = new FileReader();
        const fileType = file.type.startsWith('video/') ? 'video' : 'image';
        reader.onloadend = () => {
          const newItem = {
            id: `media-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
            type: fileType as 'image' | 'video',
            url: reader.result as string,
            name: file.name
          };
          setMediaList(prev => [...prev, newItem]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleRemoveMedia = (id: string) => {
    setMediaList(prev => prev.filter(item => item.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;

    const updatedSizes = {
      '38': Math.max(0, parseInt(size38) || 0),
      '40': Math.max(0, parseInt(size40) || 0),
      '42': Math.max(0, parseInt(size42) || 0),
      '44': Math.max(0, parseInt(size44) || 0),
      '46': Math.max(0, parseInt(size46) || 0),
      '48': Math.max(0, parseInt(size48) || 0),
      '50': Math.max(0, parseInt(size50) || 0),
    };

    const totalStock = Object.values(updatedSizes).reduce((acc, curr) => acc + curr, 0);
    
    let status: Dress['status'] = 'In Stock';
    if (totalStock === 0) status = 'Out of Stock';
    else if (totalStock < 5) status = 'Low Stock';

    const firstImage = mediaList.find(m => m.type === 'image')?.url || '';

    const updatedDress: Dress = {
      ...dress,
      isArchived,
      code: code.trim().toUpperCase(),
      brand: brand.trim(),
      collection: collection.trim(),
      colors: selectedColors,
      color: selectedColors.join(', '),
      createdAt,
      purchasePrice: parseFloat(purchasePrice) || 0,
      borderCost: parseFloat(borderCost) || 0,
      retailPrice: parseFloat(retailPrice) || 0,
      wholesalePrice: parseFloat(wholesalePrice) || 0,
      wholesaleMinQty: parseInt(wholesaleMinQty) || 12,
      sizes: updatedSizes,
      totalStock,
      description: description.trim(),
      media: mediaList,
      image: firstImage,
      status,
    };

    onSave(updatedDress);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs select-none">
      <div className="bg-[#FCFCFA] rounded-3xl w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-[0_30px_70px_rgba(0,0,0,0.18)] flex flex-col border border-[#EBE8E0] scale-in">
        
        {/* Header */}
        <div className="p-6 md:p-8 border-b border-[#EAE7DF] flex justify-between items-start bg-white relative">
          <div className="space-y-1">
            <span className="text-[9px] tracking-[0.25em] uppercase text-[#C48B58] font-black block">
              {language === 'sq' ? 'Përditëso Modelin Ekzistues' : 'Revise Luxury Entry'}
            </span>
            <h3 className="font-serif text-xl md:text-2xl text-[#1A1A1A] font-medium tracking-tight">
              {language === 'sq' ? 'Modifiko Fustanin' : 'Edit Gown Details'}
            </h3>
            <p className="text-[10px] text-zinc-450 font-medium">
              {language === 'sq' ? 'Ndryshimet do të ruhen nё katalog nё çast' : 'Recalibrate pricing structures, media assets or size quantities instantly'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#FAF9F5] border border-[#EAE7DF] flex items-center justify-center text-[#1A1A1A] hover:bg-zinc-950 hover:text-white hover:border-black text-sm transition-all duration-150 cursor-pointer shadow-2xs"
          >
            ×
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">
          
          {/* Tabs bar */}
          <div className="px-6 md:px-8 bg-white border-b border-[#EAE7DF] flex space-x-1 shrink-0">
            {[
              { id: 'info', labelSq: 'Detajet e Stilit', labelEn: 'Style Details', icon: '✨' },
              { id: 'media', labelSq: 'Foto & Video', labelEn: 'Media Vault', icon: '📸', count: mediaList.length },
              { id: 'pricing_stock', labelSq: 'Financat & Stoku', labelEn: 'Pricing & Sizing', icon: '📊' }
            ].map((tab) => {
              const isActive = activeFormTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFormTab(tab.id as any)}
                  className={`py-3.5 px-4 text-[10px] font-bold uppercase tracking-widest border-b-2 transition-all cursor-pointer flex items-center space-x-2 ${
                    isActive
                      ? 'border-[#C48B58] text-[#1A1A1A] font-black'
                      : 'border-transparent text-zinc-400 hover:text-zinc-800'
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span>{language === 'sq' ? tab.labelSq : tab.labelEn}</span>
                  {typeof tab.count === 'number' && (
                    <span className="ml-1 px-2 py-0.5 bg-amber-100 text-amber-950 font-mono font-black text-[9px] rounded-full">
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* TAB 1: DETAILS & INFO */}
          {activeFormTab === 'info' && (
            <div className="space-y-4 animate-fade-in">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    {language === 'sq' ? 'Kodi i Fustanit *' : 'Style Code *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-[#E5E5E1] rounded-lg px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none font-mono uppercase font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    {language === 'sq' ? 'Marka / Dizajneri *' : 'Designer Brand *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-[#E5E5E1] rounded-lg px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    {language === 'sq' ? 'Sezoni / Koleksioni *' : 'Collection Period *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={collection}
                    onChange={(e) => setCollection(e.target.value)}
                    className="w-full bg-[#FAF9F6] border border-[#E5E5E1] rounded-lg px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">
                    {language === 'sq' ? 'Statusi i Arkivimit *' : 'Archive Status *'}
                  </label>
                  <select
                    value={isArchived ? 'archived' : 'active'}
                    onChange={(e) => setIsArchived(e.target.value === 'archived')}
                    className="w-full bg-[#FAF9F6] border border-[#E5E5E1] rounded-lg px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none font-semibold"
                  >
                    <option value="active">
                      {language === 'sq' ? '🟢 Aktiv' : '🟢 Active'}
                    </option>
                    <option value="archived">
                      {language === 'sq' ? '📁 Arkivuar' : '📁 Archived'}
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  {language === 'sq' ? 'Data e Shtimit *' : 'Date Added *'}
                </label>
                <input
                  type="date"
                  required
                  value={createdAt}
                  onChange={(e) => setCreatedAt(e.target.value)}
                  className="w-full bg-[#FAF9F6] border border-[#E5E5E1] rounded-lg px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none font-mono font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  {language === 'sq' ? 'Ngjyrat e Fustanit *' : 'Dress Colors *'}
                </label>
                
                {/* Selected colors */}
                <div className="flex flex-wrap gap-1 mb-2 p-1.5 border border-[#E5E5E1] bg-white rounded-lg min-h-[40px]">
                  {selectedColors.map(c => (
                    <span key={c} className="flex items-center bg-amber-50 border border-amber-200 text-amber-950 font-semibold px-2 py-0.5 rounded-md text-xs space-x-1 shadow-xs">
                      <span>{formatColorName(c, language)}</span>
                      <button 
                        type="button" 
                        onClick={() => selectedColors.length > 1 && setSelectedColors(selectedColors.filter(sc => sc !== c))}
                        className="text-amber-700 hover:text-red-700 font-bold ml-1 text-sm leading-none cursor-pointer"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>

                {/* standard toggles */}
                <div className="grid grid-cols-2 gap-1 mb-2 max-h-24 overflow-y-auto border border-zinc-150 p-1.5 rounded-lg bg-[#FAF9F6]">
                  {COLOR_OPTIONS.map(col => {
                    const isSel = selectedColors.includes(col);
                    return (
                      <button
                        key={col}
                        type="button"
                        onClick={() => handleToggleColor(col)}
                        className={`px-2 py-1 text-xs rounded text-left transition-colors font-medium border cursor-pointer ${
                          isSel ? 'bg-[#1A1A1A] border-[#1A1A1A] text-white font-bold' : 'bg-white border-[#E5E5E1] text-zinc-700 hover:bg-zinc-100'
                        }`}
                      >
                        {isSel ? '✓ ' : ''}{formatColorName(col, language)}
                      </button>
                    );
                  })}
                </div>

                {/* Add custom color inline */}
                <div className="bg-[#FAF9F6] p-2.5 rounded-lg border border-[#E5E5E1] space-y-1.5">
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      type="text"
                      className="w-full bg-white border border-[#E5E5E1] rounded px-2 py-1 text-xs font-semibold"
                      placeholder="English (e.g. Silver)"
                      value={customColorEn}
                      onChange={(e) => setCustomColorEn(e.target.value)}
                    />
                    <input
                      type="text"
                      className="w-full bg-white border border-[#E5E5E1] rounded px-2 py-1 text-xs font-semibold"
                      placeholder="Albanian (Salloni)"
                      value={customColorSq}
                      onChange={(e) => setCustomColorSq(e.target.value)}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const enVal = customColorEn.trim();
                      const sqVal = customColorSq.trim();
                      if (enVal || sqVal) {
                        const combined = sqVal ? `${enVal || sqVal} / ${sqVal}` : enVal;
                        if (!selectedColors.includes(combined)) {
                          setSelectedColors([...selectedColors, combined]);
                          setCustomColorEn('');
                          setCustomColorSq('');
                        }
                      }
                    }}
                    className="w-full py-1 bg-[#1A1A1A] hover:bg-black text-white rounded text-xs font-semibold uppercase tracking-wider cursor-pointer"
                  >
                    + Shto Ngjyrë
                  </button>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  {language === 'sq' ? 'Shënime / Përshkrim' : 'Internal Notes / Description'}
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-[#FAF9F6] border border-[#E5E5E1] rounded-lg px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none font-semibold"
                  placeholder={language === 'sq' ? 'Përshkruani materialin ose detaje të porosisë...' : 'Add custom tailoring parameters or note constraints...'}
                />
              </div>
            </div>
          )}

          {/* TAB 2: DESIGNER MEDIA & FILE UPLOADS */}
          {activeFormTab === 'media' && (
            <div className="space-y-4 animate-fade-in bg-zinc-50 p-4 rounded-xl border border-zinc-250">
              <div className="flex justify-between items-center">
                <label className="block text-xs font-bold text-zinc-900 uppercase tracking-wider">
                  {language === 'sq' ? 'Galeria e Fustanit (Foto & Video)' : 'Gown Media Asset Gallery'}
                </label>
                <span className="text-[10px] bg-white border px-2 py-0.5 rounded text-zinc-650 font-mono font-bold">
                  {mediaList.length} {language === 'sq' ? 'skedarë' : 'files'}
                </span>
              </div>

              {/* Drag & Drop File Input (Multiple Supported) */}
              <div 
                className="border border-dashed border-zinc-300 hover:border-zinc-500 rounded-lg p-6 text-center cursor-pointer bg-white transition-colors"
                onClick={() => document.getElementById('edit-media-uploader')?.click()}
              >
                <input
                  id="edit-media-uploader"
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  className="hidden"
                  onChange={handleMediaUpload}
                />
                <span className="text-xl">📁</span>
                <p className="text-xs font-black text-zinc-800 mt-1">
                  {language === 'sq' ? 'Klikoni për të shtuar Foto ose Video' : 'Click to upload Photos or Videos'}
                </p>
                <p className="text-[10px] text-zinc-500 mt-0.5">
                  {language === 'sq' ? 'Zgjidhni skedarë të shumtë nga pajisja' : 'Pick multiple media files from your device'}
                </p>
              </div>

              {/* Render media previews */}
              {mediaList.length > 0 ? (
                <div className="grid grid-cols-4 gap-2 mt-2 pt-2 border-t border-zinc-200 max-h-[220px] overflow-y-auto">
                  {mediaList.map((media) => (
                    <div key={media.id} className="relative group aspect-square rounded-lg border border-zinc-200 overflow-hidden bg-black flex items-center justify-center">
                      {media.type === 'video' ? (
                        <video 
                          src={media.url} 
                          className="w-full h-full object-cover" 
                          muted 
                          playsInline
                        />
                      ) : (
                        <img 
                          src={media.url} 
                          alt={media.name} 
                          className="w-full h-full object-cover" 
                          referrerPolicy="no-referrer"
                        />
                      )}

                      {/* Media Type Icon Overlay */}
                      <div className="absolute top-1 left-1 bg-black/60 text-white p-0.5 rounded text-[10px] pointer-events-none">
                        {media.type === 'video' ? <Film className="w-3 h-3" /> : <Image className="w-3 h-3" />}
                      </div>

                      {/* Delete handler */}
                      <button
                        type="button"
                        onClick={() => handleRemoveMedia(media.id)}
                        className="absolute top-1 right-1 bg-red-600 hover:bg-red-750 text-white rounded p-1 opacity-90 hover:opacity-100 transition-opacity cursor-pointer"
                        title="Delete asset"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>

                      <div className="absolute bottom-0 left-0 right-0 bg-black/75 text-[8px] text-white p-1 truncate text-center font-mono">
                        {media.name}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-zinc-400 italic text-center py-6">
                  {language === 'sq' ? 'Nuk ka foto apo video për këtë fustan.' : 'No photos or videos registered yet.'}
                </p>
              )}
            </div>
          )}

          {/* TAB 3: PRICING & CLOUD STOCK LIMITS */}
          {activeFormTab === 'pricing_stock' && (
            <div className="space-y-4 animate-fade-in">
              {/* Pricing Row */}
              <div className="bg-[#FAF9F6] border border-[#E5E5E1] p-4 rounded-xl space-y-3">
                <span className="block text-xs font-bold text-zinc-800 uppercase tracking-tight">
                  {language === 'sq' ? 'Çmimet e Fustanit (€)' : 'Financial Pricing (€)'}
                </span>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-650 mb-1">
                      {language === 'sq' ? 'Kosto Blerëse (€)' : 'Factory Cost (€)'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={purchasePrice}
                      onChange={(e) => setPurchasePrice(e.target.value)}
                      className="w-full bg-white border border-zinc-205 rounded-lg px-2.5 py-1.5 text-sm font-mono font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-650 mb-1">
                      {language === 'sq' ? 'Taksat e Kufirit (€)' : 'Border Custom (€)'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={borderCost}
                      onChange={(e) => setBorderCost(e.target.value)}
                      className="w-full bg-white border border-zinc-205 rounded-lg px-2.5 py-1.5 text-sm font-mono font-semibold text-amber-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-650 mb-1">
                      {language === 'sq' ? 'Shumicë (€)' : 'Wholesale Rate (€)'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={wholesalePrice}
                      onChange={(e) => setWholesalePrice(e.target.value)}
                      className="w-full bg-white border border-zinc-205 rounded-lg px-2.5 py-1.5 text-sm font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-650 mb-1">
                      {language === 'sq' ? 'Pakicë (€)' : 'Retail Rate (€)'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={retailPrice}
                      onChange={(e) => setRetailPrice(e.target.value)}
                      className="w-full bg-white border border-zinc-205 rounded-lg px-2.5 py-1.5 text-sm font-mono font-bold"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-zinc-600 pt-2 border-t border-zinc-200">
                  <div>
                    {language === 'sq' ? 'Kosto e Plotë:' : 'Total Landed Cost:'} <strong className="text-zinc-900 font-mono font-black">€{(parseFloat(purchasePrice) || 0) + (parseFloat(borderCost) || 0)}</strong>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <span className="font-semibold text-zinc-700">{language === 'sq' ? 'Sasia Min. Shumicë:' : 'Wholesale Min Qty:'}</span>
                    <input
                      type="number"
                      min="1"
                      value={wholesaleMinQty}
                      onChange={(e) => setWholesaleMinQty(e.target.value)}
                      className="w-12 bg-white border border-zinc-200 rounded py-0.5 text-center text-xs font-mono font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* Sizes Stock Grid */}
              <div className="p-4 bg-[#FAF9F6] border border-[#E5E5E1] rounded-xl">
                <span className="block text-xs font-bold text-zinc-800 mb-3 text-center uppercase tracking-tight">
                  {language === 'sq' ? 'Sasia e Stokut për secilën Madhësi (Copë)' : 'Stock Quantity per Size (Pieces)'}
                </span>
                
                <div className="grid grid-cols-7 gap-2 font-mono">
                  {[
                    { label: '38', val: size38, set: setSize38 },
                    { label: '40', val: size40, set: setSize40 },
                    { label: '42', val: size42, set: setSize42 },
                    { label: '44', val: size44, set: setSize44 },
                    { label: '46', val: size46, set: setSize46 },
                    { label: '48', val: size48, set: setSize48 },
                    { label: '50', val: size50, set: setSize50 },
                  ].map(({ label, val, set }) => (
                    <div key={label} className="text-center p-1 bg-white border border-zinc-200 rounded-md">
                      <span className="text-[10px] font-bold text-[#C48B58] block mb-1">{label}</span>
                      <input
                        type="number"
                        min="0"
                        value={val}
                        onChange={(e) => set(e.target.value)}
                        className="w-full text-center bg-zinc-50 border-0 rounded py-1 text-xs font-bold text-zinc-900 focus:bg-white"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Bottom Action Footer Control Bar */}
          <div className="p-6 md:p-8 bg-white border-t border-[#EAE7DF] flex flex-col sm:flex-row justify-between items-center gap-4 shrink-0 font-sans mt-auto">
            <span className="text-[9px] text-[#A1A19D] font-bold tracking-wider text-center sm:text-left">
              * {language === 'sq' ? 'Kujdes: plotësoni të tria skedat përpara ruajtjes' : 'Standard checklist: review and verify metrics in all tabs'}
            </span>
            <div className="flex space-x-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 sm:flex-none px-6 py-2.5 border border-[#DCDAD2] hover:bg-zinc-50 rounded-xl text-xs font-bold uppercase tracking-widest text-[#1A1A1A] transition-colors cursor-pointer"
              >
                {t.cancelBtn}
              </button>
              <button
                type="submit"
                className="flex-1 sm:flex-none px-8 py-2.5 bg-zinc-950 hover:bg-black text-white rounded-xl text-xs font-bold uppercase tracking-widest flex items-center justify-center space-x-2 shadow-md transition-all duration-150 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5 text-white stroke-[2.5]" />
                <span>{language === 'sq' ? 'RUAJ NDRYSHIMET' : 'SAVE GOWN DETAILS'}</span>
              </button>
            </div>
          </div>

        </form>
      </div>
    </div>
  );
}
