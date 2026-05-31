import React from 'react';
import { useStore } from '../context/StoreContext';
import { BookOpen, MapPin, CheckCircle, Sparkles, MessageSquare } from 'lucide-react';

export const AboutView: React.FC = () => {
  const { layout, navigateTo } = useStore();
  const about = layout.aboutPage;

  if (!about) {
    return (
      <div className="py-24 text-center text-neutral-500 font-serif italic text-sm">
        About page schema not found. Reset database or configure in admin panel.
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen font-sans select-none animate-fade-in" id="dh-about-view">
      {/* 1. Hero Slate Header */}
      <section className="bg-gradient-to-b from-neutral-50 to-white border-b border-neutral-100 py-16 sm:py-24 text-center px-4 relative">
        <div className="absolute inset-0 bg-[radial-gradient(#C5A059_1px,transparent_1px)] [background-size:16px_16px] opacity-10" />
        <div className="max-w-4xl mx-auto relative z-10">
          <span className="text-[10px] sm:text-xs uppercase font-mono tracking-[0.3em] text-[#C5A059] font-bold block mb-4">
            {about.tag}
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-neutral-900 leading-tight">
            {about.title}
          </h1>
          <div className="w-16 h-0.5 bg-[#C5A059] mx-auto my-6" />
          <p className="font-serif text-sm sm:text-base text-neutral-600 max-w-2xl mx-auto leading-relaxed font-light">
            {about.description}
          </p>
        </div>
      </section>

      {/* 2. Main Narrative Block */}
      <section className="py-16 sm:py-24 px-4 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 xl:gap-20 items-center">
          
          {/* Left: Editorial Image Block */}
          <div className="lg:col-span-5 relative group">
            <div className="absolute inset-0 border border-neutral-200 translate-x-3 translate-y-3 -z-10 group-hover:translate-x-1.5 group-hover:translate-y-1.5 transition-transform duration-300" />
            <img
              src={about.image}
              alt="Bespoke Raw Silks and Threadworks"
              referrerPolicy="no-referrer"
              className="w-full h-[380px] sm:h-[480px] object-cover border border-neutral-100 shadow-sm"
            />
            <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-xs p-4 border border-neutral-100">
              <span className="text-[8px] sm:text-[9px] uppercase font-mono tracking-widest text-neutral-400 block">
                Boutique Reference Photo
              </span>
              <span className="text-xs font-serif font-medium text-neutral-800">
                Loom Quality Assured Under Warm Spectrum Lighting
              </span>
            </div>
          </div>

          {/* Right: Narrative Details */}
          <div className="lg:col-span-7 space-y-8 text-left">
            <div className="space-y-4">
              <span className="text-[10px] uppercase font-mono tracking-[0.2em] text-[#C5A059] font-bold flex items-center gap-2">
                <BookOpen size={13} /> Our Deep-Rooted Origin
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-medium tracking-wide text-neutral-900">
                {about.storyTitle}
              </h2>
              <div className="h-[1px] w-12 bg-neutral-200" />
            </div>

            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed font-light whitespace-pre-wrap">
              {about.storyContent}
            </p>

            {/* Owner's Marketing Manager Highlight Block */}
            <div className="border-l-2 border-[#C5A059] bg-[#fdfbf7] p-6 sm:p-8 rounded-r-md space-y-4">
              <p className="font-serif text-xs sm:text-sm text-neutral-700 italic leading-relaxed">
                "{about.marketingQuote}"
              </p>
              <div className="flex items-center gap-3">
                <div className="w-8 h-[1px] bg-neutral-300" />
                <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 font-bold block">
                  {about.marketingAuthor}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Global Values Banner */}
      <section className="bg-neutral-50 py-16 sm:py-20 border-t border-b border-neutral-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 xl:gap-12">
            
            <div className="bg-white border border-neutral-100 p-6 sm:p-8 text-center space-y-3 rounded-sm">
              <Sparkles className="text-[#C5A059] w-6 h-6 mx-auto" />
              <h3 className="font-serif font-semibold text-sm text-neutral-800 uppercase tracking-wider">Uncompromising Materials</h3>
              <p className="text-xs text-neutral-500 leading-relaxed font-light">
                We select raw silk threads, pristine high-ply velvet, and self-embroidered jamawar directly from regional legacy looms.
              </p>
            </div>

            <div className="bg-white border border-neutral-100 p-6 sm:p-8 text-center space-y-3 rounded-sm">
              <MapPin className="text-[#C5A059] w-6 h-6 mx-auto" />
              <h3 className="font-serif font-semibold text-sm text-neutral-800 uppercase tracking-wider">Fortress Lahore Roots</h3>
              <p className="text-xs text-neutral-500 leading-relaxed font-light">
                All garments undergo complete drafting and stitching execution inside our legendary Naqi Arcade workstation.
              </p>
            </div>

            <div className="bg-white border border-neutral-100 p-6 sm:p-8 text-center space-y-3 rounded-sm">
              <CheckCircle className="text-[#C5A059] w-6 h-6 mx-auto" />
              <h3 className="font-serif font-semibold text-sm text-neutral-800 uppercase tracking-wider">Expat Sizing Security</h3>
              <p className="text-xs text-neutral-500 leading-relaxed font-light">
                Through interactive video measuring calls, we share fit liabilities completely so you can order with absolute security.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 4. Action Banner */}
      <section className="py-20 px-4 text-center">
        <div className="max-w-2xl mx-auto space-y-6">
          <MessageSquare className="text-[#C5A059] w-8 h-8 mx-auto" />
          <h2 className="font-serif text-xl sm:text-2xl text-neutral-800">Ready to Consult with our Team?</h2>
          <p className="text-xs text-neutral-500 max-w-md mx-auto leading-relaxed">
            Let us design a custom pattern or match references of any premium wedding ensemble you want us to execute.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-3">
            <button
              onClick={() => navigateTo('/bespoke')}
              className="w-full sm:w-auto px-6 py-3 bg-[#222222] hover:bg-[#333333] text-white text-[10px] uppercase font-mono tracking-widest font-bold transition-all rounded-sm cursor-pointer"
            >
              Book Sizing Consultation
            </button>
            <button
              onClick={() => navigateTo('/contact')}
              className="w-full sm:w-auto px-6 py-3 border border-neutral-300 hover:border-neutral-500 text-neutral-700 text-[10px] uppercase font-mono tracking-widest font-bold transition-all rounded-sm cursor-pointer"
            >
              Get Store Directions
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
