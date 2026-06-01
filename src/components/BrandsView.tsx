import React, { useState } from 'react';
import { Dress } from '../types';
import { Language, getTranslation } from '../translations';
import { Award, Layers, Edit2, Trash2, Plus, Sparkles, Check, X, AlertTriangle } from 'lucide-react';

interface BrandsViewProps {
  dresses: Dress[];
  setDresses: React.Dispatch<React.SetStateAction<Dress[]>>;
  brands: string[];
  setBrands: React.Dispatch<React.SetStateAction<string[]>>;
  collections: string[];
  setCollections: React.Dispatch<React.SetStateAction<string[]>>;
  language: Language;
}

export function BrandsView({
  dresses,
  setDresses,
  brands,
  setBrands,
  collections,
  setCollections,
  language
}: BrandsViewProps) {
  const t = getTranslation(language);

  // States for adding brand
  const [newBrandName, setNewBrandName] = useState('');
  const [errorBrand, setErrorBrand] = useState('');

  // States for adding collection
  const [newCollectionName, setNewCollectionName] = useState('');
  const [errorCollection, setErrorCollection] = useState('');

  // States for editing brand
  const [editingBrandIndex, setEditingBrandIndex] = useState<number | null>(null);
  const [editingBrandValue, setEditingBrandValue] = useState('');

  // States for editing collection
  const [editingCollectionIndex, setEditingCollectionIndex] = useState<number | null>(null);
  const [editingCollectionValue, setEditingCollectionValue] = useState('');

  // Custom confirmation modal state (replaces window.confirm)
  const [deleteTarget, setDeleteTarget] = useState<{ type: 'brand' | 'collection'; name: string; count: number } | null>(null);

  // Handle Create Brand
  const handleAddBrand = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newBrandName.trim();
    if (!trimmed) return;

    if (brands.includes(trimmed)) {
      setErrorBrand(language === 'sq' ? 'Kjo markë ekziston tashmë!' : 'This brand already exists!');
      setTimeout(() => setErrorBrand(''), 4500);
      return;
    }

    setBrands([...brands, trimmed]);
    setNewBrandName('');
    setErrorBrand('');
  };

  // Handle Edit Brand
  const handleSaveBrandEdit = (index: number) => {
    const oldName = brands[index];
    const newName = editingBrandValue.trim();
    if (!newName || oldName === newName) {
      setEditingBrandIndex(null);
      return;
    }

    // Update global brands array
    const updatedBrands = [...brands];
    updatedBrands[index] = newName;
    setBrands(updatedBrands);

    // Update all matching dresses in inventory
    const updatedDresses = dresses.map(dress => {
      if (dress.brand === oldName) {
        return { ...dress, brand: newName };
      }
      return dress;
    });
    setDresses(updatedDresses);

    setEditingBrandIndex(null);
  };

  // Handle Delete Brand
  const handleDeleteBrand = (brandName: string) => {
    const count = dresses.filter(d => d.brand === brandName).length;
    setDeleteTarget({ type: 'brand', name: brandName, count });
  };

  const executeDeleteBrand = (brandName: string) => {
    setBrands(brands.filter(b => b !== brandName));
    
    // Reset dresses with this brand to generic or default
    const updatedDresses = dresses.map(dress => {
      if (dress.brand === brandName) {
        return { ...dress, brand: 'Aurelia Custom' };
      }
      return dress;
    });
    setDresses(updatedDresses);
    setDeleteTarget(null);
  };

  // Handle Create Collection
  const handleAddCollection = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCollectionName.trim();
    if (!trimmed) return;

    if (collections.includes(trimmed)) {
      setErrorCollection(language === 'sq' ? 'Ky koleksion ekziston tashmë!' : 'This collection already exists!');
      setTimeout(() => setErrorCollection(''), 4500);
      return;
    }

    setCollections([...collections, trimmed]);
    setNewCollectionName('');
    setErrorCollection('');
  };

  // Handle Edit Collection
  const handleSaveCollectionEdit = (index: number) => {
    const oldName = collections[index];
    const newName = editingCollectionValue.trim();
    if (!newName || oldName === newName) {
      setEditingCollectionIndex(null);
      return;
    }

    // Update global collection array
    const updatedCollections = [...collections];
    updatedCollections[index] = newName;
    setCollections(updatedCollections);

    // Update all matching dresses in inventory
    const updatedDresses = dresses.map(dress => {
      if (dress.collection === oldName) {
        return { ...dress, collection: newName };
      }
      return dress;
    });
    setDresses(updatedDresses);

    setEditingCollectionIndex(null);
  };

  // Handle Delete Collection
  const handleDeleteCollection = (collectionName: string) => {
    const count = dresses.filter(d => d.collection === collectionName).length;
    setDeleteTarget({ type: 'collection', name: collectionName, count });
  };

  const executeDeleteCollection = (collectionName: string) => {
    setCollections(collections.filter(c => c !== collectionName));

    // Reset dresses with this collection to "Satin Collection"
    const updatedDresses = dresses.map(dress => {
      if (dress.collection === collectionName) {
        return { ...dress, collection: 'Satin Collection' };
      }
      return dress;
    });
    setDresses(updatedDresses);
    setDeleteTarget(null);
  };

  return (
    <div className="p-8 md:p-10 space-y-10 max-w-7xl mx-auto font-sans animate-fade-in select-none">
      
      {/* Title Header */}
      <div>
        <div className="flex items-center space-x-2">
          <Sparkles className="w-5 h-5 text-amber-600 animate-pulse" />
          <span className="text-[10px] tracking-[0.25em] uppercase text-[#C48B58] font-bold block">
            {language === 'sq' ? 'Konfigurimi i Katalogut Autentik' : 'Signature Catalog Setup'}
          </span>
        </div>
        <h2 className="text-2xl font-serif text-[#1A1A1A] font-semibold mt-1">
          {language === 'sq' ? 'Menaxhimi i Markave & Koleksioneve' : 'Designer Brands & Collections'}
        </h2>
        <p className="text-xs text-[#70706B] font-medium mt-1">
          {language === 'sq'
            ? 'Këtu mund të modifikoni ose fshini markat dhe koleksionet. Ndryshimet do të përditësohen automatikisht në të gjithë fustanet përkatës.'
            : 'Surgically edit or remove luxury categories. Modifying values will automatically update matching gowns globally.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* BRAND MANAGEMENT SECTION */}
        <div className="bg-white rounded-2xl border border-[#E5E5E1] shadow-xs flex flex-col overflow-hidden">
          {/* Section Header */}
          <div className="p-6 border-b border-[#E5E5E1] bg-[#FAF9F6] flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Award className="w-5 h-5 text-[#C48B58]" />
              <h3 className="font-serif font-bold text-zinc-900 text-sm">
                {language === 'sq' ? 'Markat e Dizajnerit' : 'Designer Brands'}
              </h3>
            </div>
            <span className="text-xs px-2.5 py-1 bg-amber-50 border border-amber-200 text-amber-950 font-bold rounded-full">
              {brands.length} {language === 'sq' ? 'Marka' : 'Brands'}
            </span>
          </div>

          {/* Add Brand Form */}
          <div className="flex flex-col border-b border-[#E5E5E1] bg-zinc-50/50">
            <form onSubmit={handleAddBrand} className="p-6 flex space-x-3">
              <input
                type="text"
                required
                placeholder={language === 'sq' ? 'Krijo ose shto markë të re...' : 'Add a new designer luxury brand...'}
                value={newBrandName}
                onChange={(e) => setNewBrandName(e.target.value)}
                className="flex-1 bg-white border border-[#E5E5E1] rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-black font-semibold"
              />
              <button
                type="submit"
                className="px-5 py-2.5 bg-zinc-900 hover:bg-black text-white text-xs font-bold rounded-xl flex items-center space-x-1.5 transition-all shadow-sm shrink-0 font-sans cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{language === 'sq' ? 'Shto' : 'Add'}</span>
              </button>
            </form>
            {errorBrand && (
              <div className="mx-6 mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-800 text-[11px] font-semibold flex items-center space-x-2 animate-fade-in">
                <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                <span>{errorBrand}</span>
              </div>
            )}
          </div>

          {/* List of Brands */}
          <div className="p-6 divide-y divide-zinc-100 max-h-[450px] overflow-y-auto">
            {brands.map((brandName, idx) => {
              const occurrences = dresses.filter(d => d.brand === brandName).length;
              const isEditing = editingBrandIndex === idx;

              return (
                <div key={idx} className="py-3.5 flex items-center justify-between group animate-fade-in">
                  
                  {isEditing ? (
                    <div className="flex items-center space-x-2 flex-1 mr-4">
                      <input
                        type="text"
                        value={editingBrandValue}
                        onChange={(e) => setEditingBrandValue(e.target.value)}
                        className="flex-1 bg-[#FAF9F6] border border-[#E5E5E1] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-black font-semibold"
                        autoFocus
                      />
                      <button
                        onClick={() => handleSaveBrandEdit(idx)}
                        className="p-1.5 bg-green-500 hover:bg-green-600 rounded-lg text-white"
                        title="Save"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setEditingBrandIndex(null)}
                        className="p-1.5 bg-zinc-400 hover:bg-zinc-500 rounded-lg text-white"
                        title="Cancel"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-3.5 flex-1 min-w-0">
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0"></div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs font-bold text-zinc-900 truncate">
                          {brandName}
                        </span>
                        <span className="text-[10px] text-zinc-500 font-semibold font-mono">
                          {occurrences} {language === 'sq' ? 'fustane të lidhura' : 'associated gowns'}
                        </span>
                      </div>
                    </div>
                  )}

                  {!isEditing && (
                    <div className="flex items-center space-x-1 shrink-0 opacity-100 lg:opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => {
                          setEditingBrandIndex(idx);
                          setEditingBrandValue(brandName);
                        }}
                        className="p-2 text-zinc-650 hover:bg-zinc-100 rounded-lg"
                        title={language === 'sq' ? 'Edito Emrin' : 'Edit Name'}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteBrand(brandName)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                        title={language === 'sq' ? 'Fshij Markën' : 'Delete Brand'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                </div>
              );
            })}
          </div>
        </div>

        {/* COLLECTION MANAGEMENT SECTION */}
        <div className="bg-white rounded-2xl border border-[#E5E5E1] shadow-xs flex flex-col overflow-hidden">
          {/* Section Header */}
          <div className="p-6 border-b border-[#E5E5E1] bg-[#FAF9F6] flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Layers className="w-5 h-5 text-[#C48B58]" />
              <h3 className="font-serif font-bold text-zinc-900 text-sm">
                {language === 'sq' ? 'Koleksionet e Katalogut' : 'Signature Collections'}
              </h3>
            </div>
            <span className="text-xs px-2.5 py-1 bg-amber-50 border border-amber-200 text-amber-950 font-bold rounded-full">
              {collections.length} {language === 'sq' ? 'Koleksione' : 'Collections'}
            </span>
          </div>

          {/* Add Collection Form */}
          <div className="flex flex-col border-b border-[#E5E5E1] bg-zinc-50/50">
            <form onSubmit={handleAddCollection} className="p-6 flex space-x-3">
              <input
                type="text"
                required
                placeholder={language === 'sq' ? 'Krijo ose shto koleksion të ri...' : 'Create new signature catalog collection...'}
                value={newCollectionName}
                onChange={(e) => setNewCollectionName(e.target.value)}
                className="flex-1 bg-white border border-[#E5E5E1] rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-black font-semibold"
              />
              <button
                type="submit"
                className="px-5 py-2.5 bg-zinc-900 hover:bg-black text-white text-xs font-bold rounded-xl flex items-center space-x-1.5 transition-all shadow-sm shrink-0 font-sans cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{language === 'sq' ? 'Shto' : 'Add'}</span>
              </button>
            </form>
            {errorCollection && (
              <div className="mx-6 mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-800 text-[11px] font-semibold flex items-center space-x-2 animate-fade-in">
                <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                <span>{errorCollection}</span>
              </div>
            )}
          </div>

          {/* List of Collections */}
          <div className="p-6 divide-y divide-zinc-100 max-h-[450px] overflow-y-auto">
            {collections.map((collectionName, idx) => {
              const occurrences = dresses.filter(d => d.collection === collectionName).length;
              const isEditing = editingCollectionIndex === idx;

              return (
                <div key={idx} className="py-3.5 flex items-center justify-between group animate-fade-in">

                  {isEditing ? (
                    <div className="flex items-center space-x-2 flex-1 mr-4">
                      <input
                        type="text"
                        value={editingCollectionValue}
                        onChange={(e) => setEditingCollectionValue(e.target.value)}
                        className="flex-1 bg-[#FAF9F6] border border-[#E5E5E1] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#A8703C] font-semibold"
                        autoFocus
                      />
                      <button
                        onClick={() => handleSaveCollectionEdit(idx)}
                        className="p-1.5 bg-green-500 hover:bg-green-600 rounded-lg text-white"
                        title="Save"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setEditingCollectionIndex(null)}
                        className="p-1.5 bg-zinc-400 hover:bg-zinc-500 rounded-lg text-white"
                        title="Cancel"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-3.5 flex-1 min-w-0">
                      <div className="w-2.5 h-2.5 rounded-full bg-neutral-400 shrink-0"></div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs font-bold text-zinc-900 truncate">
                          {collectionName}
                        </span>
                        <span className="text-[10px] text-zinc-500 font-semibold font-mono">
                          {occurrences} {language === 'sq' ? 'fustane të lidhura' : 'gowns assigned'}
                        </span>
                      </div>
                    </div>
                  )}

                  {!isEditing && (
                    <div className="flex items-center space-x-1 shrink-0 opacity-100 lg:opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => {
                          setEditingCollectionIndex(idx);
                          setEditingCollectionValue(collectionName);
                        }}
                        className="p-2 text-zinc-650 hover:bg-zinc-100 rounded-lg"
                        title={language === 'sq' ? 'Edito Emrin' : 'Edit Name'}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteCollection(collectionName)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                        title={language === 'sq' ? 'Fshij Koleksionin' : 'Delete Collection'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* LUXURY IN-APP DELETION MODAL */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-xs select-none animate-fade-in">
          <div className="bg-[#FAF9F5] rounded-3xl w-full max-w-md shadow-2xl border border-[#EBE8E0] overflow-hidden p-6 text-center space-y-6 scale-in">
            <div className="w-14 h-14 bg-red-50 border border-red-200 rounded-full flex items-center justify-center text-red-600 mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="space-y-2">
              <span className="text-[10px] uppercase font-black tracking-widest text-[#C48B58]">
                {language === 'sq' ? 'Konfirmim i Ndjeshëm' : 'Boutique Security Authorization'}
              </span>
              <h4 className="font-serif text-xl text-zinc-900 font-medium">
                {deleteTarget.type === 'brand' 
                  ? (language === 'sq' ? `Fshirja e Markës` : `Retire Designer Brand`)
                  : (language === 'sq' ? `Fshirja e Koleksionit` : `Retire Collection`)}
              </h4>
              <p className="text-xs text-zinc-650 leading-relaxed max-w-sm mx-auto">
                {deleteTarget.type === 'brand'
                  ? (language === 'sq' 
                      ? `A jeni i sigurt që dëshironi të fshini markën "${deleteTarget.name}"? Ky veprim do të modifikojë ${deleteTarget.count} fustane të lidhura me të duke i zhvendosur tek marka e përgjithshme.`
                      : `Are you sure you want to retire the luxury brand "${deleteTarget.name}"? This action will update ${deleteTarget.count} catalog gowns by resetting their designer brand tags.`)
                  : (language === 'sq' 
                      ? `A jeni i sigurt që dëshironi të fshini koleksionin "${deleteTarget.name}"? Ky veprim do të modifikojë ${deleteTarget.count} fustane të lidhura duke i zhvendosur tek një koleksion standart.`
                      : `Are you sure you want to retire the custom collection "${deleteTarget.name}"? This action will safekeep ${deleteTarget.count} affected styles by rolling them onto the General Collection.`)}
              </p>
            </div>

            <div className="flex space-x-3 font-sans">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-3 bg-white hover:bg-zinc-50 text-zinc-800 border border-zinc-200 rounded-xl font-bold text-xs transition-colors cursor-pointer"
              >
                {language === 'sq' ? 'Anulo veprimin' : 'Cancel authorization'}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (deleteTarget.type === 'brand') {
                    executeDeleteBrand(deleteTarget.name);
                  } else {
                    executeDeleteCollection(deleteTarget.name);
                  }
                }}
                className="flex-1 py-3 bg-red-650 hover:bg-red-700 text-white rounded-xl font-black text-xs transition-colors cursor-pointer shadow-sm"
              >
                {language === 'sq' ? 'Po, fshije' : 'Yes, Authorize Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
