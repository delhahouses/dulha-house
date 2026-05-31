import React from 'react';
import { Product, CustomOrder, Customer, ReferralTransaction } from '../types';
import { 
  TrendingUp, Clipboard, ShoppingBag, DollarSign, ArrowUpRight, 
  Settings, Plus, Edit, RefreshCw 
} from 'lucide-react';

interface AdminDashboardProps {
  products: Product[];
  orders: CustomOrder[];
  customers: Customer[];
  referralTransactions: ReferralTransaction[];
  setActiveTab: (tab: any) => void;
  setSelectedPageSection: (sec: any) => void;
  resetDatabase: () => void;
  handleAddSimulatedOrder: () => void;
  isDarkMode: boolean;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  products,
  orders,
  customers,
  referralTransactions,
  setActiveTab,
  setSelectedPageSection,
  resetDatabase,
  handleAddSimulatedOrder,
  isDarkMode
}) => {
  // Calculations
  const pendingOrders = orders.filter(o => o.status === 'Pending').length;
  const activeWorkshop = orders.filter(o => ['Consulting', 'Pattern Drafted', 'Handcrafted'].includes(o.status)).length;
  const totalRevenuePotential = orders.reduce((acc, o) => acc + (o.totalPrice || 0), 0);
  const totalCommissionsPaid = referralTransactions.reduce((acc, t) => acc + t.commissionPkr, 0);

  // Categories count for custom chart mapping
  const categoryCounts: Record<string, number> = {};
  products.forEach(p => {
    categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1;
  });

  const categoriesData = Object.entries(categoryCounts).map(([name, count]) => ({ name, count }));

  return (
    <div className="space-y-6">
      {/* Alert Banner */}
      <div className={`p-4 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
        isDarkMode 
          ? 'bg-amber-950/20 border-amber-500/20 text-amber-200' 
          : 'bg-amber-50 border-amber-200 text-amber-900'
      }`}>
        <div className="flex items-start gap-3 text-xs leading-relaxed">
          <span className="text-xl">👑</span>
          <div>
            <strong className="font-serif block text-sm">Naqi Arcade Sizing Engine: Active</strong>
            WhatsApp patterns and body measurement overrides made in this control deck synchronize instantly.
          </div>
        </div>
        <button
          onClick={handleAddSimulatedOrder}
          className="self-start md:self-auto bg-[#C5A059] hover:bg-[#b08d4b] text-white text-[10px] font-mono uppercase tracking-widest font-bold py-2 px-4 rounded-lg cursor-pointer shadow transition-all duration-300 transform active:scale-95 shrink-0"
        >
          + Inject Simulated Demo Order
        </button>
      </div>

      {/* Grid Metrics Rows */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Revenue Potential */}
        <div className={`p-6 rounded-2xl border transition-all duration-300 relative overflow-hidden group hover:-translate-y-1 hover:shadow-lg ${
          isDarkMode ? 'bg-zinc-900/60 border-zinc-805/85 text-zinc-100' : 'bg-white border-neutral-150 text-neutral-800'
        }`}>
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest font-bold block">
                Revenue Pipeline
              </span>
              <h3 className="font-serif text-2xl font-bold text-[#C5A059]">
                ₨ {totalRevenuePotential.toLocaleString()}
              </h3>
              <p className="text-[11px] text-neutral-400 font-sans">Potential PKR volume checkouts</p>
            </div>
            <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-zinc-800' : 'bg-neutral-50'} text-[#C5A059]`}>
              <DollarSign size={18} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-[11px] text-emerald-500">
            <span className="font-bold font-mono">↑ 14.8%</span>
            <span className="text-neutral-400">vs last month</span>
          </div>
        </div>

        {/* Card 2: Workshop Queue */}
        <div className={`p-6 rounded-2xl border transition-all duration-300 relative overflow-hidden group hover:-translate-y-1 hover:shadow-lg ${
          isDarkMode ? 'bg-zinc-900/60 border-zinc-805/85 text-zinc-100' : 'bg-white border-neutral-150 text-neutral-800'
        }`}>
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest font-bold block">
                Workshop Workload
              </span>
              <h3 className="text-2xl font-bold font-serif text-amber-500">
                {activeWorkshop} <span className="text-xs text-neutral-400 font-sans font-normal">Active Grooms</span>
              </h3>
              <p className="text-[11px] text-neutral-400 font-sans">
                {pendingOrders} awaiting calibration calls
              </p>
            </div>
            <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-zinc-800' : 'bg-neutral-50'} text-amber-500`}>
              <Clipboard size={18} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-[11px] text-amber-500 font-mono">
            <span>● 5 Status Stages</span>
            <span className="text-neutral-400 font-sans">tracked in CRM</span>
          </div>
        </div>

        {/* Card 3: Apparels Registry */}
        <div className={`p-6 rounded-2xl border transition-all duration-300 relative overflow-hidden group hover:-translate-y-1 hover:shadow-lg ${
          isDarkMode ? 'bg-zinc-900/60 border-zinc-805/85 text-zinc-100' : 'bg-white border-neutral-150 text-neutral-800'
        }`}>
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest font-bold block">
                Cataloged Garments
              </span>
              <h3 className="text-2xl font-bold font-serif">
                {products.length} <span className="text-xs text-neutral-400 font-sans font-normal">Active Models</span>
              </h3>
              <p className="text-[11px] text-neutral-400 font-sans">
                {products.filter(p => p.best_selling).length} tagged Best Sellers
              </p>
            </div>
            <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-zinc-800' : 'bg-neutral-50'} text-blue-500`}>
              <ShoppingBag size={18} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-[11px] text-blue-500">
            <span className="font-bold font-mono">+{products.filter(p => p.is_new).length} Arrivals</span>
            <span className="text-neutral-400">added this season</span>
          </div>
        </div>

        {/* Card 4: Loyalty & Commissions */}
        <div className={`p-6 rounded-2xl border transition-all duration-300 relative overflow-hidden group hover:-translate-y-1 hover:shadow-lg ${
          isDarkMode ? 'bg-zinc-900/60 border-zinc-805/85 text-zinc-100' : 'bg-white border-neutral-150 text-neutral-800'
        }`}>
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest font-bold block">
                Referrals & Payouts
              </span>
              <h3 className="font-serif text-2xl font-bold text-emerald-500">
                ₨ {totalCommissionsPaid.toLocaleString()}
              </h3>
              <p className="text-[11px] text-neutral-400 font-sans">Total referral payouts issued</p>
            </div>
            <div className={`p-3 rounded-xl ${isDarkMode ? 'bg-zinc-800' : 'bg-neutral-50'} text-emerald-500`}>
              <TrendingUp size={18} />
            </div>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-[11px] text-emerald-500">
            <span className="font-semibold font-mono">{customers.length} Accounts</span>
            <span className="text-neutral-400">active in registry</span>
          </div>
        </div>
      </div>

      {/* SVG Interactive Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Business Inbound Volume */}
        <div className={`lg:col-span-2 p-6 rounded-2xl border ${
          isDarkMode ? 'bg-zinc-900/60 border-zinc-800 text-zinc-100' : 'bg-white border-neutral-150 text-neutral-800'
        }`}>
          <div className="flex justify-between items-center pb-4 border-b border-neutral-100/10 mb-4">
            <div>
              <h4 className="font-serif text-base font-bold">Wedding Sizing Influx activity</h4>
              <p className="text-[11px] text-neutral-400">Timeline simulation tracking patterns over time</p>
            </div>
            <span className="text-[10px] font-mono py-1 px-3 bg-[#C5A059]/10 rounded-full font-bold text-[#C5A059]">
              REAL-TIME SIMULATION
            </span>
          </div>
          
          <div className="h-64 w-full relative flex items-end">
            {/* Custom SVG Line Area Graph */}
            <svg className="w-full h-full text-transparent" viewBox="0 0 600 240" preserveAspectRatio="none">
              <defs>
                <linearGradient id="goldAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#C5A059" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#C5A059" stopOpacity="0.00" />
                </linearGradient>
              </defs>
              {/* Grid Lines */}
              <line x1="0" y1="60" x2="600" y2="60" stroke={isDarkMode ? '#27272a' : '#f4f4f5'} strokeWidth="1" />
              <line x1="0" y1="120" x2="600" y2="120" stroke={isDarkMode ? '#27272a' : '#f4f4f5'} strokeWidth="1" />
              <line x1="0" y1="180" x2="600" y2="180" stroke={isDarkMode ? '#27272a' : '#f4f4f5'} strokeWidth="1" />

              {/* Area */}
              <path 
                d="M 20 220 C 80 180, 120 190, 180 120 C 240 70, 320 150, 380 90 C 440 40, 520 80, 580 40 L 580 220 Z" 
                fill="url(#goldAreaGrad)" 
              />
              {/* Path line */}
              <path 
                d="M 20 220 C 80 180, 120 190, 180 120 C 240 70, 320 150, 380 90 C 440 40, 520 80, 580 40" 
                fill="none" 
                stroke="#C5A059" 
                strokeWidth="3.5" 
                strokeLinecap="round" 
              />
              
              {/* Interactive Dots */}
              <circle cx="180" cy="120" r="5" fill="#C5A059" stroke={isDarkMode ? '#18181b' : '#ffffff'} strokeWidth="2" />
              <circle cx="380" cy="90" r="5" fill="#C5A059" stroke={isDarkMode ? '#18181b' : '#ffffff'} strokeWidth="2" />
              <circle cx="580" cy="40" r="6" fill="#C5A059" stroke={isDarkMode ? '#18181b' : '#ffffff'} strokeWidth="2" />
            </svg>

            {/* Labels overlay */}
            <div className="absolute left-2 bottom-2 text-[9px] font-mono text-neutral-400">May 1</div>
            <div className="absolute right-2 bottom-2 text-[9px] font-mono text-[#C5A059] font-bold">Today (2026)</div>
          </div>
        </div>

        {/* Chart 2: Categories Share */}
        <div className={`p-6 rounded-2xl border ${
          isDarkMode ? 'bg-zinc-900/60 border-zinc-800 text-zinc-100' : 'bg-white border-neutral-150 text-neutral-800'
        }`}>
          <div>
            <h4 className="font-serif text-base font-bold">Garments Distribution</h4>
            <p className="text-[11px] text-neutral-400 pb-3 border-b border-neutral-100/10 mb-4">Quantity share cataloged per design role</p>
          </div>

          {categoriesData.length === 0 ? (
            <div className="h-48 flex items-center justify-center font-mono text-xs text-neutral-500">
              No product coordinates available
            </div>
          ) : (
            <div className="space-y-4">
              {categoriesData.slice(0, 5).map((cat, idx) => {
                const percentage = Math.round((cat.count / products.length) * 100);
                const colors = ['bg-[#C5A059]', 'bg-amber-500', 'bg-blue-500', 'bg-emerald-500', 'bg-purple-500'];
                const accentBg = colors[idx % colors.length];

                return (
                  <div key={idx} className="space-y-1.5 text-xs">
                    <div className="flex justify-between font-mono">
                      <span className="font-semibold">{cat.name}</span>
                      <span className="text-neutral-400">{cat.count} items ({percentage}%)</span>
                    </div>
                    <div className={`h-2.5 w-full rounded-full ${isDarkMode ? 'bg-zinc-800' : 'bg-neutral-100'}`}>
                      <div 
                        className={`h-full rounded-full transition-all duration-1000 ${accentBg}`} 
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Quick Atelier Shortcuts Matrix */}
      <div className={`p-6 rounded-2xl border ${
        isDarkMode ? 'bg-zinc-900/40 border-zinc-200/5 text-zinc-100' : 'bg-stone-50/50 border-neutral-150 text-neutral-800'
      }`}>
        <h4 className="font-serif text-base font-bold pb-2 border-b border-neutral-100/15 mb-4">Enterprise Workshop Workflows</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <div 
            onClick={() => {
              setSelectedIndex();
              setActiveTab('products');
            }}
            className={`p-4 rounded-xl border border-dashed transition-all cursor-pointer flex flex-col justify-between h-28 group hover:border-[#C5A059]/40 ${
              isDarkMode ? 'bg-zinc-900/80 border-zinc-800 hover:bg-zinc-800/40' : 'bg-white border-neutral-200 hover:bg-neutral-50'
            }`}
          >
            <div>
              <span className="text-[10px] font-mono text-neutral-400 block uppercase font-bold">Catalog Control</span>
              <span className="font-serif font-bold text-sm text-neutral-800 block group-hover:text-[#C5A059] transition-colors">Catalog New Dress</span>
            </div>
            <span className="text-[10px] text-[#C5A059] uppercase font-mono tracking-wider font-bold">Launch editor ↗</span>
          </div>

          <div 
            onClick={() => {
              setSelectedPageSection('hero');
              setActiveTab('pages');
            }}
            className={`p-4 rounded-xl border border-dashed transition-all cursor-pointer flex flex-col justify-between h-28 group hover:border-[#C5A059]/40 ${
              isDarkMode ? 'bg-zinc-900/80 border-zinc-800 hover:bg-zinc-800/40' : 'bg-white border-neutral-200 hover:bg-neutral-50'
            }`}
          >
            <div>
              <span className="text-[10px] font-mono text-neutral-400 block uppercase font-bold">Visual Storefront</span>
              <span className="font-serif font-bold text-sm text-neutral-800 block group-hover:text-[#C5A059] transition-colors">Design Slider Slide</span>
            </div>
            <span className="text-[10px] text-[#C5A059] uppercase font-mono tracking-wider font-bold">Launch CMS ↗</span>
          </div>

          <div 
            onClick={resetDatabase}
            className="p-4 rounded-xl border border-dashed border-red-500/20 bg-red-950/5 hover:bg-red-950/15 transition-all cursor-pointer flex flex-col justify-between h-28 group"
          >
            <div>
              <span className="text-[10px] font-mono text-red-400 block uppercase font-bold">Disaster Recovery</span>
              <span className="font-serif font-bold text-sm block text-neutral-400 group-hover:text-red-400 transition-colors">Rollback Operations</span>
            </div>
            <span className="text-[10px] text-red-400 uppercase font-mono tracking-wider font-bold flex items-center gap-1.5">
              Refactor factory defaults ↺
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

function setSelectedIndex() {
  // Helpers boundary placeholder 
}
