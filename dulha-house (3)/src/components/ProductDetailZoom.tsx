import React, { useState, useRef } from 'react';

interface ProductDetailZoomProps {
  src: string;
  alt: string;
}

export const ProductDetailZoom: React.FC<ProductDetailZoomProps> = ({ src, alt }) => {
  const [zoomStyle, setZoomStyle] = useState<React.CSSProperties>({
    transformOrigin: 'center center',
    transform: 'scale(1)',
  });
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;

    const { left, top, width, height } = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;

    setZoomStyle({
      transformOrigin: `${x}% ${y}%`,
      transform: 'scale(2.25)',
    });
  };

  const handleMouseLeave = () => {
    setZoomStyle({
      transformOrigin: 'center center',
      transform: 'scale(1)',
    });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full aspect-[3/4] overflow-hidden bg-neutral-100 cursor-zoom-in border border-neutral-200/50 rounded-sm group"
      id="fabric-detail-zoom-stage"
    >
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        style={zoomStyle}
        className="w-full h-full object-cover transition-transform duration-200 ease-out"
        loading="eager"
      />
      
      {/* Visual Instruction Badge overlay */}
      <div className="absolute bottom-3 right-3 bg-[#1c1c1c]/95 text-neutral-300 pointer-events-none text-[10px] uppercase font-mono tracking-widest px-2.5 py-1.5 backdrop-blur-sm shadow opacity-80 group-hover:opacity-0 transition-opacity duration-300">
        🔍 Hover to Zoom Fabric
      </div>
    </div>
  );
};
