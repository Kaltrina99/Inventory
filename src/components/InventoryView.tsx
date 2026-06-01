import React, { useState } from 'react';
import { Dress } from '../types';
import { 
  Plus, 
  Edit2, 
  MessageSquare, 
  Image as ImageIcon, 
  Trash2, 
  Check, 
  Sparkles, 
  LayoutGrid, 
  List as ListIcon,
  Archive,
  RefreshCw,
  FileSpreadsheet,
  SlidersHorizontal
} from 'lucide-react';
import { Language, getTranslation, formatColorName } from '../translations';
import { EditDressModal } from './EditDressModal';

interface InventoryViewProps {
  dresses: Dress[];
  setDresses: React.Dispatch<React.SetStateAction<Dress[]>>;
  searchTerm: string;
  isAddModalOpen: boolean;
  onCloseAddModal: () => void;
  onOpenAlertComposer: (dress: Dress) => void;
  language: Language;
  brands: string[];
  selectedBrand: string;
  setSelectedBrand: (brand: string) => void;
  collections: string[];
  setCollections: React.Dispatch<React.SetStateAction<string[]>>;
}

type ViewMode = 'grid' | 'list';

export function InventoryView({
  dresses,
  setDresses,
  searchTerm,
  isAddModalOpen,
  onCloseAddModal,
  onOpenAlertComposer,
  language,
  brands,
  selectedBrand,
  setSelectedBrand,
  collections,
  setCollections,
}: InventoryViewProps) {
  const t = getTranslation(language);

  const [activeTab, setActiveTab] = useState<'active' | 'archived'>('active');

  interface DressGridCardProps {
  key?: string;
  dress: Dress;
  language: Language;
  t: any;
  activeTab: 'active' | 'archived';
  setEditingDress: (dress: Dress) => void;
  onOpenAlertComposer: (dress: Dress) => void;
  handleArchiveDress: (id: string) => void;
  handleRestoreDress: (id: string) => void;
  handlePermanentDeleteDress: (id: string) => void;
  editingStockDressId: string | null;
  setEditingStockDressId: (id: string | null) => void;
  handleModifySizeStock: (dressId: string, sizeName: keyof Dress['sizes'], delta: number) => void;
}

function DressGridCard({
  dress,
  language,
  t,
  activeTab,
  setEditingDress,
  onOpenAlertComposer,
  handleArchiveDress,
  handleRestoreDress,
  handlePermanentDeleteDress,
  editingStockDressId,
  setEditingStockDressId,
  handleModifySizeStock,
}: DressGridCardProps) {
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);

  // Derive media list or legacy single image
  const mediaItems = dress.media && dress.media.length > 0 
    ? dress.media 
    : [{ id: 'legacy-img', type: 'image' as const, url: dress.image, name: dress.code }];
  
  const currentMedia = mediaItems[activeMediaIndex] || mediaItems[0] || { type: 'image', url: dress.image, name: dress.code };
  const landedCost = dress.purchasePrice + dress.borderCost;

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveMediaIndex((prev) => (prev + 1) % mediaItems.length);
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveMediaIndex((prev) => (prev - 1 + mediaItems.length) % mediaItems.length);
  };

  return (
    <div className="bg-white rounded-xl overflow-hidden border border-zinc-200 shadow-sm flex flex-col justify-between">
      <div>
        <div className="relative aspect-[3/4] overflow-hidden bg-zinc-900 border-b border-zinc-200 group/media">
          {currentMedia.type === 'video' ? (
            <video
              src={currentMedia.url}
              className="w-full h-full object-cover"
              controls
              muted
              playsInline
            />
          ) : (
            <img
              src={currentMedia.url}
              alt={dress.code}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          )}

          {/* Media pagination arrows */}
          {mediaItems.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black text-white w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-opacity opacity-0 group-hover/media:opacity-100"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/60 hover:bg-black text-white w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-opacity opacity-0 group-hover/media:opacity-100"
              >
                ›
              </button>
              
              <div className="absolute bottom-12 inset-x-0 flex justify-center space-x-1">
                {mediaItems.map((_, idx) => (
                  <span
                    key={idx}
                    onClick={(e) => { e.stopPropagation(); setActiveMediaIndex(idx); }}
                    className={`w-1.5 h-1.5 rounded-full cursor-pointer transition-all ${
                      idx === activeMediaIndex ? 'bg-amber-400 w-2.5' : 'bg-gray-400/80'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
          
          {/* Size and Status Pills */}
          <div className="absolute top-2 left-2 flex flex-col space-y-1 items-start">
            <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded shadow-xs text-white ${
              dress.totalStock === 0 ? 'bg-red-700' : dress.totalStock < 5 ? 'bg-amber-600' : 'bg-green-700'
            }`}>
              {dress.totalStock === 0 
                ? (language === 'sq' ? 'JASHTË STOKUT' : 'OUT OF STOCK') 
                : dress.totalStock < 5 
                  ? (language === 'sq' ? 'STOK I ULËT' : 'LOW STOCK') 
                  : (language === 'sq' ? 'NË STOK' : 'AVAILABLE')}
            </span>
            <div className="flex flex-wrap gap-1 max-w-[150px]">
              {(dress.colors || [dress.color || 'Gold']).map((col, idx) => (
                <span key={idx} className="bg-white/95 text-zinc-900 border border-zinc-200 rounded text-[9px] px-1.5 py-0.5 font-semibold shadow-xs">
                  {formatColorName(col, language)}
                </span>
              ))}
            </div>
          </div>

          {/* Style code overlay */}
          <div className="absolute bottom-2 left-2 right-2 bg-black/70 backdrop-blur-xs py-1 rounded text-white text-center font-mono text-[10px] tracking-wider uppercase font-bold border border-white/10">
            {dress.code}
          </div>
        </div>

        <div className="p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-zinc-700 bg-zinc-100 px-2 py-0.5 rounded">{dress.brand}</span>
            <span className="text-zinc-500 font-medium truncate max-w-[110px]">{dress.collection}</span>
          </div>

          <div className="flex items-center justify-between text-xs text-zinc-500 border-t border-zinc-150 pt-2">
            <span>{language === 'sq' ? 'Regjistruar më:' : 'Date Added:'}</span>
            <span className="font-mono text-zinc-700 text-xs font-semibold">
              {dress.createdAt || new Date().toISOString().split('T')[0]}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs text-zinc-500 border-t border-zinc-150 pt-2">
            <div className="text-left">
              <span className="text-[9px] text-zinc-400 uppercase font-semibold block">Wholesale</span>
              <span className="font-mono font-bold text-zinc-800">€{dress.wholesalePrice}</span>
            </div>
            <div className="text-right">
              <span className="text-[9px] text-zinc-400 uppercase font-semibold block">Retail</span>
              <span className="font-mono font-bold text-zinc-900">€{dress.retailPrice}</span>
            </div>
          </div>

          {/* Stock by sizes */}
          <div className="border-t border-zinc-150 pt-2">
            <div className="flex justify-between items-center text-xs text-zinc-700 font-semibold mb-1">
              <span>{language === 'sq' ? 'Stoku për Madhësi:' : 'Stock by Sizes:'}</span>
              <strong className="text-zinc-800 bg-zinc-50 border border-zinc-200 px-1.5 py-0.5 rounded text-[10px]">{dress.totalStock} copë</strong>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center font-mono">
              {Object.entries(dress.sizes).map(([sz, stock]) => (
                <div 
                  key={sz} 
                  onClick={() => setEditingStockDressId(editingStockDressId === dress.id ? null : dress.id)}
                  className={`p-1 border shadow-xs rounded text-[10px] cursor-pointer transition-all hover:scale-105 ${
                    stock > 0 
                      ? 'bg-amber-50 text-amber-950 font-bold border-amber-200' 
                      : 'bg-zinc-50 text-zinc-350 border-zinc-200'
                  }`}
                  title={`EU-${sz}: ${stock}`}
                >
                  <div className="text-[8px] text-zinc-500">{sz}</div>
                  <div className="font-bold leading-none mt-0.5">{stock}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Stock modifier dropdown */}
          {editingStockDressId === dress.id && (
            <div className="p-2 border border-zinc-200 bg-zinc-50 rounded-lg space-y-1.5 text-xs font-sans animate-fade-in mt-2">
              <div className="flex justify-between font-bold text-zinc-700">
                <span>{language === 'sq' ? 'Rregullo Stokun (+/-)' : 'Adjust Stock (+/-)'}</span>
                <button onClick={() => setEditingStockDressId(null)} className="text-zinc-400 hover:text-black font-extrabold text-sm">×</button>
              </div>
              <div className="grid grid-cols-4 gap-1 font-mono text-[9px]">
                {(Object.keys(dress.sizes) as Array<keyof Dress['sizes']>).map(sz => (
                  <div key={sz} className="bg-white border border-zinc-200 rounded p-1 flex items-center justify-between">
                    <span className="font-bold text-zinc-600">{sz}:</span>
                    <div className="flex flex-col">
                      <button type="button" onClick={() => handleModifySizeStock(dress.id, sz, 1)} className="text-amber-800 font-bold hover:scale-110">▲</button>
                      <button type="button" onClick={() => handleModifySizeStock(dress.id, sz, -1)} className="text-zinc-500 font-bold hover:scale-110">▼</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Controller bar */}
      <div className="p-3 border-t border-zinc-150 bg-zinc-50/70 flex justify-between items-center text-xs">
        <span className="font-mono text-zinc-500">Landed: €{landedCost}</span>
        <div className="flex items-center space-x-1.5">
          {activeTab === 'active' ? (
            <>
              <button
                onClick={() => setEditingDress(dress)}
                className="p-1 px-2.5 bg-white border border-zinc-200 rounded text-zinc-700 hover:border-zinc-500 transition-colors"
                title="Edit"
              >
                {language === 'sq' ? 'Ndrysho' : 'Edit'}
              </button>
              <button
                onClick={() => onOpenAlertComposer(dress)}
                className="p-1 px-2 bg-white border border-zinc-200 rounded text-amber-900 font-semibold hover:border-zinc-500 transition-all"
              >
                Share
              </button>
              <button
                onClick={() => handleArchiveDress(dress.id)}
                className="p-1 px-2 bg-white border border-zinc-200 text-zinc-650 hover:bg-zinc-100 rounded transition-colors"
                title="Archive"
              >
                {language === 'sq' ? 'Arkivo' : 'Archive'}
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => handleRestoreDress(dress.id)}
                className="p-1 px-2 bg-zinc-900 hover:bg-black text-white rounded text-[10px] font-semibold transition-colors"
              >
                {language === 'sq' ? 'Rikthe' : 'Restore'}
              </button>
              <button
                onClick={() => handlePermanentDeleteDress(dress.id)}
                className="p-1 px-2 bg-red-600 hover:bg-red-750 text-white rounded text-[10px] font-semibold transition-colors"
              >
                {language === 'sq' ? 'Fshij' : 'Delete'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// Layout presentation mode state: Grid Cards vs Compact List
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    const local = localStorage.getItem('aurelia_inventory_view_mode_v2');
    return (saved => saved === 'list' ? 'list' : 'grid')(local);
  });

  const [mobileListLayout, setMobileListLayout] = useState<'compact' | 'table'>('compact');

  const handleSetViewMode = (mode: ViewMode) => {
    setViewMode(mode);
    localStorage.setItem('aurelia_inventory_view_mode_v2', mode);
  };

  // Filters
  const [selectedCollection, setSelectedCollection] = useState<string>('All');
  const [selectedStockStatus, setSelectedStockStatus] = useState<string>('All');
  const [selectedColorFilter, setSelectedColorFilter] = useState<string>('All');
  
  // Track size stock adjuster
  const [editingStockDressId, setEditingStockDressId] = useState<string | null>(null);

  // Gown detail editing state
  const [editingDress, setEditingDress] = useState<Dress | null>(null);

  // State-controlled confirmation for bypassing iframe native confirm dialog blocks
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    actionText: string;
    onConfirm: () => void;
  } | null>(null);

  // Brand-Colors
  const BRAND_OPTIONS = brands;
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

  // Forms
  const [newCode, setNewCode] = useState('');
  const [newBrand, setNewBrand] = useState(brands[0] || 'Aurelia Elite');
  const [customBrand, setCustomBrand] = useState('');
  const [newCollection, setNewCollection] = useState('Satin Collection');
  const [customCollection, setCustomCollection] = useState('');
  const [newColor, setNewColor] = useState('Gold / Flori');
  const [customColor, setCustomColor] = useState('');
  
  // Multiple colors support
  const [selectedNewColors, setSelectedNewColors] = useState<string[]>(['Gold / Flori']);
  const [customColorEn, setCustomColorEn] = useState('');
  const [customColorSq, setCustomColorSq] = useState('');
  const [newCustomColorInput, setNewCustomColorInput] = useState('');

  // Creation Date / Collection adding date defaults to current YYYY-MM-DD
  const [newCreatedAt, setNewCreatedAt] = useState(() => {
    try {
      return new Date().toISOString().split('T')[0];
    } catch (e) {
      return '2026-05-25';
    }
  });

  const [newPurchasePrice, setNewPurchasePrice] = useState('70');
  const [newBorderCost, setNewBorderCost] = useState('15');
  const [newRetailPrice, setNewRetailPrice] = useState('250');
  const [newWholesalePrice, setNewWholesalePrice] = useState('120');
  const [newMinQty, setNewMinQty] = useState('12');
  const [newDescription, setNewDescription] = useState('');
  
  const [addActiveFormTab, setAddActiveFormTab] = useState<'info' | 'media' | 'pricing_stock'>('info');
  
  // Sizing 38-50
  const [size38, setSize38] = useState('5');
  const [size40, setSize40] = useState('10');
  const [size42, setSize42] = useState('10');
  const [size44, setSize44] = useState('5');
  const [size46, setSize46] = useState('2');
  const [size48, setSize48] = useState('0');
  const [size50, setSize50] = useState('0');

  // Media state supporting multiple photos and videos
  const [newMediaList, setNewMediaList] = useState<{ id: string; type: 'image' | 'video'; url: string; name: string }[]>([]);

  // Dynamic lists to filter with
  const availableCollections = ['All', ...collections];
  const availableBrands = ['All', ...brands];
  const availableColors = ['All', ...Array.from(new Set(dresses.flatMap(d => d.colors || (d.color ? [d.color] : []))))].filter(Boolean);

  // Increment stock level manually
  const handleModifySizeStock = (dressId: string, sizeName: keyof Dress['sizes'], delta: number) => {
    setDresses(prevDresses =>
      prevDresses.map(dress => {
        if (dress.id === dressId) {
          const updatedSizes = {
            ...dress.sizes,
            [sizeName]: Math.max(0, dress.sizes[sizeName] + delta),
          };
          
          const totalStock = (Object.values(updatedSizes) as number[]).reduce((acc, curr) => acc + curr, 0);
          
          let status: Dress['status'] = 'In Stock';
          if (totalStock === 0) status = 'Out of Stock';
          else if (totalStock < 5) status = 'Low Stock';

          return {
            ...dress,
            sizes: updatedSizes,
            totalStock,
            status,
          };
        }
        return dress;
      })
    );
  };

  // ARCHIVE a dress from inventory
  const handleArchiveDress = (dressId: string) => {
    const title = language === 'sq' ? 'Arkivo Fustanin' : 'Archive Gown';
    const message = language === 'sq'
      ? 'A dëshironi ta arkivoni këtë fustan? Ai nuk do të shfaqet në katalogun aktiv, por do të ruhet në arkiv.'
      : 'Do you want to archive this style? It will be safely hidden from active catalog but historic transactions remain.';
    
    setConfirmModal({
      isOpen: true,
      title,
      message,
      actionText: language === 'sq' ? 'Arkivo' : 'Archive',
      onConfirm: () => {
        setDresses(prev => prev.map(d => d.id === dressId ? { ...d, isArchived: true } : d));
      }
    });
  };

  // RESTORE dress to catalog
  const handleRestoreDress = (dressId: string) => {
    setDresses(prev => prev.map(d => d.id === dressId ? { ...d, isArchived: false } : d));
  };

  // Hard delete dress completely
  const handlePermanentDeleteDress = (dressId: string) => {
    const title = language === 'sq' ? 'Fshirje e Përhershme' : 'Permanent Delete';
    const message = language === 'sq'
      ? 'KUJDES! Ky veprim fshin përgjithmonë këtë fustan nga sistemi! Jeni të sigurt?'
      : 'WARNING! This action permanently deletes this style from memory! Are you sure?';

    setConfirmModal({
      isOpen: true,
      title,
      message,
      actionText: language === 'sq' ? 'Fshij përgjithmonë' : 'Delete style',
      onConfirm: () => {
        setDresses(prev => prev.filter(d => d.id !== dressId));
      }
    });
  };

  const handleNewMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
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
          setNewMediaList(prev => [...prev, newItem]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleRemoveNewMedia = (id: string) => {
    setNewMediaList(prev => prev.filter(item => item.id !== id));
  };

  // Save brand and dress on form submit
  const handleAddDressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim()) return;

    const brandName = newBrand === 'Custom' ? (customBrand.trim() || 'Custom Brand') : newBrand;
    const collectionName = newCollection === 'Custom' ? (customCollection.trim() || 'New Gowns') : newCollection;
    
    // Fallback support for single color representation
    const colorsArray = selectedNewColors.length > 0 ? selectedNewColors : ['Gold'];
    const colorName = colorsArray.join(', ');
    
    const firstImage = newMediaList.find(m => m.type === 'image')?.url || 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=600&auto=format&fit=crop';

    const initialSizes = {
      '38': Math.max(0, parseInt(size38) || 0),
      '40': Math.max(0, parseInt(size40) || 0),
      '42': Math.max(0, parseInt(size42) || 0),
      '44': Math.max(0, parseInt(size44) || 0),
      '46': Math.max(0, parseInt(size46) || 0),
      '48': Math.max(0, parseInt(size48) || 0),
      '50': Math.max(0, parseInt(size50) || 0),
    };

    const totalStock = (Object.values(initialSizes) as number[]).reduce((acc, curr) => acc + curr, 0);
    
    let status: Dress['status'] = 'In Stock';
    if (totalStock === 0) status = 'Out of Stock';
    else if (totalStock < 5) status = 'Low Stock';

    const newDress: Dress = {
      id: `dress-${Date.now()}`,
      code: newCode.trim().toUpperCase(),
      brand: brandName,
      collection: collectionName,
      color: colorName,
      colors: colorsArray,
      image: firstImage,
      media: newMediaList,
      purchasePrice: parseFloat(newPurchasePrice) || 0,
      borderCost: parseFloat(newBorderCost) || 0,
      retailPrice: parseFloat(newRetailPrice) || 0,
      wholesalePrice: parseFloat(newWholesalePrice) || 0,
      wholesaleMinQty: parseInt(newMinQty) || 12,
      sizes: initialSizes,
      totalStock,
      description: newDescription.trim() || 'Luxury evening wear.',
      status,
      createdAt: newCreatedAt,
    };

    setDresses(prev => [newDress, ...prev]);
    
    // Resets
    setNewCode('');
    setNewBrand(brands[0] || 'Aurelia Elite');
    setCustomBrand('');
    setNewCollection('Satin Collection');
    setCustomCollection('');
    setNewColor('Gold / Flori');
    setCustomColor('');
    setSelectedNewColors(['Gold / Flori']);
    setCustomColorEn('');
    setCustomColorSq('');
    setNewCustomColorInput('');
    setNewCreatedAt(() => {
      try {
        return new Date().toISOString().split('T')[0];
      } catch (e) {
        return '2026-05-25';
      }
    });
    setNewPurchasePrice('70');
    setNewBorderCost('15');
    setNewRetailPrice('250');
    setNewWholesalePrice('120');
    setNewMinQty('12');
    setNewDescription('');
    setSize38('5');
    setSize40('10');
    setSize42('10');
    setSize44('5');
    setSize46('2');
    setSize48('0');
    setSize50('0');
    setNewMediaList([]);
    onCloseAddModal();
  };

  // Download dataset in a perfect Microsoft Excel compatible bilingual CSV format
  const handleExportToExcel = () => {
    const BOM = '\uFEFF';
    
    // Column definitions based on language selected
    const headers = language === 'sq'
      ? ['Kodi', 'Marka', 'Koleksioni', 'Ngjyrat e Disponueshme', 'Çmimi Pakicë (€)', 'Çmimi Shumicë (€)', 'Kosto Blerje Fabrikë (€)', 'Taksat e Kufirit/Transport (€)', 'Sasia Min. Shumicë', 'Masa 38', 'Masa 40', 'Masa 42', 'Masa 44', 'Masa 46', 'Masa 48', 'Masa 50', 'Sasia Totale në Stok', 'Statusi i Stokut', 'Statusi i Katalogut']
      : ['Style Code', 'Brand', 'Collection', 'Colors Blueprint', 'Retail Price (€)', 'Wholesale Price (€)', 'Factory Cost (€)', 'Customs/Border (€)', 'Min Wholesale Qty', 'Size 38', 'Size 40', 'Size 42', 'Size 44', 'Size 46', 'Size 48', 'Size 50', 'Total Stock', 'Inventory Level', 'Archive Status'];

    const rows = filteredDresses.map(dress => {
      const activeColors = (dress.colors || [dress.color || '']).join('; ');
      const totalStock = Object.values(dress.sizes || {}).reduce((sum, qty) => sum + (parseFloat(qty as any) || 0), 0);
      const catalogStatus = dress.isArchived 
        ? (language === 'sq' ? 'Arkivuar' : 'Archived') 
        : (language === 'sq' ? 'Aktiv' : 'Active');
      
      const inventoryLevelTranslation = dress.status === 'In Stock' 
        ? (language === 'sq' ? 'Në Stok' : 'In Stock')
        : dress.status === 'Low Stock' 
          ? (language === 'sq' ? 'Stok i Ulët' : 'Low Stock') 
          : (language === 'sq' ? 'Jashtë Stokut' : 'Out of Stock');

      return [
        dress.code || '',
        dress.brand || '',
        dress.collection || '',
        activeColors,
        dress.retailPrice || 0,
        dress.wholesalePrice || 0,
        dress.purchasePrice || 0,
        dress.borderCost || 0,
        dress.wholesaleMinQty || 1,
        dress.sizes?.['38'] || 0,
        dress.sizes?.['40'] || 0,
        dress.sizes?.['42'] || 0,
        dress.sizes?.['44'] || 0,
        dress.sizes?.['46'] || 0,
        dress.sizes?.['48'] || 0,
        dress.sizes?.['50'] || 0,
        totalStock,
        inventoryLevelTranslation,
        catalogStatus
      ];
    });

    const csvContent = BOM + [headers, ...rows]
      .map(e => e.map(val => {
        const cleanVal = String(val).replace(/"/g, '""');
        return `"${cleanVal}"`;
      }).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    const timestamp = new Date().toISOString().slice(0, 10);
    const fileName = language === 'sq'
      ? `Aurelia_Eksport_Katalogu_${timestamp}.csv`
      : `Aurelia_Catalog_Inventory_${timestamp}.csv`;
      
    link.setAttribute('href', url);
    link.setAttribute('download', fileName);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter based on selectedTab (Active vs Archive)
  const filteredDresses = dresses.filter(dress => {
    const isArchived = !!dress.isArchived;
    const matchesArchived = activeTab === 'archived' ? isArchived : !isArchived;
    const matchesCollection = selectedCollection === 'All' || dress.collection === selectedCollection;
    const matchesBrand = selectedBrand === 'All' || dress.brand === selectedBrand;
    
    // Status Filter Matching
    let matchesStatus = true;
    if (selectedStockStatus !== 'All') {
      matchesStatus = dress.status === selectedStockStatus;
    }
    
    // Color Filter Matching
    let matchesColor = true;
    if (selectedColorFilter !== 'All') {
      matchesColor = (dress.colors || []).includes(selectedColorFilter) || dress.color === selectedColorFilter;
    }

    const matchesSearch = 
      (dress.code || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (dress.brand || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (dress.color || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (dress.colors || []).some(col => col.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (dress.collection || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (dress.description && dress.description.toLowerCase().includes(searchTerm.toLowerCase()));
    
    return matchesArchived && matchesCollection && matchesBrand && matchesStatus && matchesColor && matchesSearch;
  });

  return (
    <div className="flex-1 overflow-y-auto bg-[#F8F8F7] p-6 md:p-8 animate-fade-in select-none">
      
      {/* Top dashboard control bars */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-6 border-b border-[#E5E5E1] pb-5">
        <div>
          <h2 className="text-lg font-serif text-[#1A1A1A] font-semibold tracking-wide">
            {activeTab === 'archived' 
              ? (language === 'sq' ? 'Gaundi i Arkivuar (Historiku)' : 'Archived Styles Repository')
              : t.catalogControl}
          </h2>
          <p className="text-[11px] text-[#70706B] font-mono mt-0.5">
            {language === 'sq' 
              ? `${filteredDresses.length} modele të listuara sipas kushteve`
              : `Found ${filteredDresses.length} designer styles matching selected catalog filter`}
          </p>
        </div>

        {/* Filters strip container */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* ACTIVE vs ARCHIVED Tab toggle */}
          <div className="flex items-center space-x-1 p-1 bg-white border border-[#E5E5E1] rounded-lg">
            <button
              onClick={() => setActiveTab('active')}
              className={`px-3 py-1 text-[10px] font-bold tracking-wider uppercase rounded transition-all ${
                activeTab === 'active'
                  ? 'bg-black text-white shadow-xs'
                  : 'text-[#70706B] hover:text-black'
              }`}
            >
              {language === 'sq' ? 'Katalogu Aktiv' : 'Active Catalog'}
            </button>
            <button
              onClick={() => setActiveTab('archived')}
              className={`px-3 py-1 text-[10px] font-bold tracking-wider uppercase rounded transition-all flex items-center col-span-1 ${
                activeTab === 'archived'
                  ? 'bg-black text-white shadow-xs'
                  : 'text-[#70706B] hover:text-black'
              }`}
            >
              <span>📁</span>
              <span className="ml-1">{language === 'sq' ? 'Arkivi' : 'Archived'}</span>
            </button>
          </div>

          {/* Grid vs Spreadsheet Lists */}
          <div className="flex items-center space-x-1.5 p-1 bg-white border border-[#E5E5E1] rounded-lg">
            <button
              onClick={() => handleSetViewMode('grid')}
              className={`p-1 rounded transition-all ${viewMode === 'grid' ? 'bg-[#1A1A1A] text-white' : 'text-[#70706B]'}`}
              title="Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleSetViewMode('list')}
              className={`p-1 rounded transition-all ${viewMode === 'list' ? 'bg-[#1A1A1A] text-white' : 'text-[#70706B]'}`}
              title="List View"
            >
              <ListIcon className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Table list layout switch (only visible on mobile/narrow screens when in list mode) */}
          {viewMode === 'list' && (
            <div className="md:hidden flex items-center space-x-1 p-1 bg-white border border-[#E5E5E1] rounded-lg text-[10px] font-bold">
              <button
                type="button"
                onClick={() => setMobileListLayout('compact')}
                className={`px-2 py-1 rounded transition-all ${mobileListLayout === 'compact' ? 'bg-amber-600 text-white' : 'text-[#70706B]'}`}
              >
                {language === 'sq' ? 'Karta' : 'Cards'}
              </button>
              <button
                type="button"
                onClick={() => setMobileListLayout('table')}
                className={`px-2 py-1 rounded transition-all ${mobileListLayout === 'table' ? 'bg-amber-600 text-white' : 'text-[#70706B]'}`}
              >
                {language === 'sq' ? 'Tabelë' : 'Table'}
              </button>
            </div>
          )}

          {/* Brand select */}
          <select
            value={selectedBrand}
            onChange={(e) => setSelectedBrand(e.target.value)}
            className="bg-white border border-[#E5E5E1] px-2.5 py-1.5 text-xs rounded-lg text-[#1A1A1A] font-semibold outline-none focus:ring-1 focus:ring-zinc-400"
          >
            <option value="All">{t.allBrands}</option>
            {BRAND_OPTIONS.map(b => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>

          {/* Collection Filter */}
          <select
            value={selectedCollection}
            onChange={(e) => setSelectedCollection(e.target.value)}
            className="bg-white border border-[#E5E5E1] px-2.5 py-1.5 text-xs rounded-lg text-[#1A1A1A] font-semibold outline-none focus:ring-1 focus:ring-zinc-400"
          >
            <option value="All">{language === 'sq' ? 'Koleksionet (Të gjitha)' : 'All Collections'}</option>
            {availableCollections.filter(c => c !== 'All').map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          {/* Color Filter */}
          <select
            value={selectedColorFilter}
            onChange={(e) => setSelectedColorFilter(e.target.value)}
            className="bg-white border border-[#E5E5E1] px-2.5 py-1.5 text-xs rounded-lg text-[#1A1A1A] font-semibold outline-none focus:ring-1 focus:ring-zinc-400"
          >
            <option value="All">{language === 'sq' ? 'Ngjyrat (Të gjitha)' : 'All Colors'}</option>
            {availableColors.filter(c => c !== 'All').map(c => (
              <option key={c} value={c}>{formatColorName(c, language)}</option>
            ))}
          </select>

          {/* Stock Level Filter */}
          <select
            value={selectedStockStatus}
            onChange={(e) => setSelectedStockStatus(e.target.value)}
            className="bg-white border border-[#E5E5E1] px-2.5 py-1.5 text-xs rounded-lg text-[#1A1A1A] font-semibold outline-none focus:ring-1 focus:ring-zinc-400"
          >
            <option value="All">{language === 'sq' ? 'Sasia (Të gjitha)' : 'All Stock Levels'}</option>
            <option value="In Stock">{language === 'sq' ? 'Në Stok (Plot)' : 'In Stock'}</option>
            <option value="Low Stock">{language === 'sq' ? 'Stok i Ulët' : 'Low Stock'}</option>
            <option value="Out of Stock">{language === 'sq' ? 'Jashtë Stokut' : 'Out of Stock'}</option>
          </select>

          {/* Excel Export Button */}
          <button
            onClick={handleExportToExcel}
            className="bg-[#0F5A47] hover:bg-[#0C4A3A] text-white font-sans font-bold text-xs px-3 py-1.5 rounded-lg flex items-center space-x-1.5 transition-all shadow-xs hover:shadow-md cursor-pointer ml-1 text-[11px]"
            title={language === 'sq' ? 'Eksporto katalogun e plotë në format Excel / CSV' : 'Export current filtered listing to Excel / CSV format'}
          >
            <FileSpreadsheet className="w-3.5 h-3.5 shrink-0 text-emerald-100" />
            <span>{language === 'sq' ? 'Eksporto Excel' : 'Export to Excel'}</span>
          </button>

        </div>
      </div>

      {/* Dataset render section */}
      {filteredDresses.length === 0 ? (
        <div className="bg-white p-16 rounded-2xl border text-center max-w-md mx-auto mt-12">
          <ImageIcon className="w-8 h-8 text-zinc-300 mx-auto mb-3" />
          <h4 className="font-serif text-sm font-semibold">{t.noStylesMatched}</h4>
          <p className="text-xs text-[#70706B] mt-1">{t.modifyOrClear}</p>
        </div>
      ) : viewMode === 'list' ? (
        <>
          {/* COMPACT LIST FOR NARROW MOBILE SCREENS */}
          {mobileListLayout === 'compact' && (
            <div className="md:hidden space-y-4 animate-fade-in">
              {filteredDresses.map(dress => {
                const landed = dress.purchasePrice + dress.borderCost;
                return (
                  <div key={dress.id} className="bg-white border border-[#E5E5E1] rounded-xl p-4 shadow-xs space-y-3">
                    <div className="flex items-center space-x-3">
                      <img 
                        src={dress.image} 
                        alt={dress.code} 
                        referrerPolicy="no-referrer"
                        className="w-12 h-16 object-cover rounded border" 
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold uppercase text-[#1A1A1A]">{dress.code}</span>
                          <span className={`px-2 py-0.5 rounded-full font-bold font-mono text-[9px] ${
                            dress.totalStock === 0 ? 'bg-red-100 text-red-900' : dress.totalStock < 5 ? 'bg-amber-100 text-amber-900' : 'bg-green-100 text-green-900'
                          }`}>
                            {dress.totalStock} {language === 'sq' ? 'copë' : 'pcs'}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-zinc-900 mt-0.5">{dress.brand}</p>
                        <p className="text-[10px] text-zinc-500">{dress.collection}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] border-t border-zinc-100 pt-2.5">
                      <div>
                        <span className="text-zinc-650 block text-[9px] uppercase font-bold">Landed Cost</span>
                        <span className="font-mono font-serif font-bold text-zinc-800">€{landed}</span>
                      </div>
                      <div>
                        <span className="text-zinc-650 block text-[9px] uppercase font-bold">Wholesale Price</span>
                        <span className="font-mono font-bold text-[#C48B58]">€{dress.wholesalePrice}</span>
                      </div>
                      <div>
                        <span className="text-zinc-650 block text-[9px] uppercase font-bold">Retail Price</span>
                        <span className="font-mono font-bold text-zinc-950">€{dress.retailPrice}</span>
                      </div>
                      <div>
                        <span className="text-zinc-650 block text-[9px] uppercase font-bold">Colors</span>
                        <span className="truncate block font-semibold text-zinc-800">
                          {(dress.colors || [dress.color || 'Gold']).map(c => formatColorName(c, language)).join(', ')}
                        </span>
                      </div>
                    </div>

                    {/* Stock Grid compact */}
                    <div className="bg-[#FAF9F6] p-2 rounded-lg border border-zinc-200">
                      <div className="flex justify-between items-center text-[10px] font-bold text-zinc-600 mb-1">
                        <span>{language === 'sq' ? 'Madhësitë' : 'Sizes Stock'}</span>
                        <span>EU Stock Grid</span>
                      </div>
                      <div className="grid grid-cols-7 gap-1 text-center font-mono">
                        {Object.entries(dress.sizes).map(([sz, stock]) => (
                          <div key={sz} className={`p-0.5 border rounded text-[9px] ${
                            stock > 0 ? 'bg-amber-50 text-amber-955 font-bold border-amber-200' : 'bg-zinc-50 text-zinc-400 border-zinc-200'
                          }`}>
                            <div className="text-[8px] scale-90">{sz}</div>
                            <div>{stock}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Mobile Actions in list mode */}
                    <div className="flex justify-end space-x-2 pt-2 border-t border-zinc-100">
                      {activeTab === 'active' ? (
                        <>
                          <button
                            onClick={() => setEditingDress(dress)}
                            className="px-3 py-1.5 border border-zinc-200 rounded text-xs font-bold bg-white text-zinc-700 hover:bg-zinc-50 hover:text-black duration-150 cursor-pointer"
                          >
                            {language === 'sq' ? 'Ndrysho' : 'Edit'}
                          </button>
                          <button
                            onClick={() => onOpenAlertComposer(dress)}
                            className="px-3 py-1.5 border border-zinc-200 rounded text-xs font-bold bg-white text-[#C48B58] hover:bg-zinc-50 duration-150 cursor-pointer"
                          >
                            Share
                          </button>
                          <button
                            onClick={() => handleArchiveDress(dress.id)}
                            className="px-3 py-1.5 border border-zinc-200 rounded text-xs font-bold bg-amber-50 text-amber-800 hover:bg-amber-100 duration-150 cursor-pointer"
                          >
                            {language === 'sq' ? 'Arkivo' : 'Archive'}
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => handleRestoreDress(dress.id)}
                            className="px-3 py-1.5 bg-zinc-900 text-white rounded text-xs font-bold hover:bg-black duration-150 cursor-pointer"
                          >
                            {language === 'sq' ? 'Rikthe' : 'Restore'}
                          </button>
                          <button
                            onClick={() => handlePermanentDeleteDress(dress.id)}
                            className="px-3 py-1.5 bg-red-600 text-white rounded text-xs font-bold hover:bg-red-700 duration-150 cursor-pointer"
                          >
                            {language === 'sq' ? 'Fshij' : 'Delete'}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TABLE LIST SPREADSHEET */}
          <div className={`bg-white border border-[#E5E5E1] rounded-xl overflow-hidden shadow-xs animate-fade-in ${
            mobileListLayout === 'compact' ? 'hidden md:block' : 'block'
          }`}>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#FAF9F6] border-b border-[#E5E5E1] text-[10px] text-[#70706B] uppercase tracking-wider font-bold">
                    <th className="py-3 px-4">{t.tableColCode}</th>
                    <th className="py-3 px-4">{t.tableColBrand}</th>
                    <th className="py-3 px-4">{t.collectionLabel}</th>
                    <th className="py-3 px-4">{language === 'sq' ? 'Data e Krijimit' : 'Added Date'}</th>
                    <th className="py-3 px-4">{t.colorLabel}</th>
                    <th className="py-3 px-4 font-mono">Factory (€)</th>
                    <th className="py-3 px-4 font-mono">Customs (€)</th>
                    <th className="py-4 px-4 font-bold text-zinc-900">Landed (€)</th>
                    <th className="py-3 px-4 text-[#C48B58] font-bold">Wholesale (€)</th>
                    <th className="py-3 px-4 text-zinc-950 font-bold">Retail (€)</th>
                    <th className="py-3 px-4 text-center">{t.tableColTotalStock}</th>
                    <th className="py-3 px-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-[11px]">
                  {filteredDresses.map(dress => {
                    const landed = dress.purchasePrice + dress.borderCost;
                    return (
                      <tr key={dress.id} className="hover:bg-[#FAF9F6]/50 transition-colors">
                        <td className="py-3 px-4 font-bold font-mono">
                          <div className="flex items-center space-x-2">
                            <img 
                              src={dress.image} 
                              alt={dress.code} 
                              referrerPolicy="no-referrer"
                              className="w-8 h-10 object-cover rounded border" 
                            />
                            <span className="uppercase">{dress.code}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#1A1A1A]">{dress.brand}</td>
                        <td className="py-3 px-4 text-[#70706B]">{dress.collection}</td>
                        <td className="py-3 px-4 text-[#70706B] font-mono font-bold text-[10px]">{dress.createdAt || new Date().toISOString().split('T')[0]}</td>
                        <td className="py-3 px-4 text-[#70706B] font-medium">
                          <div className="flex flex-wrap gap-1">
                            {(dress.colors || [dress.color || 'Gold']).map((col, idx) => (
                              <span key={idx} className="bg-amber-50/70 border border-amber-200/50 text-amber-950 text-[10px] font-semibold px-2 py-0.5 rounded">
                                {formatColorName(col, language)}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono">€{dress.purchasePrice}</td>
                        <td className="py-3 px-4 font-mono">€{dress.borderCost}</td>
                        <td className="py-3 px-4 font-mono font-bold bg-[#FAF9F6]/40">€{landed}</td>
                        <td className="py-3 px-4 font-mono font-bold text-[#C48B58]">€{dress.wholesalePrice}</td>
                        <td className="py-3 px-4 font-mono font-bold text-zinc-950">€{dress.retailPrice}</td>
                        <td className="py-3 px-4 text-center">
                          <span className={`px-2 py-0.5 rounded-full font-bold font-mono text-[9px] ${
                            dress.totalStock === 0 ? 'bg-red-100 text-red-900' : dress.totalStock < 5 ? 'bg-amber-100 text-amber-900' : 'bg-green-100 text-green-900'
                          }`}>
                            {dress.totalStock} {language === 'sq' ? 'copë' : 'pcs'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex items-center justify-center space-x-1.5">
                            {activeTab === 'active' ? (
                              <>
                                <button
                                  onClick={() => setEditingDress(dress)}
                                  className="p-1 hover:bg-zinc-100 rounded text-zinc-700"
                                  title="Edit"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => onOpenAlertComposer(dress)}
                                  className="p-1 hover:bg-zinc-100 rounded text-amber-700"
                                  title="IG Social Share"
                                >
                                  <MessageSquare className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleArchiveDress(dress.id)}
                                  className="p-1 hover:bg-amber-50 rounded text-amber-700"
                                  title={language === 'sq' ? 'Arkivo Fustanin' : 'Archive Style'}
                                >
                                  <Archive className="w-3.5 h-3.5" />
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  onClick={() => handleRestoreDress(dress.id)}
                                  className="p-1 hover:bg-green-50 rounded text-green-700 font-bold"
                                  title="Restore Gown"
                                >
                                  <RefreshCw className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handlePermanentDeleteDress(dress.id)}
                                  className="p-1 hover:bg-red-100 rounded text-red-700"
                                  title="Delete Style for Good"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        /* GRID VIEW CLASSIQUE */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-fade-in font-sans">
          {filteredDresses.map(dress => (
            <DressGridCard
              key={dress.id}
              dress={dress}
              language={language}
              t={t}
              activeTab={activeTab}
              setEditingDress={setEditingDress}
              onOpenAlertComposer={onOpenAlertComposer}
              handleArchiveDress={handleArchiveDress}
              handleRestoreDress={handleRestoreDress}
              handlePermanentDeleteDress={handlePermanentDeleteDress}
              editingStockDressId={editingStockDressId}
              setEditingStockDressId={setEditingStockDressId}
              handleModifySizeStock={handleModifySizeStock}
            />
          ))}
        </div>
      )}

      {/* RENDER ADD GOWN STYLE DIALOG */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/55 z-50 flex items-center justify-center p-4 backdrop-blur-sm select-none animate-fade-in">
          <div className="bg-[#FCFCFA] rounded-3xl w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-[0_30px_70px_rgba(0,0,0,0.18)] flex flex-col border border-[#EBE8E0] scale-in">
            
            {/* Header */}
            <div className="p-6 md:p-8 border-b border-[#EAE7DF] flex justify-between items-start bg-white relative">
              <div className="space-y-1">
                <span className="text-[9px] tracking-[0.25em] uppercase text-[#C48B58] font-black block">
                  {language === 'sq' ? 'Koleksioni i Ri Luksoz' : 'New Collection Entry'}
                </span>
                <h3 className="font-serif text-xl md:text-2xl text-[#1A1A1A] font-medium tracking-tight">
                  {language === 'sq' ? 'Regjistro Model Fustani' : 'Add Designer Gown'}
                </h3>
                <p className="text-[10px] text-zinc-450 font-medium">
                  {language === 'sq' ? 'Plotësoni të gjitha të dhënat e stilit dhe çmimet' : 'Configure style code, sizing inventory, and cost sheets'}
                </p>
              </div>
              <button
                onClick={onCloseAddModal}
                className="w-9 h-9 rounded-full bg-[#FAF9F5] border border-[#EAE7DF] flex items-center justify-center text-[#1A1A1A] hover:bg-zinc-950 hover:text-white hover:border-black text-sm transition-all duration-150 cursor-pointer shadow-2xs"
              >
                ×
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleAddDressSubmit} className="flex-1 flex flex-col min-h-0">
              
              {/* Luxury Navigation Tabs */}
              <div className="px-6 md:px-8 bg-white border-b border-[#EAE7DF] flex space-x-1">
                {[
                  { id: 'info', labelSq: 'Detajet e Stilit', labelEn: 'Style Details', icon: '✨' },
                  { id: 'media', labelSq: 'Foto & Video', labelEn: 'Media Vault', icon: '📸', count: newMediaList.length },
                  { id: 'pricing_stock', labelSq: 'Financat & Stoku', labelEn: 'Pricing & Sizing', icon: '📊' }
                ].map((tab) => {
                  const isActive = addActiveFormTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setAddActiveFormTab(tab.id as any)}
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

              {/* Tab Contents Scroll Area */}
              <div className="p-6 md:p-8 space-y-6 overflow-y-auto max-h-[55vh] min-h-[35vh]">
                
                {/* TAB 1: DETAILS & INFO */}
                {addActiveFormTab === 'info' && (
                  <div className="space-y-6 animate-fade-in">
                    
                    {/* Two Column Grid: Code & Brand */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]">
                          {language === 'sq' ? 'Kodi i Fustanit *' : 'Style Code *'}
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. AU-803"
                          value={newCode}
                          onChange={(e) => setNewCode(e.target.value)}
                          className="w-full bg-white border border-[#DCDAD2] rounded-xl py-2.5 px-4 text-xs font-semibold tracking-wider font-mono uppercase shadow-2xs focus:outline-none focus:border-[#C48B58] focus:ring-1 focus:ring-[#C48B58]/30 transition-all"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]">
                          {language === 'sq' ? 'Marka (Dizajneri) *' : 'Brand Name *'}
                        </label>
                        <select
                          value={newBrand}
                          onChange={(e) => setNewBrand(e.target.value)}
                          className="w-full bg-white border border-[#DCDAD2] rounded-xl py-2.5 px-4 text-xs font-semibold shadow-2xs focus:outline-none focus:border-[#C48B58] focus:ring-1 focus:ring-[#C48B58]/30 transition-all cursor-pointer"
                        >
                          {brands.map(b => (
                            <option key={b} value={b}>{b}</option>
                          ))}
                          <option value="Custom">{language === 'sq' ? '-- Tjetër / Personalizuar --' : '-- Custom Brand --'}</option>
                        </select>
                        {newBrand === 'Custom' && (
                          <input
                            type="text"
                            required
                            placeholder={language === 'sq' ? 'Shkruaj emrin e markës së re' : 'Type custom brand name'}
                            value={customBrand}
                            onChange={(e) => setCustomBrand(e.target.value)}
                            className="w-full bg-white border-2 border-amber-600/30 rounded-xl py-2 px-4 text-xs font-semibold mt-2 focus:outline-none focus:border-amber-600 transition-all"
                          />
                        )}
                      </div>
                    </div>

                    {/* Collection and Catalog Date */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]">
                          {language === 'sq' ? 'Koleksioni *' : 'Collection *'}
                        </label>
                        <select
                          value={newCollection}
                          onChange={(e) => setNewCollection(e.target.value)}
                          className="w-full bg-white border border-[#DCDAD2] rounded-xl py-2.5 px-4 text-xs font-semibold shadow-2xs focus:outline-none focus:border-[#C48B58] focus:ring-1 focus:ring-[#C48B58]/30 transition-all cursor-pointer"
                        >
                          {collections.map(colName => (
                            <option key={colName} value={colName}>{colName}</option>
                          ))}
                          <option value="Custom">{language === 'sq' ? '-- Koleksion i Ri --' : '-- Custom Collection --'}</option>
                        </select>
                        {newCollection === 'Custom' && (
                          <input
                            type="text"
                            required
                            placeholder={language === 'sq' ? 'Shkruani emrin e koleksionit' : 'Type new collection name'}
                            value={customCollection}
                            onChange={(e) => setCustomCollection(e.target.value)}
                            className="w-full bg-white border-2 border-amber-600/30 rounded-xl py-2 px-4 text-xs font-semibold mt-2 focus:outline-none focus:border-amber-600 transition-all"
                          />
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]">
                          {language === 'sq' ? 'Data e Regjistrimit *' : 'Catalog Added Date *'}
                        </label>
                        <input
                          type="date"
                          required
                          value={newCreatedAt}
                          onChange={(e) => setNewCreatedAt(e.target.value)}
                          className="w-full bg-white border border-[#DCDAD2] rounded-xl py-2.5 px-4 text-xs font-semibold shadow-2xs font-mono focus:outline-none focus:border-[#C48B58] focus:ring-1 focus:ring-[#C48B58]/30 transition-all"
                        />
                      </div>
                    </div>

                    {/* Colors multi-selection - Premium Redesign */}
                    <div className="border border-[#E3DFD5] bg-[#FAF9F5] rounded-2xl p-5 space-y-4">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider font-extrabold text-[#70706B] block mb-1">
                          {language === 'sq' ? 'Zgjedhja e Ngjyrave' : 'Color Blueprint Selection'}
                        </span>
                        <p className="text-[9px] text-zinc-500 font-medium">
                          {language === 'sq' ? 'Përzgjedhni një apo më shumë ngjyra zyrtare për këtë fustan' : 'Toggle standard luxurious bridal tones or input a tailored brand color'}
                        </p>
                      </div>

                      {/* Selected luxury badges */}
                      <div className="flex flex-wrap gap-1.5 p-3.5 bg-white border border-[#EAE7DF] rounded-xl min-h-12 shadow-inner">
                        {selectedNewColors.map(c => {
                          const hasSlash = c.includes(' / ');
                          const dispName = formatColorName(c, language);
                          
                          // Resolve color dot for this custom tag
                          const dotColor = (function getDot(col) {
                            const norm = col.toLowerCase();
                            if (norm.includes('gold') || norm.includes('flori')) return '#D4AF37';
                            if (norm.includes('blue') || norm.includes('blu')) return '#0F172A';
                            if (norm.includes('green') || norm.includes('jeshil')) return '#065F46';
                            if (norm.includes('champagne') || norm.includes('shampanjë')) return '#EAB308';
                            if (norm.includes('rose') || norm.includes('rozë')) return '#FDA4AF';
                            if (norm.includes('red') || norm.includes('kuqe')) return '#B91C1C';
                            if (norm.includes('black') || norm.includes('zezë')) return '#18181B';
                            if (norm.includes('white') || norm.includes('bardhë')) return '#F4F4F5';
                            if (norm.includes('lavender') || norm.includes('jargavan')) return '#DDD6FE';
                            if (norm.includes('peach') || norm.includes('pjeshkë')) return '#FED7AA';
                            return '#C48B58';
                          })(c);

                          return (
                            <span key={c} className="inline-flex items-center space-x-1.5 bg-white border border-[#DCDAD2] hover:border-[#C48B58] text-[#1A1A1A] font-bold px-3 py-1 rounded-full text-[10px] shadow-2xs transition-all animate-fade-in select-none">
                              <span className="w-2.5 h-2.5 rounded-full border border-black/10 shrink-0" style={{ backgroundColor: dotColor }} />
                              <span>{dispName}</span>
                              <button 
                                type="button" 
                                onClick={() => selectedNewColors.length > 1 && setSelectedNewColors(selectedNewColors.filter(sc => sc !== c))}
                                className="text-zinc-400 hover:text-red-700 font-extrabold ml-1 cursor-pointer transition-colors w-4 h-4 rounded-full hover:bg-red-50 flex items-center justify-center text-xs"
                              >
                                ×
                              </button>
                            </span>
                          );
                        })}
                      </div>

                      {/* Luxurious Grid Selection dots */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {COLOR_OPTIONS.map(col => {
                          const isSelected = selectedNewColors.includes(col);
                          
                          // Extract display label
                          const displayLabel = formatColorName(col, language);
                          
                          // Dynamic Color Hex
                          const dotColor = (function getDot(col) {
                            const norm = col.toLowerCase();
                            if (norm.includes('gold') || norm.includes('flori')) return '#D4AF37';
                            if (norm.includes('blue') || norm.includes('blu')) return '#0F172A';
                            if (norm.includes('green') || norm.includes('jeshil')) return '#065F46';
                            if (norm.includes('champagne') || norm.includes('shampanjë')) return '#EAB308';
                            if (norm.includes('rose') || norm.includes('rozë')) return '#FDA4AF';
                            if (norm.includes('red') || norm.includes('kuqe')) return '#B91C1C';
                            if (norm.includes('black') || norm.includes('zezë')) return '#18181B';
                            if (norm.includes('white') || norm.includes('bardhë')) return '#F4F4F5';
                            if (norm.includes('lavender') || norm.includes('jargavan')) return '#DDD6FE';
                            if (norm.includes('peach') || norm.includes('pjeshkë')) return '#FED7AA';
                            return '#A1A1AA';
                          })(col);

                          return (
                            <button
                              key={col}
                              type="button"
                              onClick={() => {
                                if (isSelected) {
                                  if (selectedNewColors.length > 1) {
                                    setSelectedNewColors(selectedNewColors.filter(c => c !== col));
                                  }
                                } else {
                                  setSelectedNewColors([...selectedNewColors, col]);
                                }
                              }}
                              className={`flex items-center space-x-2 py-2 px-3 rounded-xl border text-left transition-all cursor-pointer ${
                                isSelected 
                                  ? 'bg-[#1A1A1A] border-[#1A1A1A] text-white font-black shadow-xs scale-[1.01]' 
                                  : 'bg-white hover:bg-zinc-50 border-[#DCDAD2] text-[#5C5C58] hover:text-[#1A1A1A]'
                              }`}
                            >
                              <span 
                                className="w-3 h-3 rounded-full border border-black/10 shrink-0 shadow-3xs" 
                                style={{ backgroundColor: dotColor }} 
                              />
                              <span className="text-[10px] font-bold truncate tracking-wide leading-none select-none">
                                {displayLabel}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Advanced custom bilingual input widget */}
                      <div className="bg-white p-4 rounded-xl border border-[#FAF9F5] shadow-2xs space-y-3 text-left">
                        <span className="text-[9px] font-bold text-[#70706B] block uppercase tracking-wider">
                          ✍️ {language === 'sq' ? 'Krijo një Ngjyrë të Personalizuar' : 'Author custom boutique shade'}
                        </span>
                        
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <span className="text-[8px] font-bold text-zinc-500 uppercase block">English Name</span>
                            <input
                              type="text"
                              className="w-full bg-[#FAF9F5] border border-[#DCDAD2] rounded-lg px-2.5 py-1.5 text-[10px] focus:outline-none focus:border-zinc-800 font-semibold"
                              placeholder="e.g. Vintage Ivory"
                              value={customColorEn}
                              onChange={(e) => setCustomColorEn(e.target.value)}
                            />
                          </div>
                          
                          <div className="space-y-1">
                            <span className="text-[8px] font-bold text-zinc-500 uppercase block">Emri Shqip</span>
                            <input
                              type="text"
                              className="w-full bg-[#FAF9F5] border border-[#DCDAD2] rounded-lg px-2.5 py-1.5 text-[10px] focus:outline-none focus:border-zinc-800 font-semibold"
                              placeholder="p.sh. Fildish i Vjetër"
                              value={customColorSq}
                              onChange={(e) => setCustomColorSq(e.target.value)}
                            />
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            const enVal = customColorEn.trim();
                            const sqVal = customColorSq.trim();
                            if (enVal || sqVal) {
                              const combined = sqVal ? `${enVal || sqVal} / ${sqVal}` : enVal;
                              if (!selectedNewColors.includes(combined)) {
                                setSelectedNewColors([...selectedNewColors, combined]);
                                setCustomColorEn('');
                                setCustomColorSq('');
                              }
                            }
                          }}
                          className="w-full py-2 bg-zinc-900 hover:bg-black text-white rounded-lg text-[10px] font-black uppercase tracking-widest transition-colors cursor-pointer"
                        >
                          {language === 'sq' ? '+ SHTO KËTË NGJYRË NË LISTË' : '+ REGISTER CUSTOM SHADE'}
                        </button>
                      </div>
                    </div>

                    {/* Description textarea */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A]">
                        {language === 'sq' ? 'Përshkrim për Klientët (Fakultative)' : 'Designer Notes / Client Description'}
                      </label>
                      <textarea
                        rows={3}
                        value={newDescription}
                        onChange={(e) => setNewDescription(e.target.value)}
                        placeholder={language === 'sq' ? 'p.sh. Ky fustan i punuar me mëndafsh të pastër klasik...' : 'e.g. Crafted with pure elegant Italian lace, classic vintage train...'}
                        className="w-full bg-white border border-[#DCDAD2] rounded-xl py-2.5 px-4 text-xs font-semibold focus:outline-none focus:border-[#C48B58] focus:ring-1 focus:ring-[#C48B58]/30 font-sans leading-relaxed shadow-2xs"
                      />
                    </div>
                  </div>
                )}

                {/* TAB 2: DESIGNER MEDIA & FILE UPLOADS */}
                {addActiveFormTab === 'media' && (
                  <div className="space-y-5 animate-fade-in bg-white border border-[#EAE7DF] p-6 rounded-2xl shadow-3xs">
                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-[#1A1A1A] mb-1">
                        {language === 'sq' ? 'Ngarkimi i Fotografive të Fustanit' : 'Creative Dress Media Vault'}
                      </span>
                      <p className="text-[9px] text-zinc-500">
                        {language === 'sq' ? 'Shtoni foto me rezolucion të lartë për tu shfaqur në katalog dhe CRM' : 'Showcase your luxury designs to buyers using actual model photos'}
                      </p>
                    </div>
                    
                    <div 
                      onClick={() => document.getElementById('add-gown-media-uploader')?.click()}
                      className="border-2 border-dashed border-[#C48B58]/40 hover:border-[#C48B58] rounded-2xl p-8 text-center cursor-pointer transition-all duration-150 bg-[#FCFCFA] group shadow-2xs"
                    >
                      <input
                        id="add-gown-media-uploader"
                        type="file"
                        accept="image/*,video/*"
                        multiple
                        className="hidden"
                        onChange={handleNewMediaUpload}
                      />
                      <span className="text-3xl text-amber-700 block pb-2 group-hover:scale-110 transition-transform">✨</span>
                      <h4 className="text-xs font-black text-zinc-900 uppercase tracking-widest mb-1">
                        {language === 'sq' ? 'Zgjidhni skedarët e fotos' : 'Select High-Res Files'}
                      </h4>
                      <p className="text-[10px] font-semibold text-zinc-450">
                        {language === 'sq' ? 'Mund të tërhiqni fotot direkt këtu' : 'Supports drag-and-drop or batch click select'}
                      </p>
                    </div>

                    {newMediaList.length > 0 ? (
                      <div className="space-y-2 pt-2">
                        <span className="text-[9px] font-bold text-[#A11919] uppercase tracking-widest block">
                          {language === 'sq' ? 'Foto të zgjedhura' : 'Gown Media Assets'} ({newMediaList.length})
                        </span>
                        
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                          {newMediaList.map((item) => (
                            <div key={item.id} className="relative aspect-[3/4] rounded-xl border border-zinc-200 overflow-hidden bg-zinc-950 group shadow-3xs hover:shadow-sm transition-all duration-150">
                              {item.type === 'video' ? (
                                <video src={item.url} className="w-full h-full object-cover" muted playsInline />
                              ) : (
                                <img src={item.url} alt="upload thumbnail" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              )}
                              
                              <button
                                type="button"
                                onClick={() => handleRemoveNewMedia(item.id)}
                                className="absolute top-1.5 right-1.5 bg-black/80 hover:bg-red-700 text-white rounded-full w-5.5 h-5.5 flex items-center justify-center text-[11px] font-extrabold cursor-pointer transition-colors shadow-sm"
                                title="Remove"
                              >
                                ×
                              </button>
                              
                              <div className="absolute inset-x-0 bottom-0 bg-black/75 p-1.5 text-[8px] text-white text-center truncate font-mono tracking-tight leading-none">
                                {item.name}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-zinc-400 italic text-center py-8 bg-zinc-50 border rounded-2xl border-dashed border-zinc-200">
                        {language === 'sq' ? 'Nuk ka foto të zgjedhura ende.' : 'No designer images attached to this model.'}
                      </p>
                    )}
                  </div>
                )}

                {/* TAB 3: PRICING & INITIAL STOCK COUNTS */}
                {addActiveFormTab === 'pricing_stock' && (
                  <div className="space-y-6 animate-fade-in">
                    
                    {/* Financial card */}
                    <div className="bg-[#FAF9F5] border border-[#E3DFD5] p-5 rounded-2xl space-y-4">
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-[#1A1A1A] block">
                          💰 {language === 'sq' ? 'Kostoja dhe Financat (€)' : 'Financial Pricing Specsheet (€)'}
                        </span>
                        <p className="text-[9px] text-[#70706B] font-medium pt-0.5">
                          {language === 'sq' ? 'Ju lutemi plotësoni tarifat e blerjes dhe çmimet në Euro' : 'Define manufacturer purchasing rates and storefront values to calculate margins.'}
                        </p>
                      </div>
                      
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="space-y-1 bg-white p-3 rounded-xl border border-[#E3DFD5] shadow-3xs">
                          <label className="block text-[9px] font-black uppercase tracking-wider text-zinc-500 leading-none">
                            {language === 'sq' ? 'Kosto Fabrike *' : 'Factory Cost *'}
                          </label>
                          <span className="text-[8px] text-zinc-400 font-bold block pb-1">Price paid</span>
                          <input
                            type="number"
                            min="0"
                            required
                            value={newPurchasePrice}
                            onChange={(e) => setNewPurchasePrice(e.target.value)}
                            className="w-full bg-white border border-zinc-200 rounded-md p-1.5 text-xs font-black font-mono focus:outline-none focus:border-zinc-800"
                          />
                        </div>

                        <div className="space-y-1 bg-white p-3 rounded-xl border border-[#E3DFD5] shadow-3xs">
                          <label className="block text-[9px] font-black uppercase tracking-wider text-amber-850 leading-none">
                            {language === 'sq' ? 'Taksat & Dogana *' : 'Taxes / Customs *'}
                          </label>
                          <span className="text-[8px] text-zinc-400 font-bold block pb-1">Border fees</span>
                          <input
                            type="number"
                            min="0"
                            required
                            value={newBorderCost}
                            onChange={(e) => setNewBorderCost(e.target.value)}
                            className="w-full bg-white border border-zinc-200 rounded-md p-1.5 text-xs font-black text-amber-800 font-mono focus:outline-none focus:border-zinc-800"
                          />
                        </div>

                        <div className="space-y-1 bg-white p-3 rounded-xl border border-[#E3DFD5] shadow-3xs">
                          <label className="block text-[9px] font-black uppercase tracking-wider text-[#C48B58] leading-none">
                            {language === 'sq' ? 'Çmimi Shumicë *' : 'Wholesale Rate *'}
                          </label>
                          <span className="text-[8px] text-zinc-400 font-bold block pb-1">To retailers</span>
                          <input
                            type="number"
                            min="0"
                            required
                            value={newWholesalePrice}
                            onChange={(e) => setNewWholesalePrice(e.target.value)}
                            className="w-full bg-white border border-zinc-200 rounded-md p-1.5 text-xs font-black text-[#C48B58] font-mono focus:outline-none focus:border-zinc-800"
                          />
                        </div>

                        <div className="space-y-1 bg-white p-3 rounded-xl border border-[#E3DFD5] shadow-3xs">
                          <label className="block text-[9px] font-black uppercase tracking-wider text-[#1A1A1A] leading-none">
                            {language === 'sq' ? 'Çmimi Pakicë *' : 'Storefront Retail *'}
                          </label>
                          <span className="text-[8px] text-zinc-400 font-bold block pb-1">To consumers</span>
                          <input
                            type="number"
                            min="0"
                            required
                            value={newRetailPrice}
                            onChange={(e) => setNewRetailPrice(e.target.value)}
                            className="w-full bg-white border border-zinc-200 rounded-md p-1.5 text-xs font-black text-zinc-900 font-mono focus:outline-none focus:border-zinc-800"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between text-[10px] text-zinc-650 pt-3 border-t border-[#EAE7DF] gap-2">
                        <div>
                          {language === 'sq' ? 'Kosto Landed totale:' : 'Total Landed Cost:'}{' '}
                          <span className="font-mono text-zinc-950 font-black px-2 py-0.5 bg-amber-100 rounded text-xs ml-1">
                            €{(parseFloat(newPurchasePrice) || 0) + (parseFloat(newBorderCost) || 0)}
                          </span>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-zinc-650">{language === 'sq' ? 'Sasia Min. Shumicë:' : 'Wholesale Min Gty:'}</span>
                          <input
                            type="number"
                            min="1"
                            value={newMinQty}
                            onChange={(e) => setNewMinQty(e.target.value)}
                            className="w-14 bg-white border border-[#DCDAD2] rounded-lg px-2 py-1 text-center text-xs focus:ring-1 focus:ring-zinc-800 font-black font-mono shadow-2xs"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Tactile sizing dials */}
                    <div className="p-5 bg-white border border-[#E5E1D5] rounded-2xl shadow-3xs">
                      <div className="text-center mb-4">
                        <span className="block text-[10px] font-black uppercase tracking-widest text-[#1A1A1A]">
                          📏 {language === 'sq' ? 'Inventari i Madhësive' : 'Sizing Matrix Inventory'}
                        </span>
                        <p className="text-[8px] text-[#70706B] font-bold uppercase tracking-wider mt-0.5">
                          {language === 'sq' ? 'Shënoni gjendjen fillestare të fustanit sipas numrit' : 'Configure initial pieces in stock per size slot'}
                        </p>
                      </div>
                      
                      <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 font-mono">
                        {[
                          { label: '38', val: size38, set: setSize38 },
                          { label: '40', val: size40, set: setSize40 },
                          { label: '42', val: size42, set: setSize42 },
                          { label: '44', val: size44, set: setSize44 },
                          { label: '46', val: size46, set: setSize46 },
                          { label: '48', val: size48, set: setSize48 },
                          { label: '50', val: size50, set: setSize50 },
                        ].map(({ label, val, set }) => (
                          <div key={label} className="text-center bg-[#FAF9F5] border border-[#E3DFD5] p-2.5 rounded-xl flex flex-col justify-between">
                            <span className="text-[11px] font-black text-[#C48B58] block mb-1">{label}</span>
                            <div className="relative">
                              <input
                                type="number"
                                min="0"
                                value={val}
                                onChange={(e) => set(e.target.value)}
                                className="w-full text-center bg-white border border-zinc-200 rounded py-1 text-xs font-black text-zinc-950 focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900/30"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

              </div>

              {/* Action Buttons Footer */}
              <div className="p-6 md:p-8 bg-white border-t border-[#EAE7DF] flex flex-col sm:flex-row justify-between items-center gap-4">
                <span className="text-[9px] text-[#A1A19D] font-bold tracking-wider text-center sm:text-left">
                  * {language === 'sq' ? 'Kujdes: plotësoni të tria skedat përpara ruajtjes' : 'Standard checklist: review and verify metrics in all tabs'}
                </span>
                
                <div className="flex space-x-3 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={onCloseAddModal}
                    className="flex-1 sm:flex-none px-6 py-2.5 border border-[#DCDAD2] hover:bg-zinc-50 rounded-xl text-xs font-bold uppercase tracking-widest text-zinc-800 transition-colors cursor-pointer"
                  >
                    {t.cancelBtn}
                  </button>
                  <button
                    type="submit"
                    className="flex-1 sm:flex-none px-8 py-2.5 bg-zinc-950 hover:bg-black text-white rounded-xl text-xs font-bold uppercase tracking-widest flex items-center justify-center space-x-2 shadow-md transition-all duration-150 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5 text-white stroke-[2.5]" />
                    <span>{language === 'sq' ? 'KRIJO MODELIN' : 'REGISTER DESIGN'}</span>
                  </button>
                </div>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* RENDER EDIT DIALOG DIALOG */}
      {editingDress && (
        <EditDressModal
          dress={editingDress}
          isOpen={!!editingDress}
          onClose={() => setEditingDress(null)}
          onSave={(updated) => {
            setDresses(prev => prev.map(d => d.id === updated.id ? updated : d));
            setEditingDress(null);
          }}
          language={language}
        />
      )}

      {/* STATE-CONTROLLED BILINGUAL CONFIRMATION DIALOG MODAL (Iframe sandbox compliant) */}
      {confirmModal && confirmModal.isOpen && (
        <div className="fixed inset-0 bg-black/55 z-[9999] flex items-center justify-center p-4 backdrop-blur-xs animate-fade-in select-none">
          <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl p-6 space-y-4 border border-zinc-100">
            <div className="flex items-center space-x-3 text-amber-600">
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
