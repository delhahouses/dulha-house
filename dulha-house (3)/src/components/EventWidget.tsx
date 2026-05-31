import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { Gift, X, Sparkles, Calendar, ArrowRight } from 'lucide-react';

export const EventWidget: React.FC = () => {
  const { events, navigateTo, currentPath } = useStore();
  const [showTooltip, setShowTooltip] = useState(false);
  const [hasDismissed, setHasDismissed] = useState(false);

  // Find the currently active Pakistani event
  const activeEvent = events.find(e => e.isActive) || events[0];

  useEffect(() => {
    // Show a subtle welcoming tooltip after 2.5 seconds
    const timer = setTimeout(() => {
      if (!hasDismissed) {
        setShowTooltip(true);
      }
    }, 2500);
    return () => clearTimeout(timer);
  }, [hasDismissed, activeEvent]);

  // Hide the widget completely inside the Admin Panel to avoid design clutter
  if (currentPath === '/admin') return null;
  if (!activeEvent) return null;

  return (
    <div className="fixed bottom-6 left-6 z-50 font-sans flex items-end gap-3 pointer-events-none">
      <div className="relative flex items-end gap-3 pointer-events-auto">
        
        {/* Pulsating Tooltip Box */}
        {showTooltip && (
          <div className="bg-white rounded-xl shadow-2xl border border-neutral-150 p-4 w-72 md:w-80 animate-slide-up hover:border-[#C5A059] transition-colors relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowTooltip(false);
                setHasDismissed(true);
              }}
              className="absolute top-2 right-2 text-neutral-450 hover:text-neutral-700 transition-colors p-1"
              title="Close notification"
            >
              <X size={14} />
            </button>

            <div className="flex gap-3">
              <div 
                className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm"
                style={{ backgroundColor: `${activeEvent.highlightColor}15` }}
              >
                <Sparkles size={18} style={{ color: activeEvent.highlightColor }} className="animate-pulse" />
              </div>

              <div className="space-y-1 pr-4">
                <span 
                  className="text-[9px] font-mono uppercase tracking-widest font-bold px-1.5 py-0.5 rounded-sm"
                  style={{ backgroundColor: `${activeEvent.highlightColor}15`, color: activeEvent.highlightColor }}
                >
                  {activeEvent.pakistaniDate}
                </span>
                <h4 className="font-serif font-bold text-xs text-neutral-800 leading-tight">
                  {activeEvent.title}
                </h4>
                <p className="text-[11px] text-neutral-500 leading-snug line-clamp-2">
                  {activeEvent.description}
                </p>
                
                {/* Coupon Code Block */}
                <div className="flex items-center justify-between pt-1 border-t border-neutral-100 mt-2">
                  <div className="flex flex-col">
                    <span className="text-[8px] text-neutral-400 font-mono uppercase">Save Extra</span>
                    <span className="text-xs font-mono font-bold text-neutral-700">{activeEvent.discountPercentage}% OFF</span>
                  </div>
                  <button
                    onClick={() => {
                      setShowTooltip(false);
                      navigateTo('/events');
                    }}
                    className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider font-mono hover:underline"
                    style={{ color: activeEvent.highlightColor }}
                  >
                    View Offer <ArrowRight size={10} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Floating Festive Rounded Badge Trigger */}
        <button
          onClick={() => {
            setShowTooltip(!showTooltip);
            navigateTo('/events');
          }}
          className="bg-neutral-900 border border-[#C5A059]/40 text-white p-3.5 rounded-full shadow-2xl hover:bg-neutral-950 transition-all hover:scale-110 duration-300 flex items-center justify-center group relative cursor-pointer"
          title={activeEvent.title}
        >
          {/* Animated pulsing outer rings */}
          <span 
            className="absolute inset-0 rounded-full animate-ping opacity-25 pointer-events-none"
            style={{ backgroundColor: activeEvent.highlightColor, animationDuration: '2s' }}
          />
          <span className="absolute -top-1 -right-1 bg-amber-500 w-3.5 h-3.5 rounded-full border border-neutral-900 flex items-center justify-center text-[8px] font-bold text-neutral-900 shadow-sm animate-bounce">
            %
          </span>
          <Gift size={24} className="text-[#C5A059]" />
          <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-500 ease-in-out text-xs font-serif tracking-wider text-[#C5A059] font-medium whitespace-nowrap pl-0 group-hover:pl-2">
            Pakistani Festival Offers
          </span>
        </button>

      </div>
    </div>
  );
};
