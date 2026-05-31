import React from 'react';
import { useStore } from '../context/StoreContext';
import { ShieldCheck, Truck, Scale, ChevronRight } from 'lucide-react';

export const PolicyViews: React.FC = () => {
  const { currentPath, navigateTo, layout } = useStore();

  const renderedPolicy = () => {
    switch (currentPath) {
      case '/privacy-policy':
        return {
          icon: <ShieldCheck className="text-[#C5A059] w-12 h-12 mb-4 mx-auto" />,
          title: 'Atelier Privacy Policy',
          tag: 'YOUR PATTERNS & DATA SECURED',
          content: (
            <div className="text-xs sm:text-sm text-neutral-600 leading-relaxed font-light whitespace-pre-wrap">
              {layout.privacyPolicy}
            </div>
          ),
        };
      case '/shipping-returns':
        return {
          icon: <Truck className="text-[#C5A059] w-12 h-12 mb-4 mx-auto" />,
          title: 'Courier, Alterations & Refunds Policy',
          tag: 'WORLDWIDE INSURED TRAVEL',
          content: (
            <div className="text-xs sm:text-sm text-neutral-600 leading-relaxed font-light whitespace-pre-wrap">
              {layout.shippingReturns}
            </div>
          ),
        };
      case '/terms-of-service':
      default:
        return {
          icon: <Scale className="text-[#C5A059] w-12 h-12 mb-4 mx-auto" />,
          title: 'Terms of Service Agreement',
          tag: 'CRAFTSMANSHIP COMPLIANCE PROTOCOLS',
          content: (
            <div className="text-xs sm:text-sm text-neutral-600 leading-relaxed font-light whitespace-pre-wrap">
              {layout.termsOfService}
            </div>
          ),
        };
    }
  };

  const currentPolicy = renderedPolicy();

  return (
    <div className="bg-white min-h-screen text-neutral-800 font-sans text-left" id="dh-policy-views">
      
      {/* Dynamic Header */}
      <div className="bg-neutral-50 border-b border-neutral-100 py-16 text-center px-4">
        <div className="max-w-4xl mx-auto">
          {currentPolicy.icon}
          <span className="text-[10px] uppercase font-mono tracking-[0.3em] text-[#C5A059] font-bold block mb-2">
            {currentPolicy.tag}
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-medium tracking-wide text-neutral-800 uppercase">
            {currentPolicy.title}
          </h1>
          <div className="w-12 h-0.5 bg-[#C5A059] mx-auto mt-4 mb-2" />
        </div>
      </div>

      {/* Narrative Section */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-white border border-neutral-100 p-6 md:p-10 rounded shadow-sm">
          {/* Sitemaps indicators */}
          <div className="flex items-center gap-1 text-[10px] font-mono tracking-widest text-[#C5A059] uppercase mb-6 pb-4 border-b border-neutral-100/60">
            <button onClick={() => navigateTo('/')} className="hover:underline">Home</button>
            <ChevronRight size={10} />
            <span className="text-neutral-500">Legal Policies</span>
            <ChevronRight size={10} />
            <span className="text-neutral-800 font-semibold">{currentPolicy.title}</span>
          </div>

          {currentPolicy.content}
        </div>

        {/* Home redirect */}
        <div className="mt-8 text-center">
          <button
            onClick={() => navigateTo('/')}
            className="border border-neutral-300 text-neutral-600 hover:border-[#C5A059] hover:text-[#C5A059] text-xs font-mono py-3 px-6 rounded transition-all uppercase tracking-widest cursor-pointer"
          >
            ← Back to Atelier Main Room
          </button>
        </div>
      </div>
    </div>
  );
};
