import React, { useState } from 'react';
import { Dress, Client, Sale, SaleItem } from '../types';
import { 
  ShoppingBag, 
  Instagram, 
  Send, 
  Info, 
  Filter, 
  Plus, 
  Calendar, 
  ChevronRight, 
  Check, 
  Trash2,
  Edit2,
  MessageCircle,
  Clock,
  ExternalLink
} from 'lucide-react';
import { Language, getTranslation } from '../translations';
import { EditSaleModal } from './EditSaleModal';
import { AddSaleModal } from './AddSaleModal';

interface SalesViewProps {
  sales: Sale[];
  setSales: React.Dispatch<React.SetStateAction<Sale[]>>;
  dresses: Dress[];
  setDresses: React.Dispatch<React.SetStateAction<Dress[]>>;
  clients: Client[];
  setClients: React.Dispatch<React.SetStateAction<Client[]>>;
  searchTerm: string;
  language: Language;
}

export function SalesView({
  sales,
  setSales,
  dresses,
  setDresses,
  clients,
  setClients,
  searchTerm,
  language,
}: SalesViewProps) {
  const t = getTranslation(language);

  // Listing filter tags
  const [activeFilter, setActiveFilter] = useState<'all' | 'instagram' | 'wholesale' | 'instore'>('all');

  // Ledger Presentation Mode: receipt card blocks vs tabular spreadsheet lists
  const [salesViewMode, setSalesViewMode] = useState<'cards' | 'table'>('cards');

  // Keyboard popup states
  const [isAddingSale, setIsAddingSale] = useState(false);
  const [editingSale, setEditingSale] = useState<Sale | null>(null);

  // State-controlled confirmation for bypassing iframe native confirm dialog blocks
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    actionText: string;
    onConfirm: () => void;
  } | null>(null);

  // Save new multi-gown transaction and decrement sizes stock levels in real time!
  const handleAddSaleSave = (newSale: Sale) => {
    const itemsToDeduct = newSale.items || [];

    setDresses(prevDresses =>
      prevDresses.map(d => {
        const matchingItems = itemsToDeduct.filter(item => item.dressId === d.id);
        if (matchingItems.length > 0) {
          const updatedSizes = { ...d.sizes };
          matchingItems.forEach(item => {
            const sizeKey = item.sizeSelected as keyof Dress['sizes'];
            updatedSizes[sizeKey] = Math.max(0, (updatedSizes[sizeKey] || 0) - item.quantity);
          });

          const newTotal = (Object.values(updatedSizes) as number[]).reduce((sum, curr) => sum + curr, 0);

          let updatedStatus: Dress['status'] = 'In Stock';
          if (newTotal === 0) updatedStatus = 'Out of Stock';
          else if (newTotal < 5) updatedStatus = 'Low Stock';

          return {
            ...d,
            sizes: updatedSizes,
            totalStock: newTotal,
            status: updatedStatus
          };
        }
        return d;
      })
    );

    setSales(prev => [newSale, ...prev]);
  };

  // Safe Cancel/Delete transaction & Restores all items' quantities back to general stock 
  const handleDeleteTransaction = (saleId: string) => {
    const saleInstance = sales.find(s => s.id === saleId);
    if (!saleInstance) return;

    const title = language === 'sq' ? 'Anulo & Rikthe Stokun' : 'Void & Restock Sale';
    const message = language === 'sq'
      ? `A jeni të sigurt që dëshironi të anuloni këtë shitje? Të gjitha fustanet në këtë faturë do të kthehen në stok automatikisht.`
      : `Are you sure you want to cancel this transaction? All luxury gowns listed in this invoice will be restocked immediately.`;

    setConfirmModal({
      isOpen: true,
      title,
      message,
      actionText: language === 'sq' ? 'Anulo Shitjen' : 'Void transaction',
      onConfirm: () => {
        // Resolve items list (helps with legacy single item sales in same code path!)
        const itemsToRestore = saleInstance.items && saleInstance.items.length > 0
          ? saleInstance.items
          : [{
              dressId: saleInstance.dressId || '',
              sizeSelected: saleInstance.sizeSelected || '40',
              quantity: saleInstance.quantity || 1
            }];

        setDresses(prevDresses =>
          prevDresses.map(d => {
            const matchingItems = itemsToRestore.filter(item => item.dressId === d.id);
            if (matchingItems.length > 0) {
              const updatedSizes = { ...d.sizes };
              matchingItems.forEach(item => {
                const sizeKey = item.sizeSelected as keyof Dress['sizes'];
                updatedSizes[sizeKey] = (updatedSizes[sizeKey] || 0) + item.quantity;
              });

              const newTotal = (Object.values(updatedSizes) as number[]).reduce((sum, curr) => sum + curr, 0);

              let updatedStatus: Dress['status'] = 'In Stock';
              if (newTotal === 0) updatedStatus = 'Out of Stock';
              else if (newTotal < 5) updatedStatus = 'Low Stock';

              return {
                ...d,
                sizes: updatedSizes,
                totalStock: newTotal,
                status: updatedStatus
              };
            }
            return d;
          })
        );

        setSales(prev => prev.filter(s => s.id !== saleId));
      }
    });
  };

  // Modify process markers on existing sale
  const handleEditSaleSave = (updatedSale: Sale) => {
    setSales(prev => prev.map(s => s.id === updatedSale.id ? updatedSale : s));
    setEditingSale(null);
  };

  // Filter list by keywords & placement filters
  const filteredSales = sales.filter(s => {
    // 1. Placement segment filter
    if (activeFilter === 'instagram' && s.orderSource !== 'Instagram') return false;
    if (activeFilter === 'whatsapp' && s.orderSource !== 'WhatsApp') return false;
    if (activeFilter === 'wholesale' && s.orderSource !== 'Wholesale Portal') return false;
    if (activeFilter === 'instore' && s.orderSource !== 'In-Store') return false;

    // 2. Keyword input matches
    const searchLow = searchTerm.toLowerCase();
    const clientMatch = 
      (s.clientName || '').toLowerCase().includes(searchLow) ||
      (s.clientHandle || '').toLowerCase().includes(searchLow);

    // Filter by item products inside the transaction
    const itemsList = s.items && s.items.length > 0
      ? s.items
      : [{ dressCode: s.dressCode || '' }];
    
    const itemsMatch = itemsList.some(item => (item.dressCode || '').toLowerCase().includes(searchLow));

    return clientMatch || itemsMatch;
  });

  // Calculate stats summaries
  const totalRevenue = filteredSales.reduce((acc, curr) => acc + curr.totalPrice, 0);
  const totalSocialOrdersPending = sales.filter(s => s.status === 'Reserved').length;
  
  // Wholesale units count
  let wholesaleVolume = 0;
  sales.forEach(sale => {
    if (sale.orderSource === 'Wholesale Portal') {
      const items = sale.items && sale.items.length > 0 
        ? sale.items 
        : [{ quantity: sale.quantity || 1 }];
      
      items.forEach(it => { wholesaleVolume += it.quantity; });
    }
  });

  return (
    <div className="flex-1 overflow-hidden flex flex-col lg:flex-row bg-[#F8F8F7] select-none text-sans">
      
      {/* LEFT: Ledger Receipts List (Span 7) */}
      <div className="flex-1 flex flex-col overflow-hidden p-6 lg:p-8 space-y-5">
        
        {/* Header metrics */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E5E1] pb-4">
          <div>
            <h2 className="text-xl font-serif text-[#1A1A1A] font-semibold tracking-wide">
              {language === 'sq' ? 'Regjistri i Shitjeve & POS' : 'Sales Orders Ledger'}
            </h2>
            <p className="text-xs text-[#70706B] font-sans mt-0.5">
              {language === 'sq' 
                ? `Duke treguar ${filteredSales.length} transaksione`
                : `Showing ${filteredSales.length} premium transactions in history`}
            </p>
          </div>

          <button
            onClick={() => setIsAddingSale(true)}
            className="px-5 py-2.5 bg-zinc-950 hover:bg-black text-white rounded-lg text-xs font-bold uppercase tracking-wider flex items-center space-x-1.5 transition-transform hover:scale-[1.02] shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{language === 'sq' ? 'Kryej Faturim POS' : 'New Checkout POS'}</span>
          </button>
        </div>

        {/* Filters strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-2 border border-[#E5E5E1] rounded-xl shadow-xs">
          <div className="flex flex-wrap gap-1">
            {[
              { id: 'all', label: language === 'sq' ? 'Të Gjitha' : 'All Transactions' },
              { id: 'instagram', label: 'Instagram' },
              { id: 'instore', label: language === 'sq' ? 'Në Butik' : 'In-Store POS' },
              { id: 'wholesale', label: language === 'sq' ? 'Salon Portal' : 'Wholesale Port' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id as any)}
                className={`px-3 py-1 text-[10px] uppercase font-bold tracking-wider rounded-md transition-all ${
                  activeFilter === tab.id
                    ? 'bg-black text-white shadow-xs'
                    : 'text-[#70706B] hover:text-[#1A1A1A] hover:bg-zinc-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center space-x-1 p-1 bg-zinc-100 rounded-lg">
            <button
              onClick={() => setSalesViewMode('cards')}
              className={`px-3 py-1 text-[9px] uppercase font-bold tracking-wider rounded transition-all ${
                salesViewMode === 'cards'
                  ? 'bg-black text-white shadow-xs'
                  : 'text-[#70706B] hover:text-[#1A1A1A]'
              }`}
            >
              {language === 'sq' ? 'Karta' : 'Cards'}
            </button>
            <button
              onClick={() => setSalesViewMode('table')}
              className={`px-3 py-1 text-[9px] uppercase font-bold tracking-wider rounded transition-all ${
                salesViewMode === 'table'
                  ? 'bg-black text-white shadow-xs'
                  : 'text-[#70706B] hover:text-[#1A1A1A]'
              }`}
            >
              {language === 'sq' ? 'Tabelë' : 'Table'}
            </button>
          </div>
        </div>

        {/* Ledger items */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {filteredSales.length === 0 ? (
            <div className="bg-white border rounded-2xl p-16 text-center max-w-sm mx-auto mt-8 shadow-xs">
              <ShoppingBag className="w-8 h-8 text-[#A1A19E] mx-auto mb-3" />
              <h4 className="font-serif text-sm font-semibold">{language === 'sq' ? 'Nuk u gjet asnjë shitje' : 'No records match search'}</h4>
              <p className="text-xs text-[#70706B] mt-1">{language === 'sq' ? 'Provo të ndryshosh filtrat ose fjalët kyçe.' : 'Adjust search tag or select another source filter.'}</p>
            </div>
          ) : salesViewMode === 'table' ? (
            /* RESPONSIVE TABLE TRANSACTION SPREADSHEET */
            <div className="bg-white border border-[#E5E5E1] rounded-xl overflow-hidden shadow-xs animate-fade-in font-sans">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#FAF9F6] border-b border-[#E5E5E1] text-[10px] text-[#70706B] uppercase tracking-wider font-bold">
                      <th className="py-3 px-4">{language === 'sq' ? 'ID / DATA' : 'REF / DATE'}</th>
                      <th className="py-3 px-4">{language === 'sq' ? 'KLIENTI' : 'CLIENT'}</th>
                      <th className="py-3 px-4">{language === 'sq' ? 'BURIMI' : 'SOURCE'}</th>
                      <th className="py-3 px-4">{language === 'sq' ? 'FUSTANET' : 'DESS ITEMS'}</th>
                      <th className="py-3 px-4 text-right">{language === 'sq' ? 'TOTALI' : 'TOTAL'}</th>
                      <th className="py-3 px-4 text-center">STATUS</th>
                      <th className="py-3 px-4 text-center">{language === 'sq' ? 'VEPRIMET' : 'ACTIONS'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-150 text-[11px] font-semibold text-zinc-900">
                    {filteredSales.map((sale) => {
                      const items = sale.items && sale.items.length > 0
                        ? sale.items
                        : [{
                            id: `leg-${sale.id}`,
                            dressId: sale.dressId || '',
                            dressCode: sale.dressCode || 'GD-801',
                            color: '',
                            sizeSelected: sale.sizeSelected || '40',
                            quantity: sale.quantity || 1,
                            unitPrice: sale.unitPrice || 0,
                            totalPrice: sale.totalPrice || 0
                          }];

                      const invoiceSummary = items.map(it => `${it.dressCode} (EU-${it.sizeSelected} Qty: ${it.quantity})`).join(', ');
                      const shareMsg = encodeURIComponent(
                        language === 'sq'
                          ? `Përshëndetje ${sale.clientName}, porosia juaj me kodet [ ${invoiceSummary} ] është faturuar me vlerën €${sale.totalPrice}. Statusi aktual: ${sale.status}. Faleminderit! - AURELIA Evening`
                          : `Dear ${sale.clientName}, your luxury gown transaction with codes [ ${invoiceSummary} ] is successfully checked out for a total of €${sale.totalPrice}. Current order stage: ${sale.status}. Thank you! - AURELIA`
                      );

                      const clientMatch = clients.find(c => c.id === sale.clientId);
                      const customPhone = clientMatch?.phone || '';
                      const whatsappLink = customPhone 
                        ? `https://wa.me/${customPhone}?text=${shareMsg}` 
                        : `https://wa.me/?text=${shareMsg}`;

                      return (
                        <tr key={sale.id} className="hover:bg-[#FAF9F6]/40 transition-colors">
                          <td className="py-3.5 px-4 font-mono text-[10px] whitespace-nowrap">
                            <span className="text-zinc-400 block text-[9px]">#{sale.id.slice(0, 6)}</span>
                            <span className="text-zinc-800 font-bold">{sale.date}</span>
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-bold text-zinc-950 font-serif">{sale.clientName}</p>
                            <p className="text-[10px] text-[#70706B] font-normal">{sale.clientHandle}</p>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="bg-zinc-100 text-[#70706B] px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-tighter">
                              {sale.orderSource}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex flex-wrap gap-1 font-mono text-[9px] max-w-xs">
                              {items.map((it, i) => (
                                <span key={i} className="bg-[#FAF9F6] border border-zinc-200/50 text-zinc-800 px-1.5 py-0.5 rounded flex items-center space-x-1">
                                  <span>{it.dressCode}</span>
                                  <span className="text-amber-700 font-bold">EU-{it.sizeSelected}</span>
                                  <span className="opacity-60">({it.quantity}x)</span>
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono font-bold text-zinc-950 whitespace-nowrap">
                            €{sale.totalPrice.toLocaleString()}
                          </td>
                          <td className="py-3.5 px-4 text-center whitespace-nowrap">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold font-mono tracking-tight ${
                              sale.status === 'Completed' 
                                ? 'bg-emerald-100 text-emerald-950' 
                                : sale.status === 'Pending Dispatch' 
                                  ? 'bg-amber-100 text-amber-950' 
                                  : 'bg-zinc-100 text-zinc-800'
                            }`}>
                              {sale.status === 'Completed' 
                                ? (language === 'sq' ? 'Përfunduar' : 'Completed') 
                                : sale.status === 'Pending Dispatch' 
                                  ? (language === 'sq' ? 'Në Pritje' : 'Pending Dispatch') 
                                  : (language === 'sq' ? 'Rezervuar' : 'Reserved')}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center justify-center space-x-1.5">
                              <a 
                                href={whatsappLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1 px-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded border border-emerald-200 text-[10px] font-bold flex items-center space-x-1 transition-colors"
                                title="Ping Client on WhatsApp"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                              </a>
                              <button
                                onClick={() => setEditingSale(sale)}
                                className="p-1 hover:bg-zinc-100 rounded border bg-white text-zinc-700"
                                title="Edit Status"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteTransaction(sale.id)}
                                className="p-1 text-[#70706B] hover:text-red-700 hover:bg-red-50 rounded border"
                                title="Cancel and Restock"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            filteredSales.map((sale) => {
              // Resolve purchased items list
              const items = sale.items && sale.items.length > 0
                ? sale.items
                : [{
                    id: `leg-${sale.id}`,
                    dressId: sale.dressId || '',
                    dressCode: sale.dressCode || 'GD-801',
                    color: '',
                    sizeSelected: sale.sizeSelected || '40',
                    quantity: sale.quantity || 1,
                    unitPrice: sale.unitPrice || 0,
                    totalPrice: sale.totalPrice || 0
                  }];

              // Generate beautiful text message link
              const invoiceSummary = items.map(it => `${it.dressCode} (EU-${it.sizeSelected} Qty: ${it.quantity})`).join(', ');
              const shareMsg = encodeURIComponent(
                language === 'sq'
                  ? `Përshëndetje ${sale.clientName}, porosia juaj me kodet [ ${invoiceSummary} ] është faturuar me vlerën €${sale.totalPrice}. Statusi aktual: ${sale.status}. Faleminderit! - AURELIA Evening`
                  : `Dear ${sale.clientName}, your luxury gown transaction with codes [ ${invoiceSummary} ] is successfully checked out for a total of €${sale.totalPrice}. Current order stage: ${sale.status}. Thank you! - AURELIA`
              );

              // Find direct phone
              const clientMatch = clients.find(c => c.id === sale.clientId);
              const customPhone = clientMatch?.phone || '';
              const whatsappLink = customPhone 
                ? `https://wa.me/${customPhone}?text=${shareMsg}` 
                : `https://wa.me/?text=${shareMsg}`;

              return (
                <div 
                  key={sale.id}
                  className="bg-white border border-[#E5E5E1] rounded-xl overflow-hidden hover:border-black transition-colors shadow-xs hover:shadow-md duration-200 flex flex-col justify-between anim-fade-in"
                >
                  {/* Ledger Header */}
                  <div className="p-4 bg-[#FAF9F6] border-b flex justify-between items-center flex-wrap sm:flex-nowrap gap-2">
                    <div className="min-w-0 flex items-center space-x-2.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                      <div>
                        <h4 className="text-xs font-bold font-serif text-zinc-950 flex items-center">
                          <span>{sale.clientName}</span>
                          <span className="ml-1.5 text-[9px] text-[#A1A19E] font-sans font-normal tracking-tight">({sale.clientHandle})</span>
                        </h4>
                        <div className="flex items-center space-x-2 mt-0.5 text-[10px] text-zinc-500 font-mono">
                          <span className="bg-zinc-100 text-[#70706B] px-1 rounded uppercase tracking-tighter text-[8px] font-bold">{sale.orderSource}</span>
                          <span>{sale.date}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold font-mono tracking-tight ${
                        sale.status === 'Completed' 
                          ? 'bg-emerald-100 text-emerald-950' 
                          : sale.status === 'Pending Dispatch' 
                            ? 'bg-amber-100 text-amber-950' 
                            : 'bg-zinc-100 text-zinc-800'
                      }`}>
                        {sale.status === 'Completed' 
                          ? (language === 'sq' ? 'Përfunduar' : 'Completed') 
                          : sale.status === 'Pending Dispatch' 
                            ? (language === 'sq' ? 'Në Pritje' : 'Pending Dispatch') 
                            : (language === 'sq' ? 'Rezervuar' : 'Reserved')}
                      </span>
                    </div>
                  </div>

                  {/* Multi Dress item body lists */}
                  <div className="p-4 space-y-2.5">
                    <span className="block text-[8px] uppercase tracking-widest text-[#A1A19E] font-bold font-mono">
                      {language === 'sq' ? 'Artikujt e Faturuar' : 'Purchased Designs'} ({items.length})
                    </span>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {items.map((it, i) => (
                        <div key={i} className="p-2.5 border border-zinc-100 bg-[#FAF9F6]/30 rounded-lg flex items-center justify-between hover:border-zinc-300 transition-colors">
                          <div className="min-w-0">
                            <span className="font-mono font-bold uppercase text-zinc-950 text-xs tracking-tight">Style: {it.dressCode}</span>
                            <div className="flex items-center space-x-1.5 mt-1">
                              <span className="bg-zinc-950 text-white font-mono text-[9px] font-bold px-1.5 py-0.2 rounded">EU-{it.sizeSelected}</span>
                              {it.color && <span className="text-[9px] bg-amber-50 text-amber-900 border font-medium px-1 rounded">{it.color}</span>}
                            </div>
                          </div>

                          <div className="text-right shrink-0 font-mono text-[10px]">
                            <p className="font-bold text-zinc-950">{it.quantity} pcs</p>
                            <p className="text-zinc-500 text-[9px]">@ €{it.unitPrice}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Ledger Footer Actions */}
                  <div className="p-3 border-t bg-[#FAF9F6]/20 flex justify-between items-center text-xs flex-wrap gap-2">
                    <div className="flex items-center space-x-1 font-mono font-bold text-zinc-950">
                      <span className="text-[9px] font-sans text-zinc-400 uppercase font-medium mr-1.5">{language === 'sq' ? 'Totali:' : 'GRAND TOTAL:'}</span>
                      <span>€{sale.totalPrice.toLocaleString()}</span>
                    </div>

                    <div className="flex items-center space-x-1">
                      <a 
                        href={whatsappLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 text-[10px] bg-emerald-600 hover:bg-emerald-700 text-white rounded font-bold flex items-center space-x-1 transition-colors cursor-pointer mr-1"
                        title="Ping Client on WhatsApp"
                      >
                        <MessageCircle className="w-3 h-3 mr-0.5" />
                        <span>WhatsApp</span>
                      </a>
                      
                      <button
                        onClick={() => setEditingSale(sale)}
                        className="p-1 hover:bg-zinc-100 rounded border bg-white"
                        title="Edit Status"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDeleteTransaction(sale.id)}
                        className="p-1 text-[#70706B] hover:text-red-700 hover:bg-red-50 rounded border"
                        title="Cancel Order & Restock Gowns"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                </div>
              );
            })
          )}
        </div>

      </div>

      {/* RIGHT: Financial Stats Terminal (Span 5) */}
      <div className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-[#E5E5E1] bg-white p-6 lg:p-8 shrink-0 flex flex-col justify-between overflow-y-auto">
        <div className="space-y-6">
          
          <div className="p-5 bg-black text-white rounded-2xl flex flex-col justify-between shadow-md">
            <div>
              <span className="text-[8px] lg:text-[9px] tracking-widest text-amber-200 uppercase font-bold block">{t.totalBookedSales}</span>
              <p className="text-3xl font-serif text-amber-200 font-light mt-1.5 font-bold">
                €{totalRevenue.toLocaleString()}
              </p>
            </div>
            
            <p className="text-[9px] text-zinc-400 font-mono uppercase tracking-tight mt-6">
              AURELIA DESIGNER GROUP POS
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-950 border-b pb-2">
              {language === 'sq' ? 'Statistikat e Regjistrit' : 'Ledger Analytics'}
            </h3>

            <div className="space-y-3 font-medium text-xs text-zinc-950 font-sans">
              <div className="flex justify-between">
                <span className="text-zinc-500 font-normal">{language === 'sq' ? 'Rezervime Pezull:' : 'Reserved holds:'}</span>
                <span className="font-bold text-[#C48B58]">{totalSocialOrdersPending} orders</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500 font-normal">{language === 'sq' ? 'Volumi me Shumicë:' : 'Wholesale total units:'}</span>
                <span className="font-bold font-mono text-zinc-900">{wholesaleVolume} pcs</span>
              </div>
            </div>
          </div>

          <div className="p-4 bg-amber-50/20 border border-amber-100 rounded-xl space-y-2 text-[10px] text-zinc-650 leading-relaxed font-sans">
            <div className="flex items-center space-x-1.5 text-[#C48B58]">
              <Info className="w-4 h-4" />
              <strong className="font-bold text-amber-950 uppercase text-[9px]">Aurelia Info</strong>
            </div>
            <p>
              {language === 'sq'
                ? 'Sistemi inteligjent i blerjes zbret automatikisht stokun për çdo artikull të përfshirë në faturë kur kryeni faturimin sipas madhësive të zgjedhura.'
                : 'The smart POS automatically restocks all products if a transaction is canceled, ensuring absolute consistency in real time.'}
            </p>
          </div>

        </div>

        <div className="pt-8 border-t border-[#F0F0EE] mt-6 text-center text-[9px] uppercase tracking-widest font-mono text-zinc-400">
          CENTRAL CASHIER ACTIVE
        </div>

      </div>

      {/* checkout popup modal */}
      {isAddingSale && (
        <AddSaleModal
          isOpen={isAddingSale}
          onClose={() => setIsAddingSale(false)}
          onSave={handleAddSaleSave}
          dresses={dresses}
          clients={clients}
          setClients={setClients}
          language={language}
        />
      )}

      {/* edit popup modal */}
      {editingSale && (
        <EditSaleModal
          sale={editingSale}
          isOpen={!!editingSale}
          onClose={() => setEditingSale(null)}
          onSave={handleEditSaleSave}
          dresses={dresses}
          language={language}
        />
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
