import React, { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext';

export const AnnouncementBar: React.FC = () => {
  const { layout } = useStore();

  const announcements = [
    layout.headerAnnouncement || '✨ Worldwide Courier Available – Tailored for International Destination Weddings',
    '📞 Book Your Virtual Fitting & Consultation with our Master Tailors via WhatsApp',
    '💫 Custom Made & Made-to-Measure Options Available for Perfect Groom Outfitting',
    '🇵🇰 Free Courier Delivery Across All Cities in Pakistan',
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % announcements.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [announcements.length]);

  return (
    <div className="bg-[#222222] text-white text-[11px] uppercase tracking-[0.15em] font-medium text-center border-b border-[#333333] transition-all duration-500 flex justify-center items-center px-4 overflow-hidden h-10 select-none">
      <div key={currentIndex} className="animate-fade-in text-center flex items-center justify-center gap-2">
        <span>{announcements[currentIndex]}</span>
      </div>
    </div>
  );
};
