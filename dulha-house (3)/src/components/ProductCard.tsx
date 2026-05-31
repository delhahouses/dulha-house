import React, { useState } from 'react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { CURRENCY_MAP } from '../data/products';
import { optimizeCloudinaryUrl } from '../utils/cloudinary';
import { Eye, ShoppingBag, Share2, Check } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { currency, navigateTo, addToCart } = useStore();
  const [hovered, setHovered] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const currentCurrency = CURRENCY_MAP[currency];
  
  const originalPriceFormatted = currentCurrency.format(product.base_price_pkr);
  const discountPriceFormatted = product.discount_price_pkr 
    ? currentCurrency.format(product.discount_price_pkr) 
    : null;

  const handleProductClick = () => {
    navigateTo(`/product/${product.slug}`);
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Default to the first available size in stock or "S"
    const defaultSize = product.sizes_available[0] || 'M';
    addToCart({
      product,
      selectedSize: defaultSize,
      quantity: 1,
    });
  };

  const handleShareClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const base = "https://dulhahousstitch.netlify.app";
    const shareUrl = `${base}/product/${product.slug}`;
    
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch((err) => {
      console.error("Failed to copy link:", err);
    });
  };

  return (
    <div 
      className="group bg-white cursor-pointer overflow-hidden flex flex-col justify-between transition-all duration-300 border border-neutral-100/50 hover:shadow-lg rounded-sm relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={handleProductClick}
      id={`product-card-${product.id}`}
    >
      {/* Product Image Stage */}
      <div className="relative aspect-[3/4] w-full bg-neutral-100 overflow-hidden">
        {/* Sale / New Badges */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
          {product.discount_price_pkr && (
            <span className="bg-[#b31919] text-[#f4efe6] text-[10px] font-mono tracking-widest px-2.5 py-1 uppercase font-semibold rounded-sm">
              Sale
            </span>
          )}
          {product.is_new && (
            <span className="bg-[#C5A059] text-white text-[10px] font-mono tracking-widest px-2.5 py-1 uppercase font-semibold rounded-sm">
              New In
            </span>
          )}
        </div>

        {/* Quick Share Button in Top-Right Corner */}
        <button
          onClick={handleShareClick}
          type="button"
          className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-white/95 backdrop-blur-xs border border-neutral-200 shadow-md flex items-center justify-center text-neutral-600 hover:text-white hover:bg-[#C5A059] transition-all duration-300 active:scale-95 cursor-pointer"
          title="Instant Copy Product Link"
        >
          {copied ? (
            <Check size={13} className="text-green-600 group-hover:text-white" />
          ) : (
            <Share2 size={13} />
          )}
        </button>

        {/* Floating copied alert toast inside the image block */}
        {copied && (
          <div className="absolute top-12 right-3 z-20 bg-neutral-900 border border-neutral-800 text-white font-mono text-[9px] font-bold uppercase py-1 px-2.5 rounded-sm shadow-md animate-fade-in tracking-wider">
            ✓ Link Copied!
          </div>
        )}

        {/* Primary Image */}
        <img
          src={optimizeCloudinaryUrl(product.images?.[0] || '', 400)}
          alt={product.title}
          referrerPolicy="no-referrer"
          className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-in-out ${
            hovered && product.images?.[1] ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
          }`}
          loading="lazy"
        />

        {/* Hover Alternative Image (Embroidery / Detail / Back view) */}
        {product.images?.[1] && (
          <img
            src={optimizeCloudinaryUrl(product.images[1], 400)}
            alt={`${product.title} detail`}
            referrerPolicy="no-referrer"
            className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-in-out ${
              hovered ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
            }`}
            loading="lazy"
          />
        )}

        {/* Hover CTAs overlay */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4 gap-2 px-3">
          <button
            onClick={handleProductClick}
            className="flex-1 bg-[#1c1c1c]/90 text-[#f4efe6] hover:bg-[#1c1c1c] py-2 px-3 text-xs font-serif tracking-wider flex items-center justify-center gap-1.5 transition-colors rounded-sm"
          >
            <Eye size={14} />
            <span>Detail View</span>
          </button>
          
          <button
            onClick={handleQuickAdd}
            className="bg-[#C5A059] text-white hover:bg-[#b08d4b] p-2 transition-colors rounded-sm"
            title="Quick Add Standard Size"
          >
            <ShoppingBag size={14} />
          </button>
        </div>
      </div>

      {/* Product Information */}
      <div className="p-4 flex flex-col justify-between flex-1 bg-white">
        <div>
          <span className="text-[10px] uppercase font-mono tracking-widest text-[#C5A059] font-semibold">
            {product.category}
          </span>
          <h3 className="font-serif text-[15px] font-medium text-neutral-800 tracking-wide mt-1 group-hover:text-[#C5A059] transition-colors line-clamp-1">
            {product.title}
          </h3>
          <p className="text-xs text-neutral-400 mt-1 line-clamp-2 leading-relaxed">
            {product.fabric} • {product.color}
          </p>
        </div>

        {/* Row Pricing */}
        <div className="mt-3 pt-2 border-t border-neutral-100 flex items-baseline gap-2">
          {discountPriceFormatted ? (
            <>
              <span className="font-serif text-sm font-semibold text-[#b31919]">
                {discountPriceFormatted}
              </span>
              <span className="font-serif text-xs text-neutral-400 line-through">
                {originalPriceFormatted}
              </span>
            </>
          ) : (
            <span className="font-serif text-sm font-semibold text-neutral-800">
              {originalPriceFormatted}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
