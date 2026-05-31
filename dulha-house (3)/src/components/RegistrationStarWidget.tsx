import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { Sparkles, UserPlus, Gift, Star, X } from 'lucide-react';

export const RegistrationStarWidget: React.FC = () => {
  const { loggedInCustomer, currentPath, navigateTo } = useStore();
  const [isDismissed, setIsDismissed] = useState(false);
  const [showTooltip, setShowTooltip] = useState(true);

  // If already logged in, or explicitly on the account view, suppress the trigger
  if (loggedInCustomer || currentPath === '/account' || isDismissed) {
    return null;
  }

  return (
    <div 
      className="fixed top-24 right-4 sm:right-8 z-40 pointer-events-none select-none font-sans"
      id="registration-star-portal-wrapper"
    >
      {/* Container holding the high-angle shooting star sequence */}
      <div className="relative flex flex-col items-end gap-2">
        
        {/* Shooting Star Custom Diagonal Tail Ring */}
        <div className="absolute -inset-16 bg-gradient-to-tr from-[#C5A059]/0 via-[#C5A059]/10 to-[#C5A059]/20 rounded-full blur-xl animate-pulse pointer-events-none"></div>

        {/* Diagonal shooting star trail line */}
        <div className="absolute top-0 right-4 w-40 h-[1.5px] bg-gradient-to-l from-[#C5A059] to-transparent rotate-[135deg] origin-right opacity-80 pointer-events-none hidden sm:block"></div>

        {/* Expanding Golden Badge Tooltip Bubble */}
        {showTooltip && (
          <div 
            className="pointer-events-auto bg-neutral-900 text-white border border-[#C5A059] py-2 px-3 rounded-lg shadow-xl flex items-center gap-2.5 max-w-[280px] text-right animate-fade-in relative backdrop-blur-md cursor-pointer hover:border-white transition-all"
            onClick={() => navigateTo('/account')}
            id="star-badge-tooltip"
          >
            {/* Close Mini Trigger */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowTooltip(false);
              }}
              className="absolute -top-1.5 -left-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 w-4 h-4 rounded-full flex items-center justify-center text-[10px] border border-neutral-700 font-mono"
              title="Dismiss tooltip"
            >
              ×
            </button>

            <div className="text-left font-serif">
              <span className="text-[9px] font-mono tracking-widest font-extrabold text-[#C5A059] uppercase block mb-0.5">
                ✦ ROYAL MEMBERSHIP
              </span>
              <p className="text-[10px] leading-tight text-neutral-200">
                Register a Free Profile to unlock <strong className="text-white font-bold">1 Point per 100 PKR spend</strong> & collect referral cash!
              </p>
            </div>
            
            {/* Pulsating Gift box container */}
            <div className="p-1.5 bg-[#C5A059]/15 rounded-md text-[#C5A059] shrink-0 animate-bounce">
              <Gift size={15} />
            </div>
          </div>
        )}

        {/* Interactive Floating Rotating Shooting Star Coin Button */}
        <button
          onClick={() => navigateTo('/account')}
          className="pointer-events-auto group relative flex items-center justify-center w-14 h-14 rounded-full bg-neutral-900 text-white border border-[#C5A059]/80 shadow-[0_0_20px_rgba(197,160,89,0.3)] hover:shadow-[0_0_30px_rgba(197,160,89,0.5)] hover:border-[#C5A059] transition-all cursor-pointer active:scale-95 text-center mt-2"
          title="Join groom collective - Register account"
          id="interactive-star-shooting-badge"
        >
          {/* Animated Halo ring radiating outwards */}
          <span className="absolute inset-0 rounded-full border border-[#C5A059]/30 animate-ping opacity-60"></span>

          {/* Continually Spinning Star Core: represents the high-angle rotating shooting star */}
          <div className="absolute inset-0 flex items-center justify-center animate-[spin_8s_linear_infinite] group-hover:scale-110 transition-transform">
            {/* Outer golden halo point lines */}
            <div className="absolute w-10 h-10 border border-dashed border-[#C5A059]/40 rounded-full"></div>
            
            <Star 
              size={22} 
              className="text-[#C5A059] fill-[#C5A059]/10 filter drop-shadow-[0_0_4px_rgba(197,160,89,0.6)]" 
            />
          </div>

          {/* Static Center Icon overlay (represents registration invite) */}
          <div className="z-10 bg-neutral-900 rounded-full p-1 text-[#C5A059] group-hover:text-white transition-colors">
            <UserPlus size={13} className="animate-pulse" />
          </div>

          {/* Hot Badge Label Tag orbiting near star */}
          <span className="absolute -bottom-1 bg-[#C5A059] text-black text-[7.5px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full scale-100 group-hover:scale-105 transition-all text-center">
            VIP PIN
          </span>
          
          {/* Animated Shooting Star Core Glimmer Flare */}
          <span className="absolute top-0 left-0 w-2 h-2 bg-white rounded-full opacity-60 pointer-events-none filter blur-[1px] animate-pulse"></span>
        </button>

        {/* Optional Silent Dismiss Row */}
        <button
          onClick={() => setIsDismissed(true)}
          className="pointer-events-auto text-[9px] font-mono uppercase text-neutral-400 hover:text-neutral-700 tracking-wider flex items-center gap-1 cursor-pointer pr-1"
          title="Hide until next visit"
        >
          <X size={8} /> Hide widget
        </button>

      </div>
    </div>
  );
};
