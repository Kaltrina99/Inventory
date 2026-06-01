import React, { useState } from 'react';
import { Dress, Client, Sale, SaleItem } from '../types';
import { 
  TrendingUp, 
  Coins, 
  ShoppingBag, 
  Users, 
  AlertTriangle, 
  BarChart3, 
  Instagram, 
  PieChart, 
  ArrowUpRight, 
  Percent,
  Layers,
  Archive,
  Star
} from 'lucide-react';
import { Language, getTranslation } from '../translations';

interface DashboardViewProps {
  dresses: Dress[];
  sales: Sale[];
  clients: Client[];
  language: Language;
  setCurrentView: (view: 'inventory' | 'sales' | 'crm') => void;
}

export function DashboardView({
  dresses,
  sales,
  clients,
  language,
  setCurrentView
}: DashboardViewProps) {
  const t = getTranslation(language);

  // Helper helper to flat-map all items inside a sale (supports both old single-dress schema & new multi-dress cart schema)
  const getSaleItems = (sale: Sale): { dressId: string; dressCode: string; quantity: number; unitPrice: number; totalPrice: number }[] => {
    if (sale.items && sale.items.length > 0) {
      return sale.items;
    }
    // Fallback migration mapping
    return [{
      dressId: sale.dressId || '',
      dressCode: sale.dressCode || 'GD-801',
      quantity: sale.quantity || 1,
      unitPrice: sale.unitPrice || 0,
      totalPrice: sale.totalPrice || 0
    }];
  };

  // 1. Compute core metrics
  const totalRevenue = sales.reduce((sum, s) => sum + s.totalPrice, 0);
  
  // Clean active dresses (excluding archived ones)
  const activeDresses = dresses.filter(d => !d.isArchived);
  const archivedDressesCount = dresses.filter(d => d.isArchived).length;

  const totalActiveStock = activeDresses.reduce((sum, d) => sum + d.totalStock, 0);
  const totalLandedCapital = activeDresses.reduce((sum, d) => sum + (d.purchasePrice + d.borderCost) * d.totalStock, 0);

  // Profit/Margin Calculations
  let totalCostOfGoodsSold = 0;
  let totalPiecesSold = 0;

  sales.forEach(sale => {
    const sItems = getSaleItems(sale);
    sItems.forEach(item => {
      totalPiecesSold += item.quantity;
      const originalDress = dresses.find(d => d.id === item.dressId);
      if (originalDress) {
        const landedCost = originalDress.purchasePrice + originalDress.borderCost;
        totalCostOfGoodsSold += landedCost * item.quantity;
      } else {
        // Fallback fallback if style deleted
        totalCostOfGoodsSold += (item.unitPrice * 0.35) * item.quantity; 
      }
    });
  });

  const estimatedProfit = Math.max(0, totalRevenue - totalCostOfGoodsSold);
  const averageOrderValue = sales.length > 0 ? totalRevenue / sales.length : 0;
  
  // Stock alerts
  const lowStockDresses = activeDresses.filter(d => d.totalStock > 0 && d.totalStock < 5);
  const outOfStockDresses = activeDresses.filter(d => d.totalStock === 0);

  // 2. Channel statistics
  const channelCounts = sales.reduce((acc, s) => {
    const src = s.orderSource || 'Instagram';
    acc[src] = (acc[src] || 0) + s.totalPrice;
    return acc;
  }, {} as Record<string, number>);

  const channelsList = Object.entries(channelCounts).map(([name, val]) => ({
    name,
    val,
    percent: totalRevenue > 0 ? Math.round((val / totalRevenue) * 100) : 0
  })).sort((a, b) => b.val - a.val);

  // 3. Best Selling Styles
  const selectDressQtyRank: Record<string, { code: string; brand: string; qty: number; salesVal: number; img: string }> = {};
  sales.forEach(sale => {
    getSaleItems(sale).forEach(item => {
      if (!selectDressQtyRank[item.dressId]) {
        const matchingDr = dresses.find(d => d.id === item.dressId);
        selectDressQtyRank[item.dressId] = {
          code: item.dressCode,
          brand: matchingDr?.brand || 'Designer Gown',
          qty: 0,
          salesVal: 0,
          img: matchingDr?.image || 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=200'
        };
      }
      selectDressQtyRank[item.dressId].qty += item.quantity;
      selectDressQtyRank[item.dressId].salesVal += item.totalPrice;
    });
  });

  const bestSellingStyles = Object.values(selectDressQtyRank)
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 4);

  // 4. Brand performance
  const brandSales: Record<string, number> = {};
  sales.forEach(sale => {
    getSaleItems(sale).forEach(item => {
      const matchedDr = dresses.find(d => d.id === item.dressId);
      const bName = matchedDr?.brand || 'Other Gowns';
      brandSales[bName] = (brandSales[bName] || 0) + item.totalPrice;
    });
  });

  const topBrands = Object.entries(brandSales).map(([brandName, revenue]) => ({
    brandName,
    revenue,
    percent: totalRevenue > 0 ? Math.round((revenue / totalRevenue) * 100) : 0
  })).sort((a,b) => b.revenue - a.revenue).slice(0, 4);

  // Translation sets for Dashboard specific
  const text = {
    overview: language === 'sq' ? 'Përmbledhja e Rezultateve' : 'Performance Overview',
    revenue: language === 'sq' ? 'Xhiroja Bruto (€)' : 'Gross Booked revenue',
    profit: language === 'sq' ? 'Margjina Neto (Fitimi)' : 'Net Est. Profit Margin',
    soldCount: language === 'sq' ? 'Fustane të Shitur' : 'Total Pieces Sold',
    averageSales: language === 'sq' ? 'Mesatarja për Porosi' : 'Average Order Value',
    capitalLanded: language === 'sq' ? 'Kapitali në Stok' : 'Capital Held in Stock',
    totalStyles: language === 'sq' ? 'Stilet Aktive' : 'Active Unique SKU Styles',
    channelSeg: language === 'sq' ? 'Segmentizimi i Kanaleve' : 'Sales Channel Segment',
    bestSellers: language === 'sq' ? 'Stilet më të Shitura' : 'Best Selling Styles',
    designerPerformance: language === 'sq' ? 'Performanca e Dizajnerëve' : 'Designer Sales Performance',
    alerts: language === 'sq' ? 'Sinjalet e Kontrollit' : 'Urgent Inventory Signal',
    outOfStock: language === 'sq' ? 'Ezauruar plotësisht (0 copë)' : 'Out of Stock (Zero Units)',
    lowStock: language === 'sq' ? 'Pranë Konsumimit (Stok i Ulët)' : 'Near Depletion (Low Stock)',
    activeBoutiques: language === 'sq' ? 'Boutique Partnerë Aktivë' : 'Active Salon Partners',
    viewInventory: language === 'sq' ? 'Hap Inventarin' : 'Go to Inventory',
    viewSales: language === 'sq' ? 'Hap Shitjet' : 'Go to Sales',
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#F8F8F7] p-6 lg:p-8 animate-fade-in select-none space-y-6">
      
      {/* Dynamic Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#E5E5E1] pb-5">
        <div>
          <span className="text-xs tracking-wider uppercase text-amber-700 font-bold block mb-1">
            {language === 'sq' ? '📈 PANELI KRYESOR I ANALIZAVE' : '📈 MAIN EXECUTIVE REPORT'}
          </span>
          <h2 className="text-2xl font-serif text-[#1A1A1A] font-bold">
            {language === 'sq' ? 'Përmbledhja e Dyqanit Aurelia' : 'Aurelia Boutique Performance Dashboard'}
          </h2>
        </div>
        
        {/* Quick Insights pill */}
        <div className="flex items-center space-x-2 mt-3 md:mt-0 px-4 py-2 bg-white border border-[#E5E5E1] rounded-full text-xs text-zinc-700 font-bold">
          <Star className="w-4 h-4 text-[#C48B58] fill-[#C48B58]" />
          <span>
            {language === 'sq' 
              ? `${sales.length} Shitje të Regjistruara`
              : `${sales.length} Registered Sales Transactions`}
          </span>
        </div>
      </div>

      {/* 4 Core Metric Indicators (Luxury Bento Top) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Revenue Card */}
        <div className="bg-white border-2 border-[#E5E5E1] rounded-2xl p-6 hover:border-amber-600 transition-all duration-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-extrabold tracking-wider text-zinc-500">{text.overview}: {text.revenue}</span>
            <div className="bg-amber-100 p-2 rounded-xl text-amber-800">
              <Coins className="w-5 h-5 stroke-[2.5]" />
            </div>
          </div>
          <div className="mt-5 flex items-baseline justify-between">
            <h3 className="text-3xl font-serif font-extrabold text-zinc-950">
              €{totalRevenue.toLocaleString()}
            </h3>
            <span className="text-xs text-green-700 font-bold flex items-center bg-green-100 px-2 py-1 rounded-lg">
              <ArrowUpRight className="w-3 h-3 mr-0.5" /> 100%
            </span>
          </div>
          <p className="text-xs text-[#70706B] font-bold mt-2 uppercase tracking-tight">
            {language === 'sq' ? 'Gjithsej shitje të kryera' : 'All checked-out invoice sums'}
          </p>
        </div>

        {/* Estimated Profit Margin Card */}
        <div className="bg-[#1A1A1A] text-white rounded-2xl p-6 border-2 border-[#1A1A1A] hover:bg-black transition-all duration-200 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-extrabold tracking-wider text-amber-200">{text.profit}</span>
            <div className="bg-zinc-800 p-2 rounded-xl text-amber-300">
              <TrendingUp className="w-5 h-5 stroke-[2.5]" />
            </div>
          </div>
          <div className="mt-5 flex items-baseline justify-between">
            <h3 className="text-3xl font-serif font-extrabold text-amber-200">
              €{estimatedProfit.toLocaleString()}
            </h3>
            <span className="text-xs text-amber-100 font-bold flex items-center bg-zinc-800 px-2 py-1 rounded-lg">
              <Percent className="w-3 h-3 mr-0.5" /> 
              {totalRevenue > 0 ? Math.round((estimatedProfit / totalRevenue) * 100) : 0}%
            </span>
          </div>
          <p className="text-xs text-zinc-300 font-bold mt-2 uppercase tracking-tight">
            {language === 'sq' ? 'Fitimi neto i llogaritur' : 'Estimated net margin'}
          </p>
        </div>

        {/* Pieces Sold count */}
        <div className="bg-white border-2 border-[#E5E5E1] rounded-2xl p-6 hover:border-amber-600 transition-all duration-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-extrabold tracking-wider text-zinc-500">{text.soldCount}</span>
            <div className="bg-amber-100 p-2 rounded-xl text-amber-800">
              <ShoppingBag className="w-5 h-5 stroke-[2.5]" />
            </div>
          </div>
          <div className="mt-5 flex items-baseline justify-between">
            <h3 className="text-3xl font-serif font-extrabold text-zinc-950">
              {totalPiecesSold}
            </h3>
            <span className="text-xs text-zinc-800 font-bold bg-zinc-100 px-2 py-1 rounded-lg">
              {language === 'sq' ? 'copë fustane' : 'pcs sold'}
            </span>
          </div>
          <p className="text-xs text-[#70706B] font-bold mt-2 uppercase tracking-tight">
            {language === 'sq' ? 'Vëllimi i plotë i shitjeve' : 'Total quantity across partners'}
          </p>
        </div>

        {/* Average Transaction Ticket Value */}
        <div className="bg-white border-2 border-[#E5E5E1] rounded-2xl p-6 hover:border-amber-600 transition-all duration-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-extrabold tracking-wider text-zinc-500">{text.averageSales}</span>
            <div className="bg-zinc-100 p-2 rounded-xl text-zinc-800">
              <ArrowUpRight className="w-5 h-5 stroke-[2.5]" />
            </div>
          </div>
          <div className="mt-5 flex items-baseline justify-between">
            <h3 className="text-3xl font-serif font-extrabold text-zinc-950">
              €{Math.round(averageOrderValue).toLocaleString()}
            </h3>
            <span className="text-xs text-zinc-500 font-bold">
              Mesatarja (AOV)
            </span>
          </div>
          <p className="text-xs text-[#70706B] font-bold mt-2 uppercase tracking-tight">
            {language === 'sq' ? 'Vlera mesatare për çdo faturë' : 'Average value per transaction'}
          </p>
        </div>

      </div>

      {/* Capital indicators banner */}
      <div className="bg-[#FAF9F6] border border-[#E5E5E1] rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-6 text-center divide-y md:divide-y-0 md:divide-x divide-[#E5E5E1]">
        <div>
          <span className="text-[8px] tracking-widest text-[#70706B] uppercase font-bold block mb-1">
            {text.capitalLanded}
          </span>
          <span className="font-mono text-sm font-bold text-amber-900">
            €{totalLandedCapital.toLocaleString()}
          </span>
        </div>
        <div className="pt-3 md:pt-0">
          <span className="text-[8px] tracking-widest text-[#70706B] uppercase font-bold block mb-1">
            {language === 'sq' ? 'NJËSITË NË RAFT (STOK AKTIV)' : 'UNITS ON RACKS (ACTIVE STOCK)'}
          </span>
          <span className="font-mono text-sm font-bold text-zinc-800">
            {totalActiveStock} {language === 'sq' ? 'copë' : 'items'}
          </span>
        </div>
        <div className="pt-3 md:pt-0">
          <span className="text-[8px] tracking-widest text-[#70706B] uppercase font-bold block mb-1">
            {language === 'sq' ? 'STILE TË ARKIVUARA' : 'ARCHIVED COLLECTIONS'}
          </span>
          <span className="font-mono text-sm font-bold text-[#C48B58] flex items-center justify-center">
            <Archive className="w-3.5 h-3.5 mr-1" />
            {archivedDressesCount} {language === 'sq' ? 'stili' : 'collections'}
          </span>
        </div>
      </div>

      {/* Main Core Charts Section (Middle Bento Rows) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Best Selling Styles Listing (Left, Span 7) */}
        <div className="bg-white border border-[#E5E5E1] rounded-xl p-5 lg:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#F0F0EE] pb-3 mb-4">
              <div className="flex items-center space-x-2">
                <BarChart3 className="w-4 h-4 text-[#C48B58]" />
                <h4 className="font-serif text-sm font-semibold text-[#1A1A1A]">{text.bestSellers}</h4>
              </div>
              <button 
                onClick={() => setCurrentView('sales')}
                className="text-[9px] text-[#C48B58] uppercase font-mono tracking-wider hover:underline"
              >
                {t.viewDetails} →
              </button>
            </div>

            {bestSellingStyles.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#70706B]">
                {language === 'sq' ? 'Nuk ka të dhëna për shitjet.' : 'No sales records currently logged.'}
              </div>
            ) : (
              <div className="space-y-3">
                {bestSellingStyles.map((style, index) => (
                  <div key={index} className="flex items-center justify-between p-2.5 bg-[#FAF9F6] border border-zinc-100 rounded-lg">
                    <div className="flex items-center space-x-3 min-w-0">
                      <div className="relative">
                        <img 
                          src={style.img} 
                          alt="Gown style" 
                          referrerPolicy="no-referrer"
                          className="w-10 h-12 object-cover rounded border border-[#E5E5E1] shrink-0" 
                        />
                        <span className="absolute -top-1.5 -left-1.5 w-4 h-4 bg-[#1A1A1A] text-white text-[8px] rounded-full flex items-center justify-center font-bold">
                          {index + 1}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="font-mono font-bold text-xs text-zinc-950 uppercase">{style.code}</p>
                        <p className="text-[9px] text-[#70706B] truncate font-medium">{style.brand}</p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-xs font-bold text-emerald-800 font-mono">
                        {style.qty} {language === 'sq' ? 'Copë të shitura' : 'pcs sold'}
                      </p>
                      <p className="text-[10px] text-[#A1A19E] font-mono mt-0.5">
                        €{style.salesVal.toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-[#F0F0EE] mt-4 flex justify-between items-center text-[10px] text-[#70706B] font-mono">
            <span>{language === 'sq' ? 'Renditur sipas vëllimit' : 'Ranked purely by unit volume'}</span>
            <span>AURELIA DESIGNER POS</span>
          </div>
        </div>

        {/* Sales by Channels Visual Segments (Right, Span 5) */}
        <div className="bg-white border border-[#E5E5E1] rounded-xl p-5 lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 border-b border-[#F0F0EE] pb-3 mb-4">
              <PieChart className="w-4 h-4 text-emerald-700" />
              <h4 className="font-serif text-sm font-semibold text-[#1A1A1A]">{text.channelSeg}</h4>
            </div>

            {channelsList.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#70706B]">
                {language === 'sq' ? 'Nuk ka kanale aktive.' : 'No channel metrics logged yet.'}
              </div>
            ) : (
              <div className="space-y-4">
                {channelsList.map((channel, i) => {
                  // Generate custom bar color
                  let colorClass = 'bg-[#C48B58]';
                  if (channel.name === 'Instagram') colorClass = 'bg-radial-gradient bg-fuchsia-700';
                  else if (channel.name === 'WhatsApp') colorClass = 'bg-green-600';
                  else if (channel.name === 'In-Store') colorClass = 'bg-[#1A1A1A]';

                  return (
                    <div key={i} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <div className="flex items-center space-x-1.5">
                          <span className={`w-2.5 h-2.5 rounded-full ${colorClass}`} />
                          <span className="font-semibold text-zinc-950 uppercase text-[10px]">{channel.name}</span>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-[#1A1A1A] mr-2">€{channel.val.toLocaleString()}</span>
                          <span className="text-[#70706B] text-[10px] bg-zinc-50 px-1 rounded font-sans">{channel.percent}%</span>
                        </div>
                      </div>
                      
                      {/* Percent Slider track */}
                      <div className="w-full bg-[#FAF9F6] h-2 rounded-full overflow-hidden border">
                        <div 
                          style={{ width: `${channel.percent}%` }}
                          className={`h-full rounded-full transition-all duration-500 ${colorClass}`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-[#F0F0EE] mt-4 flex items-center justify-between text-[10px] text-[#70706B] font-mono">
            <span>{language === 'sq' ? 'Analiza e kanaleve të marketingut' : 'Marketing channel performance'}</span>
            <span className="text-emerald-700">ONLINE ACTIVE</span>
          </div>
        </div>

      </div>

      {/* Bottom Row Bento Grid: Left Designer Brands list (Span 5), Right Inventory Alerts (Span 7) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Designer Performance lists (Left, Span 5) */}
        <div className="bg-white border border-[#E5E5E1] rounded-xl p-5 lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 border-b border-[#F0F0EE] pb-3 mb-4">
              <Star className="w-4 h-4 text-[#C48B58]" />
              <h4 className="font-serif text-sm font-semibold text-[#1A1A1A]">{text.designerPerformance}</h4>
            </div>

            {topBrands.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#70706B]">
                {language === 'sq' ? 'Ende nuk ka marka të shitura.' : 'No brand sales recorded yet.'}
              </div>
            ) : (
              <div className="space-y-3.5">
                {topBrands.map((brand, i) => (
                  <div key={i} className="flex justify-between items-center text-xs font-sans">
                    <div>
                      <h5 className="font-semibold text-zinc-950">{brand.brandName}</h5>
                      <div className="w-24 bg-zinc-100 h-1.5 rounded-full overflow-hidden mt-1">
                        <div 
                          style={{ width: `${brand.percent}%` }} 
                          className="bg-[#C48B58] h-full"
                        />
                      </div>
                    </div>

                    <div className="text-right font-mono shrink-0">
                      <p className="font-bold text-[#1A1A1A]">€{brand.revenue.toLocaleString()}</p>
                      <p className="text-[10px] text-[#70706B]">{brand.percent}% of total</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 mt-6 border-t border-[#F0F0EE]">
            <button 
              onClick={() => setCurrentView('inventory')}
              className="w-full py-2 bg-[#FAF9F6] border border-zinc-200 text-zinc-950 rounded-lg text-xs font-semibold hover:border-black uppercase tracking-wider font-mono transition-colors"
            >
              {text.viewInventory}
            </button>
          </div>
        </div>

        {/* Stock status highlights / Low stock & OOS (Right, Span 7) */}
        <div className="bg-white border border-[#E5E5E1] rounded-xl p-5 lg:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 border-b border-[#F0F0EE] pb-3 mb-4">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <h4 className="font-serif text-sm font-semibold text-[#1A1A1A]">{text.alerts}</h4>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Sold out warnings */}
              <div>
                <span className="block text-[10px] uppercase tracking-wider font-bold text-red-700 mb-2 font-mono">
                  ⚠️ {text.outOfStock} ({outOfStockDresses.length})
                </span>

                {outOfStockDresses.length === 0 ? (
                  <div className="p-4 bg-green-50/50 border border-green-100 rounded-lg text-[11px] text-green-800">
                    👑 {language === 'sq' ? 'Të gjitha fustanet në stok!' : 'All designs fully stocked!'}
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                    {outOfStockDresses.map(d => (
                      <div key={d.id} className="p-2 border border-[#E5E5E1] bg-red-50/25 rounded-md flex justify-between items-center text-xs font-mono">
                        <span className="font-bold text-red-900 uppercase">{d.code}</span>
                        <span className="text-[10px] text-zinc-500 uppercase">{d.brand}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Low stock warnings */}
              <div>
                <span className="block text-[10px] uppercase tracking-wider font-bold text-amber-700 mb-2 font-mono">
                  🍊 {text.lowStock} ({lowStockDresses.length})
                </span>

                {lowStockDresses.length === 0 ? (
                  <div className="p-4 bg-green-50/50 border border-green-100 rounded-lg text-[11px] text-green-800">
                    🌿 {language === 'sq' ? 'Nuk ka mungesa të afërta.' : 'No imminent stock deficits.'}
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                    {lowStockDresses.map(d => (
                      <div key={d.id} className="p-2 border border-[#E5E5E1] bg-amber-50/25 rounded-md flex justify-between items-center text-xs font-mono">
                        <span className="font-bold text-amber-900 uppercase">{d.code}</span>
                        <span className="text-[10px] text-amber-800 font-bold">{d.totalStock} left</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          </div>

          <div className="pt-4 mt-6 border-t border-[#F0F0EE]">
            <button 
              onClick={() => setCurrentView('inventory')}
              className="w-full py-2 bg-[#FAF9F6] border border-zinc-200 text-zinc-950 rounded-lg text-xs font-semibold hover:border-black uppercase tracking-wider font-mono transition-colors"
            >
              {language === 'sq' ? 'Menaxho Stokun Këtu' : 'Reorder / Replenish Stock'}
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
