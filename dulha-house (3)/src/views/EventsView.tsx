import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Gift, Calendar, Bookmark, ArrowRight, Check, Copy, AlertCircle, ShoppingBag, Sparkles } from 'lucide-react';

export const EventsView: React.FC = () => {
  const { events, products, navigateTo } = useStore();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Active event is the featured one
  const activeEvent = events.find(e => e.isActive) || events[0];
  const inactiveEvents = events.filter(e => e.id !== activeEvent?.id);

  // Get recommended best-selling or new products to display
  const recommendedProducts = products.filter(p => p.best_selling || p.is_new).slice(0, 3);

  const handleCopyCoupon = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (!activeEvent) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-8 font-serif">
        <div className="text-center space-y-3">
          <AlertCircle className="mx-auto text-neutral-400 w-12 h-12" />
          <h2 className="text-2xl font-bold uppercase tracking-wider text-neutral-800">No Events Cataloged</h2>
          <p className="text-sm text-neutral-500">Please activate your Pakistani festival calendar events in the Admin Panel.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-neutral-50 min-h-screen py-10 px-4 sm:px-6 lg:px-8 font-sans animate-fade-in" id="pakistani-events-portal">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* HEADER BRAND BANNER */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-[#C5A059]/15 text-[#C5A059] px-3.5 py-1 rounded-full text-[10px] font-mono tracking-widest uppercase font-bold">
            <Sparkles size={11} /> Traditional Celebrations Catalog
          </div>
          <h1 className="font-serif text-3xl md:text-4xl font-extrabold text-[#222222] tracking-tight uppercase leading-tight">
            Pakistani Festivals & Royal Offers
          </h1>
          <p className="text-xs md:text-sm text-neutral-500 leading-relaxed font-serif tracking-wide">
            Dulha House celebrates historical, religious, and national festivals of Pakistan with custom-stitched attire and exclusive seasonal savings. Explore our cultural timeline and festive codes below.
          </p>
          <div className="w-16 h-1 bg-[#C5A059] mx-auto mt-2" />
        </div>

        {/* HERO BANNER: ACTIVE FESTIVAL SPOTLIGHT */}
        <div className="bg-white border border-neutral-200 rounded-2xl overflow-hidden shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-0">
          
          <div className="lg:col-span-7 h-64 lg:h-auto relative min-h-[300px]">
            <img 
              src={activeEvent.bannerImage}
              alt={activeEvent.title}
              className="absolute inset-0 w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            {/* Elegant overlay gradient */}
            <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-neutral-950/80 via-neutral-950/40 to-transparent flex flex-col justify-end p-6 lg:p-10 text-white">
              <span 
                className="text-[10px] md:text-xs font-mono font-bold tracking-widest uppercase py-1 px-3 rounded self-start mb-2"
                style={{ backgroundColor: activeEvent.highlightColor }}
              >
                🔴 Live Festive Sale Action
              </span>
              <h2 className="font-serif text-2xl md:text-3.5xl font-extrabold tracking-tight uppercase leading-none">
                {activeEvent.title}
              </h2>
              <p className="text-[11px] md:text-xs font-mono text-neutral-300 mt-2 tracking-wider flex items-center gap-1.5 font-semibold">
                <Calendar size={13} style={{ color: activeEvent.highlightColor }} /> Event Occurrence: Run-time {activeEvent.pakistaniDate}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 p-6 md:p-10 flex flex-col justify-between space-y-8 text-neutral-800">
            <div className="space-y-4 text-left">
              <span 
                className="text-[10px] font-mono tracking-widest uppercase font-bold"
                style={{ color: activeEvent.highlightColor }}
              >
                ★ Featured National Celebration
              </span>
              <h3 className="font-serif text-xl md:text-2xl font-bold uppercase tracking-tight text-neutral-900 leading-snug">
                Premium {activeEvent.discountPercentage}% Discount Active
              </h3>
              <p className="text-xs text-neutral-500 font-serif tracking-wide leading-relaxed">
                {activeEvent.description}
              </p>
            </div>

            {/* COUPON REVEAL BOX */}
            <div className="bg-neutral-50 border border-neutral-150 p-4 rounded-xl flex items-center justify-between gap-4">
              <div className="space-y-1 text-left">
                <span className="text-[9px] font-mono uppercase tracking-wider text-neutral-450 font-bold block">
                  Copy checkout coupon
                </span>
                <span className="font-mono text-base md:text-lg font-bold text-neutral-850 tracking-wider">
                  {activeEvent.discountCode}
                </span>
              </div>
              <button
                onClick={() => handleCopyCoupon(activeEvent.discountCode, activeEvent.id)}
                className="bg-neutral-900 hover:bg-black text-white px-4 py-2.5 rounded-lg text-xs font-mono font-bold uppercase flex items-center gap-2 tracking-wider transition-all duration-300 shrink-0 cursor-pointer shadow-sm"
              >
                {copiedId === activeEvent.id ? (
                  <>
                    <Check size={14} className="text-green-400" /> Copied!
                  </>
                ) : (
                  <>
                    <Copy size={14} className="text-[#C5A059]" /> Copy Code
                  </>
                )}
              </button>
            </div>

            {/* NOTE REGARDING BESPOKE ACCURACY */}
            <div className="flex gap-2 p-3 bg-[#C5A059]/5 border border-[#C5A059]/10 rounded-lg text-[11px] text-neutral-600 font-serif leading-normal italic text-left">
              <span className="text-xs text-[#C5A059] shrink-0 font-sans font-bold">💡</span>
              <span>
                "Please show this code to Mr. Faizan or Dawood Bhai during your live video size chart matching sessions on WhatsApp to claim your savings straight away!"
              </span>
            </div>

          </div>

        </div>

        {/* SECTION 2: BRING LIFE IN ROTATION LIST - THE ANNUAL PAKISTANI TIMELINE */}
        <div className="space-y-6">
          <div className="border-b border-neutral-200 pb-3 text-left">
            <h3 className="font-serif text-lg md:text-xl font-bold uppercase tracking-wider text-neutral-800 flex items-center gap-2">
              <Calendar className="text-[#C5A059]" size={18} /> Official Pakistani Holiday & Cultural Calendar
            </h3>
            <p className="text-xs text-neutral-400 mt-1">
              Browse annual events in Pakistan for traditional bespoke outerwear discounts throughout the year.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {inactiveEvents.map((ev) => (
              <div 
                key={ev.id} 
                className="bg-white border border-neutral-200/80 rounded-xl overflow-hidden p-5 flex flex-col justify-between space-y-4 hover:shadow-md hover:border-neutral-300 transition-all text-left"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-[9px] font-mono tracking-widest text-neutral-400 uppercase font-semibold">
                      📅 {ev.pakistaniDate}
                    </span>
                    <span className="bg-neutral-100 text-neutral-500 text-[9px] font-mono tracking-wider font-bold px-1.5 py-0.5 rounded uppercase">
                      Upcoming
                    </span>
                  </div>

                  <h4 className="font-serif font-bold text-sm text-neutral-800 uppercase tracking-tight line-clamp-1">
                    {ev.title}
                  </h4>
                  <p className="text-[11px] text-neutral-500 font-serif leading-normal tracking-wide line-clamp-3">
                    {ev.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-neutral-100 flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <span className="text-[8px] uppercase font-mono text-neutral-400 block font-semibold">Coupon Special</span>
                    <span className="text-xs font-mono font-bold text-neutral-700">{ev.discountCode} ({ev.discountPercentage}% OFF)</span>
                  </div>

                  <button
                    onClick={() => handleCopyCoupon(ev.discountCode, ev.id)}
                    className="p-2 border border-neutral-250 text-neutral-700 hover:border-neutral-800 hover:text-neutral-900 rounded-lg text-xs font-mono font-bold flex items-center gap-1 cursor-pointer transition-all"
                    title="Copy coupon reference"
                  >
                    {copiedId === ev.id ? (
                      <Check size={13} className="text-green-600" />
                    ) : (
                      <Copy size={13} />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RECOMMENDED PRODUCTS SECTION IN CONJUNCTION WITH EVENTS */}
        <div className="bg-[#222222] text-white rounded-2xl p-6 md:p-8 lg:p-10 text-left space-y-8 border border-[#C5A059]/30">
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 border-b border-[#C5A059]/20 pb-4">
            <div>
              <span className="text-[9px] font-mono tracking-widest text-[#C5A059] uppercase font-bold block mb-1">
                Perfect Wedding Ensembles for {activeEvent.title}
              </span>
              <h3 className="font-serif text-xl md:text-2xl font-bold uppercase tracking-tight text-[#f4efe6]">
                Celebrate with Handcrafted Lahore Royalty
              </h3>
            </div>
            <button
              onClick={() => navigateTo('/new-in')}
              className="bg-[#C5A059] hover:bg-[#b08d4b] text-[#f4efe6] px-5 py-2 rounded text-xs font-mono font-bold uppercase tracking-widest transition-all self-start md:self-auto cursor-pointer"
            >
              Shop Entire Atelier Collection
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendedProducts.map((p) => {
              // Calculate discount based on event
              const originalPrice = p.base_price_pkr;
              const savedSum = Math.round(originalPrice * (activeEvent.discountPercentage / 100));
              const eventDiscountPrice = originalPrice - savedSum;

              return (
                <div 
                  key={p.id}
                  onClick={() => navigateTo(`/product/${p.slug || p.id}`)}
                  className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden group cursor-pointer hover:border-[#C5A059]/40 transition-all flex flex-col justify-between"
                >
                  <div className="aspect-[4/5] relative overflow-hidden">
                    <img 
                      src={p.images[0]} 
                      alt={p.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-2 left-2 bg-[#C5A059] text-white font-mono font-bold text-[8px] tracking-widest uppercase px-2 py-0.5">
                      {p.category}
                    </div>
                  </div>

                  <div className="p-4 space-y-2">
                    <h4 className="font-serif font-bold text-sm text-[#f4efe6] group-hover:text-[#C5A059] transition-colors leading-snug">
                      {p.title}
                    </h4>

                    {/* Sizing description */}
                    <div className="text-[10px] text-neutral-450 font-sans">
                      Material: <span className="text-neutral-300">{p.fabric}</span> • Color: <span className="text-neutral-300">{p.color}</span>
                    </div>

                    {/* Active dynamic event price calculations */}
                    <div className="pt-2 border-t border-neutral-800/80 mt-2 flex justify-between items-baseline">
                      <div className="space-y-0.5">
                        <span className="text-[8px] uppercase tracking-wider text-neutral-500 block">Original Price</span>
                        <span className="text-xs line-through text-neutral-500 font-mono">
                          {originalPrice.toLocaleString()} PKR
                        </span>
                      </div>
                      <div className="text-right space-y-0.5">
                        <span className="text-[8px] uppercase tracking-wider block text-[#C5A059] font-semibold">{activeEvent.discountPercentage}% Celebration Price</span>
                        <span className="text-sm font-mono font-bold text-white">
                          {eventDiscountPrice.toLocaleString()} PKR
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
};
