import React, { useState, useEffect } from 'react';
import { Sale, Dress } from '../types';
import { Check, ShoppingBag, Tag } from 'lucide-react';
import { Language, getTranslation } from '../translations';

interface EditSaleModalProps {
  sale: Sale;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedSale: Sale) => void;
  dresses: Dress[];
  language: Language;
}

export function EditSaleModal({
  sale,
  isOpen,
  onClose,
  onSave,
  dresses,
  language,
}: EditSaleModalProps) {
  const t = getTranslation(language);

  const isMultiItem = sale.items && sale.items.length > 0;

  // Legacy Form states (Only for single product legacy orders)
  const [quantity, setQuantity] = useState((sale.quantity || 1).toString());
  const [size, setSize] = useState<string>(sale.sizeSelected || '40');
  const [unitPrice, setUnitPrice] = useState((sale.unitPrice || 0).toString());

  // General Transaction fields
  const [status, setStatus] = useState<'Completed' | 'Pending Dispatch' | 'Reserved'>(sale.status);
  const [source, setSource] = useState<'Instagram' | 'WhatsApp' | 'In-Store' | 'Wholesale Portal'>(sale.orderSource);

  useEffect(() => {
    setQuantity((sale.quantity || 1).toString());
    setSize(sale.sizeSelected || '40');
    setUnitPrice((sale.unitPrice || 0).toString());
    setStatus(sale.status);
    setSource(sale.orderSource);
  }, [sale]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let updatedSale: Sale;

    if (isMultiItem) {
      updatedSale = {
        ...sale,
        status,
        orderSource: source,
        isOnlineOrder: source === 'Instagram' || source === 'WhatsApp',
      };
    } else {
      const qtyNum = Math.max(1, parseInt(quantity) || 1);
      const priceNum = Math.max(0, parseFloat(unitPrice) || 0);

      updatedSale = {
        ...sale,
        quantity: qtyNum,
        sizeSelected: size as any,
        unitPrice: priceNum,
        totalPrice: qtyNum * priceNum,
        status,
        orderSource: source,
        isOnlineOrder: source === 'Instagram' || source === 'WhatsApp',
      };
    }

    onSave(updatedSale);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 backdrop-blur-xs select-none">
      <div className="bg-white rounded-xl w-full max-w-md shadow-xl overflow-hidden animate-fade-in animate-duration-150">
        
        {/* Header */}
        <div className="p-5 border-b border-zinc-100 flex justify-between items-center bg-zinc-50">
          <div>
            <h3 className="font-serif text-base font-bold text-zinc-900">
              {language === 'sq' ? 'Modifiko Porosinë' : 'Edit Order Record'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center hover:bg-zinc-200 font-mono text-lg font-bold transition-all"
          >
            ×
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          
          {/* Item details row */}
          {isMultiItem ? (
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-zinc-700">
                {language === 'sq' ? 'Produktet në Faturë' : 'Invoice Gowns'}
              </label>
              
              <div className="space-y-1.5 max-h-[160px] overflow-y-auto border border-zinc-200 p-2 bg-zinc-50 rounded-lg">
                {sale.items?.map((item, idx) => (
                  <div key={idx} className="p-2.5 bg-white border border-zinc-150 rounded-md text-xs flex justify-between items-center font-sans shadow-sm">
                    <div>
                      <span className="font-mono font-bold uppercase text-zinc-900">{item.dressCode}</span>
                      <span className="ml-2 px-1.5 py-0.5 bg-zinc-100 text-zinc-650 font-bold text-[10px] rounded font-mono">
                        EU-{item.sizeSelected}
                      </span>
                    </div>

                    <div className="text-right font-mono text-xs text-zinc-500">
                      {item.quantity} copë × €{item.unitPrice}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-3 bg-zinc-50 border border-zinc-200 rounded-lg text-sm space-y-1">
              <p className="text-zinc-550 uppercase text-[9px] font-bold tracking-wider">
                {language === 'sq' ? 'MODELI I FUSTANIT' : 'LEGACY GOWN STYLE'}
              </p>
              <p className="font-mono font-bold text-zinc-900 uppercase">
                {sale.dressCode}
              </p>
            </div>
          )}

          {/* Legacy Editable fields (only for legacy rows) */}
          {!isMultiItem && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  {language === 'sq' ? 'Sasia *' : 'Quantity *'}
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none font-mono text-center"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  {language === 'sq' ? 'Madhësia *' : 'Selected Size *'}
                </label>
                <select
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none"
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
            </div>
          )}

          {/* Price override & source select */}
          <div className="grid grid-cols-2 gap-3">
            {!isMultiItem ? (
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1">
                  {language === 'sq' ? 'Kosto për Copë (€)' : 'Unit Price *'}
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={unitPrice}
                  onChange={(e) => setUnitPrice(e.target.value)}
                  className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2 text-sm focus:border-zinc-200 focus:outline-none font-bold font-mono text-zinc-900"
                />
              </div>
            ) : (
              <div className="bg-zinc-50 p-2.5 border border-zinc-200 rounded-lg text-xs flex flex-col justify-center">
                <span className="text-[10px] text-zinc-500 font-bold uppercase">{language === 'sq' ? 'TOTAL ARTIKUJ' : 'TOTAL ARTICLES'}</span>
                <span className="font-bold text-sm text-zinc-800 font-mono mt-0.5">
                  {sale.items?.reduce((sum, item) => sum + item.quantity, 0)} {language === 'sq' ? 'copë' : 'items'}
                </span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1">
                {language === 'sq' ? 'Burimi' : 'Order Source'}
              </label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value as any)}
                className="w-full bg-white border border-zinc-200 rounded-lg px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none"
              >
                <option value="Instagram">Instagram</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="In-Store">In-Store</option>
                <option value="Wholesale Portal">Wholesale Portal</option>
              </select>
            </div>
          </div>

          {/* Action tags status selection */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-zinc-700">
              {language === 'sq' ? 'Statusi i Porosisë' : 'Order Status'}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: language === 'sq' ? 'Mbyllur' : 'Completed', val: 'Completed' },
                { label: language === 'sq' ? 'Në dërgim' : 'Pending', val: 'Pending Dispatch' },
                { label: language === 'sq' ? 'Rezervuar' : 'Reserved', val: 'Reserved' },
              ].map(item => (
                <button
                  key={item.val}
                  type="button"
                  onClick={() => setStatus(item.val as any)}
                  className={`py-2 rounded-lg text-xs font-semibold transition-all border ${
                    status === item.val
                      ? 'bg-zinc-900 text-white border-zinc-900 shadow-sm'
                      : 'bg-white text-zinc-650 border-zinc-200 hover:border-zinc-400'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-zinc-50 p-3 rounded-lg border border-zinc-200 flex items-center justify-between text-zinc-900 font-mono">
            <span className="text-xs text-zinc-550 uppercase font-semibold font-sans">
              {language === 'sq' ? 'TOTALI I FATURUAR' : 'INVOICE GRAND TOTAL'}
            </span>
            <span className="font-bold text-lg text-zinc-900">
              €{sale.totalPrice.toLocaleString()}
            </span>
          </div>

          {/* Action strip */}
          <div className="flex justify-end space-x-2 pt-4 border-t border-zinc-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-zinc-200 rounded-lg text-xs font-semibold text-zinc-750 hover:bg-zinc-50 transition-colors"
            >
              {t.cancelBtn}
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-zinc-900 hover:bg-zinc-850 text-white rounded-lg text-xs font-semibold flex items-center space-x-1 shadow-sm"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{language === 'sq' ? 'Ruaj Ndryshimet' : 'Save Adjustments'}</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
