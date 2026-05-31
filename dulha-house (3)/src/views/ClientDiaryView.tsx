import React from 'react';
import { useStore } from '../context/StoreContext';
import { MessageSquare, Heart, Star, CheckCircle } from 'lucide-react';

export const ClientDiaryView: React.FC = () => {
  const { navigateTo, reviews, layout } = useStore();

  // Load audit logs to determine whether the alias has been edited or deleted
  const auditLogs = React.useMemo(() => {
    try {
      const saved = localStorage.getItem('dh_diary_audit_logs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  }, []);

  // Supplementary visual client stories to show high-density social proof
  const supplementaryStories = [
    {
      id: 'story_1',
      author: 'Ayesha & Haris',
      location: 'London, United Kingdom',
      outfit: "'Humayun' Sherwani",
      img: 'https://images.unsplash.com/photo-1621184455862-c163dfb30e0f?auto=format&fit=crop&q=80&w=600',
      text: "Dulha House made our wedding styling an absolute fairytale! Haris ordered his Humayun Sherwani with a custom raw silk turban. Dawood Bhai suggested the correct gold thread depth to sync beautifully with my ivory bridal lehenga. Excellent packaging and DHL shipping done on time.",
      timeline: 'Completed in 24 Days',
    },
    {
      id: 'story_2',
      author: 'Rehan Sheikh',
      location: 'Sialkot, Pakistan',
      outfit: "'Sultan' Velvet Prince Coat",
      img: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=600',
      text: "I walked directly into the Lahore Naqi Arcade store. Mr. Faizan worked with me for an hour to pick the deep emerald green micro-velvet fabric. The Banarasi silk inner lining feels rich and premium. The fitting contours on the neck band are masterpiece craftsmanship.",
      timeline: 'Completed in 18 Days (Express)',
    },
    {
      id: 'story_3',
      author: 'Faisal Munir',
      location: 'New York, USA',
      outfit: "'Muhammad Shah' Sherwani",
      img: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&q=80&w=600',
      text: "Living in New York, I was worried about the sleeve heights. But doing virtual tailoring calls with Mr. Faizan on WhatsApp video solved everything. They shipping was fully-sealed and arrived in a heavy wooden groom hanger box. The tilla embroidery was absolutely stellar.",
      timeline: 'Completed in 27 Days',
    },
    {
      id: 'story_4',
      author: 'Zayd Malik',
      location: 'Calgary, Canada',
      outfit: "'Dara' Jacquard Prince Coat",
      img: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=600',
      text: "Perfect reception outfit. The stone grey jacquard pattern looks neat and photographs like a dream. Thank you Shah G and team for processing my express request in under 2.5 weeks!",
      timeline: 'Completed in 16 Days',
    },
  ];

  return (
    <div className="bg-white min-h-screen text-neutral-800 font-sans" id="dh-client-diary">
      
      {/* Page Header */}
      <div className="bg-neutral-50 border-b border-neutral-100 py-16 text-center px-4">
        <div className="max-w-7xl mx-auto">
          <span className="text-[10px] uppercase font-mono tracking-[0.3em] text-[#C5A059] font-bold">
            Real Weddings, Eternal Legacies
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-wide text-neutral-800 mt-2">
            The Client Diary & Groom Lookbook
          </h1>
          <div className="w-12 h-0.5 bg-[#C5A059] mx-auto mt-4 mb-6" />
          <p className="text-xs sm:text-sm text-neutral-500 max-w-2xl mx-auto leading-relaxed font-light font-serif">
            A beautiful chronicle of real brides and grooms wearing Dulha House worldwide. Read wedding narratives detailing fast air couriers, expert pattern-drawing calibrations, and customized fittings.
          </p>
        </div>
      </div>

      {/* Main Content Arena */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        
        {/* UPPER GRID: Primary Client Reviews (with staff appreciation tags) */}
        <div>
          <div className="text-center space-y-2 mb-10">
            <span className="text-[10px] uppercase font-mono text-[#C5A059] font-bold tracking-widest">Atelier Praise logs</span>
            <h2 className="font-serif text-xl sm:text-2xl font-medium text-neutral-800">Reviews & Verification Stories</h2>
            <div className="w-8 h-0.5 bg-neutral-200 mx-auto" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {reviews.map((review) => (
              <div 
                key={review.id} 
                className="bg-[#fdfbf7]/50 border border-neutral-100 p-6 rounded-sm space-y-4 hover:border-neutral-200 hover:shadow-md transition-all text-left flex flex-col justify-between"
              >
                <div className="space-y-3.5">
                  {/* Rating Stars */}
                  <div className="flex text-[#C5A059] gap-1">
                    {[...Array(review.rating)].map((_, i) => (
                      <Star key={i} size={13} fill="#C5A059" />
                    ))}
                  </div>

                  <p className="text-xs sm:text-sm text-neutral-600 italic leading-relaxed font-serif">
                    "{review.text}"
                  </p>
                </div>

                <div className="pt-4 border-t border-neutral-100 flex items-center gap-3 mt-4">
                  <div className="w-10 h-10 rounded-full bg-neutral-100 overflow-hidden shrink-0">
                    <img 
                      src={review.image} 
                      alt={review.author} 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h4 className="text-xs font-serif font-bold text-neutral-800 flex flex-wrap items-center gap-1.5">
                      {review.author}
                      {(review.isEdited || auditLogs.some((log: any) => log.alias === review.author && log.action === 'EDITED')) && (
                        <span className="text-[8px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-mono font-semibold uppercase tracking-wide shrink-0">
                          ✍️ Edited Alias
                        </span>
                      )}
                    </h4>
                    <span className="text-[9px] font-mono text-neutral-400 block uppercase">
                      {review.location}
                    </span>
                    <span className="text-[9px] bg-[#222222]/5 text-[#222222] font-mono font-semibold px-1.5 py-0.5 mt-1 rounded-sm block w-fit">
                      👔 Outfit: {review.outfitWorn}
                    </span>
                    {review.staffMentioned && (
                      <span className="text-[8.5px] text-[#C5A059] uppercase tracking-wider font-bold block mt-1">
                        ✓ Consultant: {review.staffMentioned}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic Client Identity Ledger */}
        <div className="bg-neutral-50/60 border border-neutral-150 p-6 rounded-md text-left transition-all duration-305 hover:bg-neutral-50" id="diary-integrity-ledger-box">
          <div className="flex justify-between items-center mb-3 flex-wrap gap-2">
            <div>
              <span className="text-[9px] uppercase font-mono text-[#C5A059] font-bold tracking-[0.15em] block">Security & Traceability</span>
              <h3 className="font-serif text-sm font-bold text-neutral-800 uppercase tracking-wider">
                Dulha House Client Diaries Alias Audit Log
              </h3>
            </div>
            <span className="font-mono text-[9px] bg-neutral-200 text-neutral-700 font-semibold px-2 py-0.5 rounded uppercase">
              Real-time Ledger
            </span>
          </div>
          <p className="text-[11px] text-neutral-500 mb-4 leading-relaxed font-sans max-w-3xl">
            This verification ledger tracks updates to client wedding stories in our database. It lists all active edits and final deletions of groom collective wedding aliases.
          </p>

          {auditLogs.length === 0 ? (
            <div className="text-[10px] font-mono text-neutral-400 py-4 border border-dashed border-neutral-200 rounded text-center bg-white">
              No active modifications or deletions recorded in the current session.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {auditLogs.map((log: any) => (
                <div key={log.id} className={`p-2.5 rounded border text-[10px] font-mono flex items-center justify-between bg-white ${
                  log.action === 'EDITED' ? 'border-amber-200 text-amber-900 bg-amber-50/10' : 'border-red-200 text-red-900 bg-red-50/10'
                }`}>
                  <div className="flex items-center gap-2">
                    <span className={`font-bold px-1.5 py-0.5 rounded text-[8px] tracking-wide text-white ${
                      log.action === 'EDITED' ? 'bg-amber-600' : 'bg-red-600'
                    }`}>
                      {log.action}
                    </span>
                    <span className="font-bold font-sans">{log.alias}</span>
                  </div>
                  <span className="text-[8px] text-neutral-400">{log.timestamp}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* LOWER GRID: Asymmetrical Masonry Lookbook Panels */}
        <div className="pt-12 border-t border-neutral-100">
          <div className="text-center space-y-2 mb-10">
            <span className="text-[10px] uppercase font-mono text-[#C5A059] font-bold tracking-widest">Pinterest Lookbook</span>
            <h2 className="font-serif text-xl sm:text-2xl font-medium text-neutral-800">International Groom Portfolios</h2>
            <div className="w-8 h-0.5 bg-neutral-200 mx-auto" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            {supplementaryStories.map((story) => (
              <div 
                key={story.id}
                className="group bg-white border border-neutral-150 rounded-sm overflow-hidden flex flex-col md:flex-row shadow-sm hover:shadow-lg transition-all"
              >
                {/* Visual */}
                <div className="w-full md:w-1/2 aspect-[3/4] md:aspect-auto md:h-80 bg-neutral-100 overflow-hidden shrink-0 relative">
                  <span className="absolute top-3 left-3 bg-[#222222] text-white text-[8px] font-mono uppercase px-2 py-1 tracking-widest rounded-xs z-10">
                    {story.timeline}
                  </span>
                  <img
                    src={story.img}
                    alt={story.author}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    loading="lazy"
                  />
                </div>

                {/* Narrative text block */}
                <div className="p-6 flex flex-col justify-between text-left">
                  <div className="space-y-3">
                    <div className="flex items-center gap-1 text-[#222222]">
                      <Heart size={14} className="text-[#b31919] fill-[#b31919]" />
                      <h4 className="font-serif font-bold text-sm">{story.author}</h4>
                    </div>
                    <span className="text-[9px] font-mono text-neutral-400 uppercase tracking-widest block">
                      {story.location} • Fit: {story.outfit}
                    </span>
                    <p className="text-xs text-neutral-600 leading-relaxed font-light leading-relaxed">
                      "{story.text}"
                    </p>
                  </div>

                  <div className="pt-4 border-t border-neutral-100 mt-6 flex justify-between items-center">
                    <span className="text-[9px] text-[#25d366] font-mono font-bold flex items-center gap-1 uppercase">
                      <CheckCircle size={10} /> Certified Groom Fitting
                    </span>
                    <button
                      onClick={() => navigateTo('/bespoke')}
                      className="text-[9px] text-[#C5A059] uppercase tracking-wider font-bold hover:underline font-mono"
                    >
                      Bespoke fit like this →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Call to action section */}
        <div className="bg-[#222222] text-white p-8 md:p-12 text-center rounded-sm space-y-4 shadow-xl">
          <h3 className="font-serif text-xl sm:text-2xl font-light tracking-wide leading-tight">
            Curate Your Own Wedding Heritage Silhouette
          </h3>
          <p className="text-xs text-neutral-300 max-w-lg mx-auto leading-relaxed">
            Join thousands of grooms globally who entrust their most special outfit to our Naqi Arcade master tailors. Schedule a virtual alignment meeting today.
          </p>
          <div className="pt-4">
            <button
              onClick={() => navigateTo('/bespoke')}
              className="bg-[#C5A059] text-white hover:bg-[#b08d4b] text-xs font-serif tracking-widest uppercase py-3.5 px-8 transition-colors rounded-sm"
            >
              Consult Dawood Bhai
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
