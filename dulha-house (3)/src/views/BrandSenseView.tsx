import React from 'react';
import { useStore } from '../context/StoreContext';
import { Sparkles, Calendar, ShieldCheck, Heart, User, Star } from 'lucide-react';

export const BrandSenseView: React.FC = () => {
  const { layout, navigateTo } = useStore();
  const brandSense = layout.brandSensePage;

  if (!brandSense) {
    return (
      <div className="py-24 text-center text-neutral-500 font-serif italic text-sm">
        Brand Sense layout parameters not found. Reset database or configure in admin panel.
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen font-sans select-none animate-fade-in" id="dh-brand-sense-view">
      {/* 1. Immersive Editorial Banner */}
      <section className="bg-neutral-900 text-white py-20 sm:py-28 text-center px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#C5A059_1px,transparent_1px)] [background-size:24px_24px] opacity-15" />
        <div className="max-w-4xl mx-auto relative z-10 space-y-4">
          <span className="text-[10px] sm:text-xs uppercase font-mono tracking-[0.3em] text-[#C5A059] font-bold block">
            {brandSense.tag}
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-white leading-tight">
            {brandSense.title}
          </h1>
          <div className="w-16 h-0.5 bg-[#C5A059] mx-auto my-6" />
          <p className="font-serif text-sm sm:text-base text-neutral-300 max-w-2xl mx-auto leading-relaxed font-light">
            {brandSense.description}
          </p>
        </div>
      </section>

      {/* 2. Brand Timeline/Launch Highlight */}
      <section className="py-16 sm:py-24 px-4 max-w-7xl mx-auto border-b border-neutral-100">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 sm:gap-16 items-center">
          
          {/* Left: Vintage Text and Focus */}
          <div className="space-y-6 text-left">
            <div className="inline-flex items-center gap-2 bg-[#fdfbf7] border border-[#C5A059]/20 px-3 py-1 text-[10px] font-mono uppercase text-[#C5A059] font-bold tracking-wide">
              <Calendar size={13} /> Founded in {brandSense.foundedYear}
            </div>
            <h2 className="font-serif text-2xl sm:text-4xl text-neutral-900 leading-tight">
              {brandSense.philosophyTitle}
            </h2>
            <div className="h-[2px] w-12 bg-[#C5A059]" />
            <p className="text-neutral-600 text-xs sm:text-sm leading-relaxed font-light whitespace-pre-wrap">
              {brandSense.philosophyContent}
            </p>
          </div>

          {/* Right: Modern Aesthetic Callout */}
          <div className="bg-[#fcfaf5] p-8 sm:p-12 border border-neutral-100 space-y-6 text-left relative">
            <div className="absolute top-0 right-0 w-16 h-16 pointer-events-none opacity-5">
              <Sparkles className="text-neutral-800 w-full h-full" />
            </div>
            <span className="text-[9px] uppercase font-mono tracking-widest text-neutral-400 block">
              Atelier Philosophy
            </span>
            <blockquote className="font-serif text-sm sm:text-lg text-neutral-800 italic leading-relaxed">
              "We believe a groom's output is not merely a combination of lengths. It is a royal posture made physical. When our weavers thread raw Banarasi silks, they are weaving the scent and security of ancient South Asian courts."
            </blockquote>
            <div className="flex items-center gap-3">
              <span className="w-8 h-[1px] bg-[#C5A059]" />
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#C5A059] font-bold">
                ESTABLISHED 1992
              </span>
            </div>
          </div>

        </div>
      </section>

      {/* 3. Team / Staff Members Profile Grid */}
      <section className="py-16 sm:py-24 px-4 max-w-7xl mx-auto bg-white">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <span className="text-[10px] uppercase font-mono tracking-[0.25em] text-[#C5A059] font-bold block">
            The Marketing Manager's Showcase
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-medium tracking-wide text-neutral-900">
            {brandSense.staffTitle}
          </h2>
          <div className="w-12 h-0.5 bg-[#C5A059] mx-auto opacity-70" />
          <p className="text-xs sm:text-sm text-neutral-500 font-light">
            Meet the actual team managing fittings, online video calibrations, fabric selecting, and shipping coordinations inside our Naqi Arcade workshop.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 xl:gap-12">
          {brandSense.staffMembers && brandSense.staffMembers.map((staff) => (
            <div 
              key={staff.id} 
              className="bg-[#fcfaf5]/40 border border-neutral-100 rounded-sm hover:border-neutral-200 hover:shadow-lg transition-all text-left flex flex-col justify-between overflow-hidden"
              id={`staff-card-${staff.id}`}
            >
              {/* Image Framing with standard JSX referrer policies */}
              <div className="h-72 w-full overflow-hidden relative group">
                <img
                  src={staff.image || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400'}
                  alt={staff.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 bg-neutral-100"
                />
                <div className="absolute top-4 right-4 bg-white/95 px-2.5 py-1 text-[8px] font-mono uppercase tracking-widest text-[#C5A059] font-bold border border-neutral-150">
                  {staff.role}
                </div>
              </div>

              {/* Staff Details */}
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <h3 className="font-serif font-bold text-base text-neutral-800">
                    {staff.name}
                  </h3>
                  <span className="text-[10px] font-mono text-neutral-400 block uppercase tracking-wide">
                    Atelier Member since 1990s
                  </span>
                </div>

                <div className="bg-white p-4 border border-neutral-100 rounded-xs relative">
                  <span className="text-xs text-neutral-500 italic block font-serif leading-relaxed">
                    "{staff.quote}"
                  </span>
                </div>

                <div className="flex items-center gap-2 pt-2 text-[#C5A059]">
                  <Star size={12} fill="currentColor" />
                  <Star size={12} fill="currentColor" />
                  <Star size={12} fill="currentColor" />
                  <Star size={12} fill="currentColor" />
                  <Star size={12} fill="currentColor" />
                  <span className="text-[9px] font-mono text-neutral-500 uppercase tracking-widest font-bold ml-1">
                    Verified Craftsman
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Quality Standard Banner */}
      <section className="bg-neutral-50 py-16 border-t border-b border-neutral-100">
        <div className="max-w-5xl mx-auto px-4 text-center space-y-6">
          <ShieldCheck className="text-[#C5A059] w-10 h-10 mx-auto" />
          <h2 className="font-serif text-2xl text-neutral-900">Sizing Calibration Guarantee</h2>
          <p className="text-xs sm:text-sm text-neutral-600 max-w-2xl mx-auto leading-relaxed font-light">
            Every master suit undergoes standard QA. If there are any posture anomalies when your package arrives at your international destination, we manage complimentary Zoom video alignments and guide fast adjustments securely.
          </p>
          <button
            onClick={() => navigateTo('/contact')}
            className="px-6 py-3 bg-[#222222] hover:bg-[#333333] text-white text-[10px] uppercase font-mono tracking-widest font-bold transition-all rounded-sm cursor-pointer"
          >
            Connect With Marketing Team
          </button>
        </div>
      </section>
    </div>
  );
};
