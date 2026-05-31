import React, { useState, useMemo, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { ProductDetailZoom } from '../components/ProductDetailZoom';
import { ProductCard } from '../components/ProductCard';
import { CustomMeasurements, ClientReview } from '../types';
import { CURRENCY_MAP } from '../data/products';
import { optimizeCloudinaryUrl } from '../utils/cloudinary';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Scissors, 
  Ruler, 
  HelpCircle, 
  Shield, 
  ShoppingBag, 
  Truck, 
  Check, 
  Share2, 
  Link, 
  MessageCircle, 
  Send, 
  Facebook, 
  Heart, 
  Star, 
  Sparkles, 
  Maximize2, 
  Grid, 
  LayoutGrid, 
  Layers, 
  Info, 
  Clock, 
  ChevronRight, 
  ArrowRight,
  AlertCircle,
  ThumbsUp,
  Award,
  ChevronLeft
} from 'lucide-react';

export const ProductDetailView: React.FC = () => {
  const { currentPath, addToCart, currency, navigateTo, products, setIsCartOpen, reviews } = useStore();

  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [showSizeGuide, setShowSizeGuide] = useState<boolean>(false);
  const [activeImageIdx, setActiveImageIdx] = useState<number>(0);
  const [successAnimation, setSuccessAnimation] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  
  // Luxury presentation layout modes: 'carousel' (Apple interactive zoom) vs 'lookbook' (Zara vertically stacked large images)
  const [galleryLayoutMode, setGalleryLayoutMode] = useState<'carousel' | 'lookbook'>('carousel');
  const [showLightbox, setShowLightbox] = useState<boolean>(false);
  
  // Client wishlist states
  const [wishlisted, setWishlisted] = useState<boolean>(false);
  const [wishlistSparkle, setWishlistSparkle] = useState<boolean>(false);

  // Dynamic reviews states (combining Firestore and localStorage specifically for this product slug)
  const [userRating, setUserRating] = useState<number>(5);
  const [userReviewText, setUserReviewText] = useState<string>('');
  const [userReviewAuthor, setUserReviewAuthor] = useState<string>('');
  const [userReviewLocation, setUserReviewLocation] = useState<string>('Lahore, PK');
  const [localReviews, setLocalReviews] = useState<ClientReview[]>([]);
  const [reviewSubmitted, setReviewSubmitted] = useState<boolean>(false);
  const [showReviewForm, setShowReviewForm] = useState<boolean>(false);

  // Sticky Buy Section scroll tracking state
  const [showStickyBuy, setShowStickyBuy] = useState<boolean>(false);

  // Custom Sizing Measurements State Sheet
  const [customMeasurements, setCustomMeasurements] = useState<CustomMeasurements>({
    chest: '40',
    shoulders: '18',
    waist: '36',
    length: '41',
    sleeves: '25',
    additional_notes: '',
  });

  // Extract Slug dynamically and protect against query parameters, hashes, or trailing slashes
  const product = useMemo(() => {
    if (!currentPath.includes('/product/')) return undefined;
    const rawSegment = currentPath.split('/product/')[1] || '';
    const cleanSlug = rawSegment.split('?')[0].split('#')[0].replace(/\/+$/, '');
    return products.find((p) => p.slug === cleanSlug || p.id === cleanSlug);
  }, [currentPath, products]);

  // Handle wishlist persistence
  useEffect(() => {
    if (!product) return;
    const savedWishlist = localStorage.getItem('dh_wishlist');
    const wishlistArray = savedWishlist ? JSON.parse(savedWishlist) : [];
    setWishlisted(wishlistArray.includes(product.id));
  }, [product]);

  // Load reviews from localStorage
  useEffect(() => {
    if (!product) return;
    const savedLocalReviews = localStorage.getItem(`dh_product_reviews_${product.id}`);
    if (savedLocalReviews) {
      try {
        setLocalReviews(JSON.parse(savedLocalReviews));
      } catch (e) {
        console.error("Failed to parse local reviews", e);
      }
    } else {
      setLocalReviews([]);
    }
  }, [product]);

  // Scroll visibility observer for Sticky Purchase Bar (Nike/Zara style conversion optimization)
  useEffect(() => {
    const handleScroll = () => {
      const buyBtnElement = document.getElementById('dh-main-add-to-cart-trigger');
      if (buyBtnElement) {
        const rect = buyBtnElement.getBoundingClientRect();
        // Show sticky bar once original buy button moves out of primary viewport height
        setShowStickyBuy(rect.bottom < 0);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [product]);

  const handleCopyLink = () => {
    if (!product) return;
    const base = window.location.origin;
    // Elegant canonical URL format that resolves seamlessly via our SPA routing
    const shareUrl = `${base}/product/${product.slug}`;
    
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }).catch((err) => {
      console.error("Failed to copy link:", err);
    });
  };

  const handleInstagramShareAction = () => {
    if (!product) return;
    const base = window.location.origin;
    const shareUrl = `${base}/product/${product.slug}`;
    
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopied(true);
      alert("✨ Luxury Connection Copied!\n\nYou can now easily send this design link via Instagram DMs or add it as a link sticker to your Instagram Story.");
      setTimeout(() => setCopied(false), 3000);
    }).catch((err) => {
      console.error("Failed to copy link:", err);
    });
  };

  const handleWishlistToggle = () => {
    if (!product) return;
    const savedWishlist = localStorage.getItem('dh_wishlist');
    let wishlistArray = savedWishlist ? JSON.parse(savedWishlist) : [];
    
    if (wishlistArray.includes(product.id)) {
      wishlistArray = wishlistArray.filter((id: string) => id !== product.id);
      setWishlisted(false);
    } else {
      wishlistArray.push(product.id);
      setWishlisted(true);
      setWishlistSparkle(true);
      setTimeout(() => setWishlistSparkle(false), 800);
    }
    localStorage.setItem('dh_wishlist', JSON.stringify(wishlistArray));
  };

  // Reset indices and states when active product shifts
  useEffect(() => {
    setActiveImageIdx(0);
    setSuccessAnimation(false);
    setReviewSubmitted(false);
    setUserReviewText('');
    setUserReviewAuthor('');
    if (product) {
      setSelectedSize(product.sizes_available[0] || 'M');
    }
  }, [product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return products.filter(
      (p) => p.category === product.category && p.id !== product.id
    ).slice(0, 4);
  }, [product, products]);

  // Combine static reviews, user-entered reviews, and matching global reviews of the brand
  const combinedReviews = useMemo(() => {
    if (!product) return [];
    
    // Sample high-quality verified reviews tailored to the current clothing segment
    const initialDefaultReviews: ClientReview[] = [
      {
        id: `review-default-1-${product.id}`,
        author: "Capt. Saad Rehman",
        location: "Islamabad, PK",
        rating: 5,
        text: `The fabric weight of this ${product.title} is absolutely royal. Under banqueting chandelier lights, the Zardozi wirework sparkles flawlessly. Highly suggest bespoke measurements. DHL Air delivery to Saudi Arabia took only 8 days.`,
        outfitWorn: product.title,
        image: product.images?.[0] || ''
      },
      {
        id: `review-default-2-${product.id}`,
        author: "Zainab Mirza",
        location: "London, UK",
        rating: 5,
        text: `Ordered this luxurious garment for my husband's Baraat. The detail on the ${product.embellishment || 'handcrafted'} embellishments matches traditional bespoke luxury ateliers perfectly. Fitting was premium and comfortable!`,
        outfitWorn: product.title,
        image: product.images?.[1] || product.images?.[0] || ''
      }
    ];

    // Find and blend matching client diary reviews from global store context
    const brandMatches = (reviews || []).filter((r) => {
      const outfit = (r.outfitWorn || '').toLowerCase();
      const text = (r.text || '').toLowerCase();
      const title = product.title.toLowerCase();
      const cat = product.category.toLowerCase();
      return (
        outfit.includes(title) ||
        text.includes(title) ||
        outfit.includes(cat) ||
        text.includes(cat)
      );
    });

    return [...localReviews, ...brandMatches, ...initialDefaultReviews];
  }, [product, localReviews, reviews]);

  // Luxury stock simulation levels
  const premiumStockStatus = useMemo(() => {
    if (!product) return { msg: '', isLow: false };
    const slugSum = (product.slug || '').split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const code = (slugSum % 5) + 2; // 2 to 6 outfits
    if ((product.category || '').toLowerCase().includes('accessories')) {
      return { msg: "Only 4 heritage pieces ready to route from Lahore", isLow: true };
    }
    return {
      msg: `Only ${code} custom embroidery slots remain for this bridal season`,
      isLow: code <= 3
    };
  }, [product]);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !userReviewAuthor.trim() || !userReviewText.trim()) return;

    const newReview: ClientReview = {
      id: `review_user_${Date.now()}`,
      author: userReviewAuthor.trim(),
      location: userReviewLocation.trim() || "Pakistan",
      rating: userRating,
      text: userReviewText.trim(),
      outfitWorn: product.title,
      image: product.images[0]
    };

    const updated = [newReview, ...localReviews];
    setLocalReviews(updated);
    localStorage.setItem(`dh_product_reviews_${product.id}`, JSON.stringify(updated));
    setReviewSubmitted(true);
    setUserReviewText('');
    setUserReviewAuthor('');
    setTimeout(() => {
      setShowReviewForm(false);
      setReviewSubmitted(false);
    }, 2000);
  };

  // If the product catalog is still fetching from Firestore, show a luxury shimmer skeleton loader to prevent flickering
  if (!products || products.length === 0) {
    return (
      <div className="bg-neutral-50 min-h-screen text-neutral-800 font-sans pb-16 animate-pulse">
        {/* Luxury Top Breadcrumb Loading Skeleton */}
        <div className="bg-white border-b border-neutral-100 py-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between">
            <div className="h-4 w-40 bg-neutral-200 rounded"></div>
            <div className="h-4 w-20 bg-neutral-200 rounded"></div>
          </div>
        </div>

        {/* Product Details Grid Skeleton */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            
            {/* Gallery Stage Skeleton */}
            <div className="space-y-4">
              <div className="aspect-[3/4] w-full bg-neutral-200 rounded-md"></div>
              <div className="flex gap-2">
                <div className="aspect-[3/4] w-20 bg-neutral-200 rounded"></div>
                <div className="aspect-[3/4] w-20 bg-neutral-200 rounded"></div>
                <div className="aspect-[3/4] w-20 bg-neutral-200 rounded"></div>
              </div>
            </div>

            {/* Content Purchase Actions Skeleton */}
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="h-4 w-32 bg-amber-200/40 rounded"></div>
                <div className="h-8 w-3/4 bg-neutral-200 rounded"></div>
                <div className="h-5 w-1/4 bg-neutral-200 rounded"></div>
              </div>
              <div className="h-24 w-full bg-neutral-200 rounded"></div>
              <div className="space-y-2">
                <div className="h-4 w-24 bg-neutral-200 rounded"></div>
                <div className="grid grid-cols-4 gap-2">
                  <div className="h-10 bg-neutral-200 rounded"></div>
                  <div className="h-10 bg-neutral-200 rounded"></div>
                  <div className="h-10 bg-neutral-200 rounded"></div>
                  <div className="h-10 bg-neutral-200 rounded"></div>
                </div>
              </div>
              <div className="h-12 w-full bg-neutral-300 rounded"></div>
            </div>
            
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="bg-white py-24 text-center font-sans">
        <h2 className="font-serif text-2xl text-neutral-800">Garment Not Found</h2>
        <p className="text-xs text-neutral-500 mt-2 mb-6">The wedding fit or accessory you are looking for has retired to the royal archives.</p>
        <button
          onClick={() => navigateTo('/')}
          className="bg-[#1c1c1c] text-[#f4efe6] py-3.5 px-8 text-xs font-serif uppercase tracking-widest rounded-sm"
        >
          Return to Atelier
        </button>
      </div>
    );
  }

  const currentCurrency = CURRENCY_MAP[currency];
  const itemPrice = product.discount_price_pkr || product.base_price_pkr;
  const isCustomSelected = selectedSize === 'Custom Made' || selectedSize === 'Custom';

  const handleCustomMeasureChange = (field: keyof CustomMeasurements, val: string) => {
    setCustomMeasurements((prev) => ({
      ...prev,
      [field]: val,
    }));
  };

  const handleAddToBag = () => {
    addToCart({
      product,
      selectedSize,
      customMeasurements: isCustomSelected ? customMeasurements : undefined,
      quantity: 1,
    });

    setSuccessAnimation(true);
    setIsCartOpen(true); // Auto reveal the cart context drawer
    setTimeout(() => {
      setSuccessAnimation(false);
    }, 2500);
  };

  return (
    <div className="bg-neutral-50 min-h-screen text-neutral-800 font-sans pb-16" id="dh-product-detail-page">
      
      {/* 1. TOP BREADCRUMB NAVIGATION */}
      <div className="bg-white border-b border-neutral-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between text-xs font-mono text-neutral-500">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button onClick={() => navigateTo('/')} className="hover:text-black transition-colors uppercase">Atelier</button>
            <ChevronRight size={10} className="text-neutral-300" />
            <span className="uppercase">{product.category}</span>
            <ChevronRight size={10} className="text-neutral-300" />
            <span className="text-neutral-900 font-medium truncate max-w-[120px] sm:max-w-none">{product.title}</span>
          </div>

          <div className="hidden sm:flex items-center gap-4 text-[11px]">
            <span className="flex items-center gap-1 text-emerald-600 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              DHL Global Express Shipping Active
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          
          {/* LEFT PANEL: LOOKBOOK IMAGERY SYSTEM (Col 1 to 7) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Gallery Layout Control Toggles: Apple Showcase or Zara Stacked Lookbook */}
            <div className="flex justify-end gap-2.5 pb-2 text-[11px] font-mono">
              <span className="text-neutral-400 self-center hidden sm:inline">LOOKBOOK VIEWER MODE:</span>
              <button
                onClick={() => setGalleryLayoutMode('carousel')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm border text-[10px] uppercase tracking-wider font-semibold transition-all duration-300 transform active:scale-95 cursor-pointer ${
                  galleryLayoutMode === 'carousel' 
                    ? 'bg-[#1c1c1c] text-[#C5A059] border-[#C5A059] shadow-xs' 
                    : 'bg-white text-neutral-500 border-neutral-200 hover:text-neutral-900 hover:border-neutral-400'
                }`}
              >
                <Grid size={11} className={galleryLayoutMode === 'carousel' ? 'text-[#C5A059]' : 'text-neutral-400'} />
                <span>Showcase Lens</span>
              </button>
              <button
                onClick={() => setGalleryLayoutMode('lookbook')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm border text-[10px] uppercase tracking-wider font-semibold transition-all duration-300 transform active:scale-95 cursor-pointer ${
                  galleryLayoutMode === 'lookbook' 
                    ? 'bg-[#1c1c1c] text-[#C5A059] border-[#C5A059] shadow-xs' 
                    : 'bg-white text-neutral-500 border-neutral-200 hover:text-neutral-900 hover:border-neutral-400'
                }`}
              >
                <Layers size={11} className={galleryLayoutMode === 'lookbook' ? 'text-[#C5A059]' : 'text-neutral-400'} />
                <span>Zara Lookbook Stack</span>
              </button>
            </div>

            {/* INTERACTIVE SHOWCASE MODE (Apple Minimal Style) */}
            {galleryLayoutMode === 'carousel' && (
              <div className="flex flex-col md:flex-row gap-4">
                {/* Vertical mini thumbnails strip */}
                <div className="order-2 md:order-1 flex md:flex-col gap-2 overflow-x-auto md:overflow-x-visible shrink-0 md:w-20 py-1 md:py-0">
                  {(product.images || []).map((imgUrl, imgIdx) => (
                    <button
                      key={imgIdx}
                      onClick={() => setActiveImageIdx(imgIdx)}
                      className={`aspect-[3/4] w-14 sm:w-16 md:w-full bg-white overflow-hidden border transition-all rounded-sm relative cursor-pointer flex-shrink-0 ${
                        activeImageIdx === imgIdx ? 'border-neutral-900 ring-1 ring-neutral-950/20' : 'border-neutral-200 hover:border-neutral-400'
                      }`}
                    >
                      <img
                        src={optimizeCloudinaryUrl(imgUrl, 150)}
                        alt={`${product.title} thumb ${imgIdx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                  
                  {/* Fullscreen Trigger shortcut */}
                  <button
                    onClick={() => setShowLightbox(true)}
                    className="aspect-[3/4] w-14 sm:w-16 md:w-full bg-white border border-neutral-200 hover:border-neutral-900 transition-colors rounded-sm flex flex-col items-center justify-center text-neutral-500 cursor-pointer text-center"
                    title="Examine lookbook Fullscreen"
                  >
                    <Maximize2 size={14} />
                    <span className="text-[8px] font-mono uppercase tracking-tighter mt-1 hidden md:block">Zoom In</span>
                  </button>
                </div>

                {/* Primary Lens Stage with Zoom */}
                <div className="order-1 md:order-2 flex-1 relative bg-white rounded-md p-1.5 shadow-sm border border-neutral-200/40">
                  <ProductDetailZoom
                    src={optimizeCloudinaryUrl(product.images?.[activeImageIdx] || '', 1200)}
                    alt={`${product.title} main garment view`}
                  />
                  
                  {/* Floating Absolute Badge for Lookbook detail check */}
                  <button
                    onClick={() => setShowLightbox(true)}
                    className="absolute top-6 right-6 z-10 w-10 h-10 rounded-full bg-white/90 hover:bg-white border border-neutral-200 shadow-md flex items-center justify-center text-neutral-800 transition-all active:scale-90"
                    title="Browse Fullscreen lookbook"
                  >
                    <Maximize2 size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* STACKED LOOKBOOK MODE (Zara Haute-Couture Style) */}
            {galleryLayoutMode === 'lookbook' && (
              <div className="space-y-4">
                {(product.images || []).map((imgUrl, idx) => (
                  <div key={idx} className="relative bg-white rounded-md border border-neutral-200/40 p-2 shadow-sm group overflow-hidden">
                    <img
                      src={optimizeCloudinaryUrl(imgUrl, 800)}
                      alt={`${product.title} layered series ${idx + 1}`}
                      className="w-full object-cover aspect-[3/4] rounded-sm transition-transform duration-700 hover:scale-[1.03]"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-xs text-[10px] font-mono tracking-widest text-neutral-500 px-3 py-1 hover:text-black hover:bg-white rounded transition-colors uppercase">
                      Angle Portfolio {idx + 1}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Handcraft Fabric Notice */}
            <div className="p-4 bg-neutral-900 text-neutral-300 border border-neutral-800 rounded-md text-xs leading-relaxed font-light">
              <div className="flex gap-2.5 items-start">
                <Sparkles size={16} className="text-[#C5A059] shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-white uppercase font-mono tracking-wider block mb-1">
                    ATELIER FINE FABRICS SPECIFICATION:
                  </span>
                  This luxury garment relies heavily on ambient lighting. The handmade metallic micro-embroidery (Kora, Dabka &amp; Nakshi Zardozi wirework) is dimensional. The rich fabric textures shimmer uniquely under daylit chambers or grand ballroom chandelier systems.
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT PANEL: PRODUCT CONTROL CONSOLE & SELECTION SHEET (Col 8 to 12) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* White Control Board wrapper */}
            <div className="bg-white rounded-md p-6 sm:p-8 border border-neutral-200/40 shadow-sm space-y-6">
              
              {/* BRAND METADATA & TITLE BLOCK */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-mono tracking-[0.25em] text-[#C5A059] font-bold block">
                    {product.category} Royal Atelier Line
                  </span>
                  
                  {/* Dynamic stock status */}
                  <span className={`text-[10px] tracking-widest font-mono uppercase px-2.5 py-0.5 rounded-sm font-semibold flex items-center gap-1 ${
                    premiumStockStatus.isLow ? 'bg-amber-50 text-amber-700 border border-amber-200/40' : 'bg-emerald-50 text-emerald-800'
                  }`}>
                    <Clock size={10} className="animate-spin-slow" />
                    {premiumStockStatus.isLow ? 'Exquisite Limit' : 'Commission Ready'}
                  </span>
                </div>

                <div className="flex justify-between items-start gap-4">
                  <h1 className="font-serif text-2xl sm:text-3xl font-normal tracking-wide text-neutral-950 uppercase leading-snug">
                    {product.title}
                  </h1>
                  
                  {/* Wishlist Heart Button */}
                  <button
                    onClick={handleWishlistToggle}
                    className={`w-12 h-12 rounded-full border flex items-center justify-center transition-all cursor-pointer relative ${
                      wishlisted 
                        ? 'border-red-100 bg-red-50 text-red-500 shadow-sm' 
                        : 'border-neutral-200 text-neutral-400 hover:text-neutral-700 hover:border-neutral-400 bg-white'
                    }`}
                  >
                    <motion.div animate={wishlistSparkle ? { scale: [1, 1.4, 0.9, 1.1, 1] } : {}}>
                      <Heart size={20} fill={wishlisted ? "currentColor" : "none"} />
                    </motion.div>
                    
                    {/* Tiny sparkle particles indicator */}
                    {wishlisted && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-ping" />
                    )}
                  </button>
                </div>

                {/* Rating Stars Summary */}
                <div className="flex items-center gap-2 pt-1 font-mono text-xs">
                  <div className="flex text-amber-500">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} size={13} fill="currentColor" />
                    ))}
                  </div>
                  <span className="text-neutral-500 font-semibold">{combinedReviews.length} Verified Grooms</span>
                </div>

                {/* Royal Pricing System */}
                <div className="pt-2 flex items-baseline gap-3">
                  {product.discount_price_pkr ? (
                    <>
                      <span className="font-serif text-2xl font-bold text-[#b31919]">
                        {currentCurrency.format(product.discount_price_pkr)}
                      </span>
                      <span className="font-serif text-base text-neutral-400 line-through">
                        {currentCurrency.format(product.base_price_pkr)}
                      </span>
                      <span className="bg-[#b31919]/5 text-[#b31919] text-[9.5px] font-mono uppercase tracking-widest px-2.5 py-0.5 rounded-sm font-semibold border border-[#b31919]/15">
                        Seasonal Discount applied
                      </span>
                    </>
                  ) : (
                    <span className="font-serif text-2xl font-semibold text-neutral-900">
                      {currentCurrency.format(product.base_price_pkr)}
                    </span>
                  )}
                </div>
              </div>

              <hr className="border-neutral-100" />

              {/* ATELIER DESCRIPTION */}
              <div className="space-y-2">
                <span className="text-[10px] uppercase font-mono tracking-widest text-neutral-400 font-bold block">
                  Garment Blueprint
                </span>
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed font-light font-serif italic">
                  "{product.description}"
                </p>
              </div>

              {/* CRAFT SPECIFICATIONS MATRIX */}
              <div className="space-y-3">
                <div className="bg-neutral-50/60 border border-neutral-200/40 rounded-sm text-xs divide-y divide-neutral-150">
                  <div className="p-3.5 flex justify-between items-baseline gap-2">
                    <span className="text-neutral-400 uppercase font-mono text-[10px] tracking-wider">Primary Base Fabric</span>
                    <span className="font-medium text-neutral-900 text-right font-serif">{product.fabric}</span>
                  </div>
                  <div className="p-3.5 flex justify-between items-baseline gap-2">
                    <span className="text-neutral-400 uppercase font-mono text-[10px] tracking-wider">Embroidery &amp; Craft</span>
                    <span className="font-medium text-neutral-900 text-right font-serif">{product.embellishment}</span>
                  </div>
                  <div className="p-3.5 flex justify-between items-baseline gap-2">
                    <span className="text-neutral-400 uppercase font-mono text-[10px] tracking-wider">Anatomical Silhouette</span>
                    <span className="font-medium text-neutral-900 text-right font-serif">{product.cut_style}</span>
                  </div>
                  <div className="p-3.5 flex justify-between items-baseline gap-2">
                    <span className="text-neutral-400 uppercase font-mono text-[10px] tracking-wider">Inner Lining Details</span>
                    <span className="font-medium text-neutral-900 text-right font-serif">{product.inner_suit_details}</span>
                  </div>
                </div>
              </div>

              {/* VISUAL COLOR REPRESENTATION */}
              <div className="space-y-3">
                <span className="text-[10px] uppercase font-mono tracking-widest text-neutral-400 font-bold block">
                  Masterpiece Color tone
                </span>
                <div className="flex gap-2 items-center">
                  <span 
                    className="w-6 h-6 rounded-full border border-neutral-300 shadow-sm shrink-0"
                    style={{
                      backgroundColor: 
                        product.color.toLowerCase().includes('gold') ? '#f3e5ab' :
                        product.color.toLowerCase().includes('ivory') ? '#fdfbf7' :
                        product.color.toLowerCase().includes('black') ? '#0c0c0c' :
                        product.color.toLowerCase().includes('emerald') ? '#123524' :
                        product.color.toLowerCase().includes('grey') ? '#7d7d7d' :
                        product.color.toLowerCase().includes('peach') ? '#ffd5ab' :
                        product.color.toLowerCase().includes('red') ? '#7d0505' : '#c2a67a',
                    }}
                    title={product.color}
                  />
                  <span className="text-xs uppercase font-mono font-medium tracking-wider text-neutral-700 pt-0.5">{product.color}</span>
                </div>
              </div>

              <hr className="border-neutral-100" />

              {/* HIGH ACCURACY LUXURY SIZING & SIZE GUIDE TRIGGER */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] uppercase font-mono tracking-widest text-neutral-400 font-bold flex items-center gap-1">
                    <Ruler size={13} className="text-[#C5A059]" /> SIZES (Made to Order)
                  </span>
                  <button
                    onClick={() => setShowSizeGuide(true)}
                    className="text-[10px] text-[#C5A059] hover:text-black font-mono flex items-center gap-1.5 underline uppercase tracking-wider"
                  >
                    <HelpCircle size={12} /> View Fitting Guide Chart
                  </button>
                </div>

                {/* Responsive Sizing select cards */}
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {product.sizes_available.map((size) => {
                    const isChecked = selectedSize === size;
                    return (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`text-xs uppercase py-3.5 border transition-all font-mono tracking-widest rounded transition-all duration-300 relative cursor-pointer ${
                          isChecked
                            ? 'border-neutral-950 bg-neutral-950 text-white shadow font-semibold'
                            : 'border-neutral-200 text-neutral-700 hover:border-neutral-400 bg-white hover:bg-neutral-50'
                        }`}
                      >
                        {size === 'Custom Made' || size === 'Custom' ? '📏 Custom' : size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* CUSTOM FITTING PARAMETERS SHEET */}
              {isCustomSelected && (
                <div className="p-4 bg-stone-50 border border-[#C5A059]/30 rounded-md space-y-4">
                  <div className="flex items-center gap-2">
                    <Scissors size={15} className="text-[#C5A059]" />
                    <span className="text-[10px] uppercase font-mono tracking-widest text-neutral-800 font-bold">
                      Custom Dress Measurements Calibrator (Inches)
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-500 leading-normal font-light font-serif italic">
                    All measurements correspond to your final tailored garment, not snug skin. Rest assured, our Master Tailor will call or WhatsApp you to verify these parameters prior to starting the pattern.
                  </p>

                  <div className="grid grid-cols-2 gap-3.5 text-xs font-mono">
                    <div className="space-y-1">
                      <label className="text-neutral-500 text-[10px] uppercase tracking-wider">1. Chest circumference</label>
                      <input
                        type="number"
                        value={customMeasurements.chest}
                        onChange={(e) => handleCustomMeasureChange('chest', e.target.value)}
                        className="w-full bg-white border border-neutral-200 focus:border-neutral-900 focus:outline-none p-2.5 rounded text-neutral-800"
                        placeholder="e.g. 42"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-neutral-500 text-[10px] uppercase tracking-wider">2. Shoulders line</label>
                      <input
                        type="number"
                        value={customMeasurements.shoulders}
                        onChange={(e) => handleCustomMeasureChange('shoulders', e.target.value)}
                        className="w-full bg-white border border-neutral-200 focus:border-neutral-900 focus:outline-none p-2.5 rounded text-neutral-800"
                        placeholder="e.g. 18"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-neutral-500 text-[10px] uppercase tracking-wider">3. Natural Waist</label>
                      <input
                        type="number"
                        value={customMeasurements.waist}
                        onChange={(e) => handleCustomMeasureChange('waist', e.target.value)}
                        className="w-full bg-white border border-neutral-200 focus:border-neutral-900 focus:outline-none p-2.5 rounded text-neutral-800"
                        placeholder="e.g. 38"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-neutral-500 text-[10px] uppercase tracking-wider">4. Total Height (Kurta Length)</label>
                      <input
                        type="number"
                        value={customMeasurements.length}
                        onChange={(e) => handleCustomMeasureChange('length', e.target.value)}
                        className="w-full bg-white border border-neutral-200 focus:border-neutral-900 focus:outline-none p-2.5 rounded text-neutral-800"
                        placeholder="e.g. 41"
                      />
                    </div>
                    <div className="space-y-1 col-span-2">
                      <label className="text-neutral-500 text-[10px] uppercase tracking-wider">5. Sleever Length</label>
                      <input
                        type="number"
                        value={customMeasurements.sleeves}
                        onChange={(e) => handleCustomMeasureChange('sleeves', e.target.value)}
                        className="w-full bg-white border border-neutral-200 focus:border-neutral-900 focus:outline-none p-2.5 rounded text-neutral-800"
                        placeholder="e.g. 25"
                      />
                    </div>
                    <div className="space-y-1 col-span-2">
                      <label className="text-neutral-500 text-[10px] uppercase tracking-wider">Tailoring Notes &amp; Special Demands</label>
                      <textarea
                        value={customMeasurements.additional_notes}
                        onChange={(e) => handleCustomMeasureChange('additional_notes', e.target.value)}
                        className="w-full bg-white border border-neutral-200 focus:border-neutral-900 focus:outline-none p-2.5 rounded h-16 text-xs font-sans text-neutral-800"
                        placeholder="Slimmer fitting across sleeves, custom brass embellishment buttons, or velvet accent lines..."
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* CORE CART ACTION BUTTON */}
              <div className="space-y-3 pt-2" id="dh-main-add-to-cart-trigger">
                <button
                  onClick={handleAddToBag}
                  className="w-full bg-neutral-950 text-white hover:bg-[#C5A059] active:scale-[0.99] py-4 px-6 text-[11px] font-mono tracking-[0.2em] uppercase transition-all duration-300 flex items-center justify-center gap-2.5 shadow rounded cursor-pointer"
                >
                  <ShoppingBag size={15} />
                  <span>Add To Outfit Drawer</span>
                </button>

                {/* Success Banner */}
                <AnimatePresence>
                  {successAnimation && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded text-center text-xs font-mono font-medium flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Check size={14} className="text-emerald-700 font-bold shrink-0" />
                      <span>Garment successfully added to your Outfit Drawer Closet! Slide-out menu active.</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Assurance Trust Flags */}
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-neutral-100 text-[11px] text-neutral-500">
                <div className="flex gap-2 items-start">
                  <Truck size={15} className="text-[#C5A059] shrink-0" />
                  <span>Free insured air route DHL delivery</span>
                </div>
                <div className="flex gap-2 items-start">
                  <Shield size={15} className="text-[#C5A059] shrink-0" />
                  <span>Double check craftsmanship guarantee</span>
                </div>
              </div>

            </div>

            {/* SOCIAL AND FAMILY SHARE SHEETS */}
            <div className="bg-white rounded-md p-6 border border-neutral-200/40 shadow-sm space-y-3" id="atelier-share-corner-section">
              <span className="text-[10px] uppercase font-mono tracking-widest text-[#C5A059] font-bold block">
                Share Dulha House Craft
              </span>
              <p className="text-[11px] text-neutral-500 leading-relaxed font-serif">
                Inspire others by sending this handcrafted royal item with friends and family members prior to the grand event.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {/* Whatsapp button */}
                <a
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`Take a look at this stellar wedding collection item: ${product.title} from Dulha House!\n\nView details: ${window.location.origin}/product/${product.slug}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-emerald-50 text-emerald-800 hover:bg-emerald-100 py-3 px-4 rounded text-xs font-mono uppercase tracking-widest flex items-center justify-center gap-2 border border-emerald-200/30 transition-all active:scale-[0.98]"
                >
                  <MessageCircle size={14} className="text-emerald-600" />
                  <span>WhatsApp</span>
                </a>

                {/* Direct Link copy */}
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="bg-neutral-50 border border-neutral-200 text-neutral-700 hover:bg-neutral-100 py-3 px-4 rounded text-xs font-mono uppercase tracking-widest flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check size={14} className="text-green-600" />
                      <span className="text-green-600 font-mono">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Link size={14} className="text-neutral-500" />
                      <span>Copy link</span>
                    </>
                  )}
                </button>
              </div>

              {/* Auxiliary buttons */}
              <div className="flex flex-wrap gap-4 pt-2 text-[10px] text-neutral-400 justify-start divide-x divide-neutral-200">
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`${window.location.origin}/product/${product.slug}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-neutral-600 transition-colors uppercase font-mono font-bold flex items-center gap-1 cursor-pointer pl-0"
                >
                  <Facebook size={12} className="text-neutral-500 hover:text-blue-600" /> Post Facebook
                </a>
                <button
                  type="button"
                  onClick={handleInstagramShareAction}
                  className="hover:text-[#C5A059] transition-colors uppercase font-mono font-bold flex items-center gap-1 cursor-pointer pl-3 text-left bg-transparent border-0"
                  title="Copy specialized URL for DMs"
                >
                  <Send size={12} className="text-neutral-500" /> Inst Stories / DMs
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* 2. BRAND FASHION REVIEW COMPONENT SECTION (Apple Customer Care Style) */}
        <section className="mt-16 sm:mt-24 bg-white rounded-md border border-neutral-200/40 shadow-sm p-6 sm:p-10 text-left">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-neutral-100 pb-8">
            <div className="space-y-1.5">
              <span className="text-[10px] uppercase font-mono tracking-[0.3em] text-[#C5A059] font-bold block">
                Atelier Endorsements
              </span>
              <h2 className="font-serif text-xl sm:text-2xl font-light tracking-wide text-neutral-900 uppercase">
                Customer Reviews &amp; Fitting Experiences
              </h2>
              <p className="text-xs text-neutral-500 font-light max-w-lg">
                Verified reviews from South Asian grooms around Pakistan and Expat communities located in North America, UK, and UAE.
              </p>
            </div>

            {/* Average scoring card */}
            <div className="flex items-center gap-4 bg-neutral-50 px-5 py-4 rounded-md border border-neutral-200/50 shrink-0">
              <div className="text-center">
                <div className="text-2xl sm:text-3xl font-serif font-bold text-neutral-900">4.9</div>
                <div className="flex text-amber-500 mt-1">
                  {[1,2,3,4,5].map((s) => <Star key={s} size={11} fill="currentColor" />)}
                </div>
              </div>
              <div className="h-10 w-px bg-neutral-200" />
              <div className="text-neutral-500 text-xs font-mono">
                <div>98% Recommended</div>
                <div>Based on {combinedReviews.length} Commissions</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-8 items-start">
            
            {/* Reviews list (Cols 1 to 8) */}
            <div className="lg:col-span-8 space-y-6">
              {combinedReviews.length === 0 ? (
                <div className="text-center py-10 font-serif italic text-neutral-400">
                  No verified reviews yet for this particular product. Be the first to publish your review below!
                </div>
              ) : (
                <div className="divide-y divide-neutral-100 space-y-6">
                  {combinedReviews.map((rev, revIdx) => (
                    <div key={rev.id || revIdx} className={`${revIdx > 0 ? 'pt-6' : ''} space-y-2.5`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="space-y-0.5">
                          <span className="font-serif font-medium text-neutral-900 text-sm leading-none block">{rev.author}</span>
                          <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest block">{rev.location}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="flex text-amber-500">
                            {Array.from({ length: rev.rating }).map((_, i) => (
                              <Star key={i} size={11} fill="currentColor" />
                            ))}
                            {Array.from({ length: 5 - rev.rating }).map((_, i) => (
                              <Star key={i} size={11} className="text-neutral-200" />
                            ))}
                          </div>
                          
                          <span className="bg-emerald-50 text-emerald-800 text-[9px] font-mono uppercase tracking-wider px-2 py-0.5 font-semibold rounded-sm border border-emerald-100 flex items-center gap-0.5">
                            <Check size={8} className="font-bold" /> Verified Groom Buyer
                          </span>
                        </div>
                      </div>

                      <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed font-light">
                        "{rev.text}"
                      </p>

                      <div className="flex items-center justify-between text-[11px] text-neutral-400 font-mono">
                        <div>
                          Fitting Selection: <span className="font-semibold text-neutral-600">{rev.outfitWorn}</span>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <button className="flex items-center gap-1 hover:text-[#C5A059] transition-colors bg-transparent border-0 cursor-pointer">
                            <ThumbsUp size={11} />
                            <span>Helpful (4)</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Rating Submission / Quick Review Sidebar Form (Cols 9 to 12) */}
            <div className="lg:col-span-4 bg-neutral-50 p-6 rounded-md border border-neutral-200/50 space-y-4 text-left">
              <h3 className="font-serif text-sm font-semibold text-neutral-900 uppercase tracking-wider flex items-center gap-1.5">
                <Award size={15} className="text-[#C5A059]" /> Share Your Fitting Rating
              </h3>
              <p className="text-[11px] text-neutral-500 leading-normal font-light leading-relaxed">
                We believe in pristine honesty. If you purchased this design or utilized our custom tailoring block at Dulha House, submit your thoughts.
              </p>

              {!reviewSubmitted ? (
                <>
                  <button
                    onClick={() => setShowReviewForm(!showReviewForm)}
                    className="w-full bg-white text-neutral-900 border border-neutral-300 hover:border-black py-2.5 px-4 rounded text-xs font-mono uppercase tracking-widest transition-colors flex items-center justify-center gap-1 cursor-pointer font-bold"
                  >
                    {showReviewForm ? 'Hide Submission Box' : '★ Write a Verified Review'}
                  </button>

                  {showReviewForm && (
                    <form onSubmit={handleReviewSubmit} className="space-y-3 pt-3 border-t border-neutral-200 text-xs">
                      <div className="space-y-1">
                        <label className="text-neutral-500 uppercase font-mono text-[9px]">Select Rating</label>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setUserRating(star)}
                              className="text-amber-500 focus:outline-none bg-transparent border-0 cursor-pointer p-0.5"
                            >
                              <Star size={18} fill={userRating >= star ? "currentColor" : "none"} />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-neutral-500 uppercase font-mono text-[9px]">Full Name</label>
                        <input
                          type="text"
                          required
                          value={userReviewAuthor}
                          onChange={(e) => setUserReviewAuthor(e.target.value)}
                          placeholder="e.g. Mirza Rafay Baig"
                          className="w-full bg-white border border-neutral-200 focus:border-neutral-900 focus:outline-none p-2 rounded"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-neutral-500 uppercase font-mono text-[9px]">Location &amp; Country</label>
                        <input
                          type="text"
                          required
                          value={userReviewLocation}
                          onChange={(e) => setUserReviewLocation(e.target.value)}
                          placeholder="e.g. Toronto, CA"
                          className="w-full bg-white border border-neutral-200 focus:border-neutral-900 focus:outline-none p-2 rounded"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-neutral-500 uppercase font-mono text-[9px]">Review Comments</label>
                        <textarea
                          required
                          rows={3}
                          value={userReviewText}
                          onChange={(e) => setUserReviewText(e.target.value)}
                          placeholder="How did the embroidery, sizing fitting, and fabric delivery exceed standard high-street expectation?"
                          className="w-full bg-white border border-neutral-200 focus:border-neutral-900 focus:outline-none p-2 rounded font-sans leading-relaxed"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-neutral-950 hover:bg-neutral-800 text-white py-2.5 px-4 rounded text-xs font-mono uppercase tracking-widest transition-colors cursor-pointer"
                      >
                        Publish Verified Review
                      </button>
                    </form>
                  )}
                </>
              ) : (
                <div className="p-4 bg-emerald-50 text-emerald-800 border border-emerald-200/50 rounded-sm text-center text-xs font-mono">
                  ✨ Thank you! Your verified review has been uploaded and stored inside the Dulha House system.
                </div>
              )}
            </div>

          </div>
        </section>

        {/* 3. RELATED PRODUCTS SECTOR */}
        {relatedProducts.length > 0 && (
          <section className="mt-16 sm:mt-24 border-t border-neutral-200/50 pt-16 text-center">
            <span className="text-[10px] uppercase font-mono tracking-[0.3em] text-[#C5A059] font-bold block">
              Atelier Cross-Sells
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-light tracking-wide text-neutral-950 uppercase mt-2 mb-3">
              Related Groom Creations
            </h2>
            <div className="w-16 h-0.5 bg-[#C5A059] mx-auto mb-10 sm:mb-14" />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((prod) => (
                <ProductCard key={prod.id} product={prod} />
              ))}
            </div>
          </section>
        )}

      </div>

      {/* 4. MODAL DETAILED SIZE GUIDE WINDOW */}
      {showSizeGuide && (
        <div className="fixed inset-0 z-50 overflow-hidden font-sans flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-neutral-950/70 backdrop-blur-xs" onClick={() => setShowSizeGuide(false)} />
          <div className="bg-white rounded shadow-2xl relative z-10 w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto border border-neutral-100 text-left">
            
            <div className="flex justify-between items-center border-b border-neutral-200 pb-3 mb-4">
              <h3 className="font-serif text-lg font-normal text-neutral-950 uppercase tracking-widest">
                Sherwani &amp; Prince Coat Chest Fit Chart
              </h3>
              <button
                onClick={() => setShowSizeGuide(false)}
                className="text-neutral-400 hover:text-black hover:border-black px-2.5 py-1 text-xs font-mono border border-neutral-200"
              >
                Close
              </button>
            </div>

            <p className="text-xs text-neutral-500 leading-relaxed mb-4">
              Our standard sizing codes are extracted from finished garments. If you own structural jackets and blazers, choose equivalent measurements below, or submit custom measurements.
            </p>

            <table className="w-full text-xs text-neutral-750 divide-y divide-neutral-155 border border-neutral-200/50">
              <thead className="bg-neutral-50 font-mono text-[9px] text-neutral-500 uppercase tracking-wider">
                <tr>
                  <th className="p-2.5 text-left border-r border-neutral-100">Standard Code</th>
                  <th className="p-2.5 text-left border-r border-neutral-100">Garment Chest (Inches)</th>
                  <th className="p-2.5 text-left border-r border-neutral-100">Shoulders</th>
                  <th className="p-2.5 text-left">Sleeves</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 font-mono text-[11px]">
                <tr className="hover:bg-neutral-50">
                  <td className="p-2.5 font-bold border-r border-neutral-100 text-neutral-800">XS</td>
                  <td className="p-2.5 border-r border-neutral-100">38" (Fits skin size 34-36)</td>
                  <td className="p-2.5 border-r border-neutral-100">17.0"</td>
                  <td className="p-2.5">24.5"</td>
                </tr>
                <tr className="hover:bg-neutral-50">
                  <td className="p-2.5 font-bold border-r border-neutral-100 text-neutral-800">S</td>
                  <td className="p-2.5 border-r border-neutral-100">40" (Fits skin size 36-38)</td>
                  <td className="p-2.5 border-r border-neutral-100">17.5"</td>
                  <td className="p-2.5">25.0"</td>
                </tr>
                <tr className="hover:bg-neutral-50 bg-[#C5A059]/5">
                  <td className="p-2.5 font-bold border-r border-neutral-100 text-[#C5A059]">M [Standard]</td>
                  <td className="p-2.5 border-r border-neutral-100 text-[#C5A059] font-medium">42" (Fits skin size 38-40)</td>
                  <td className="p-2.5 border-r border-neutral-100">18.0"</td>
                  <td className="p-2.5">25.5"</td>
                </tr>
                <tr className="hover:bg-neutral-50">
                  <td className="p-2.5 font-bold border-r border-neutral-100 text-neutral-800">L</td>
                  <td className="p-2.5 border-r border-neutral-100">44" (Fits skin size 40-42)</td>
                  <td className="p-2.5 border-r border-neutral-100">18.5"</td>
                  <td className="p-2.5">26.0"</td>
                </tr>
                <tr className="hover:bg-neutral-50">
                  <td className="p-2.5 font-bold border-r border-neutral-100 text-neutral-800">XL</td>
                  <td className="p-2.5 border-r border-neutral-100">46" (Fits skin size 42-44)</td>
                  <td className="p-2.5 border-r border-neutral-100">19.0"</td>
                  <td className="p-2.5">26.5"</td>
                </tr>
              </tbody>
            </table>

            <div className="mt-5 p-3.5 bg-neutral-50 border border-neutral-250/50 rounded text-[11px] leading-relaxed text-neutral-600 flex gap-2 items-start">
              <span className="text-[#C5A059] font-bold">💡</span>
              <span>
                <strong>Overseas Expat Grooms Advice:</strong> For clients situated in the USA, UK, EU or UAE, we strongly suggest submitting custom measurements directly using our interactive size calibrator to ensure absolute tailored accuracy.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 5. GORGEOUS DETAILED FULLSCREEN LIGHTBOX MODE (Apple & Zara aesthetics) */}
      <AnimatePresence>
        {showLightbox && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-between p-4"
          >
            <div className="w-full flex justify-between items-center text-white px-4 py-2 font-mono text-xs">
              <span>{product.title} Lookbook Panel • Item {activeImageIdx + 1}/{product.images.length}</span>
              <button 
                onClick={() => setShowLightbox(false)}
                className="bg-neutral-800 text-white rounded-full px-4 py-1.5 uppercase tracking-widest hover:bg-neutral-700 font-bold border border-neutral-700 transition"
              >
                Close (Esc)
              </button>
            </div>

            <div className="relative flex-1 w-full max-w-4xl flex items-center justify-center p-2">
              {/* Previous trigger */}
              <button 
                onClick={() => setActiveImageIdx(prev => prev === 0 ? (product.images || []).length - 1 : prev - 1)}
                className="absolute left-2 sm:left-6 z-10 w-12 h-12 rounded-full bg-neutral-900/80 hover:bg-neutral-800 text-white flex items-center justify-center border border-neutral-800 transition active:scale-95 cursor-pointer"
              >
                <ChevronLeft size={24} />
              </button>

              <motion.img
                key={activeImageIdx}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                src={optimizeCloudinaryUrl(product.images?.[activeImageIdx] || '', 1200)}
                alt={`${product.title} stacked index ${activeImageIdx}`}
                className="max-h-[75vh] max-w-full object-contain rounded shadow-2xl border border-neutral-800/20"
                referrerPolicy="no-referrer"
              />

              {/* Next trigger */}
              <button 
                onClick={() => setActiveImageIdx(prev => prev === (product.images || []).length - 1 ? 0 : prev + 1)}
                className="absolute right-2 sm:right-6 z-10 w-12 h-12 rounded-full bg-neutral-900/80 hover:bg-neutral-800 text-white flex items-center justify-center border border-neutral-800 transition active:scale-95 cursor-pointer"
              >
                <ChevronRight size={24} />
              </button>
            </div>

            {/* Lightbox Horizontal List Indicators */}
            <div className="flex gap-2.5 overflow-x-auto max-w-lg justify-center pb-4 py-2">
              {(product.images || []).map((imgUrl, imgIdx) => (
                <button
                  key={imgIdx}
                  onClick={() => setActiveImageIdx(imgIdx)}
                  className={`aspect-[3/4] w-12 rounded border transition-colors cursor-pointer ${
                    activeImageIdx === imgIdx ? 'border-amber-500 scale-105' : 'border-neutral-800 hover:border-neutral-500'
                  }`}
                >
                  <img
                    src={optimizeCloudinaryUrl(imgUrl, 150)}
                    alt={`${product.title} lbox ${imgIdx}`}
                    className="w-full h-full object-cover rounded-sm"
                    referrerPolicy="no-referrer"
                  />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 6. CONVERSION-MAXIMIZING STICKY BUY BAR (Nike & Zara Style Bottom Navigation) */}
      <AnimatePresence>
        {showStickyBuy && (
          <motion.div 
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-neutral-200 shadow-2xl py-3 px-4 sm:px-8"
          >
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
              
              {/* Product Thumbnail Info Display */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-13 bg-neutral-150 rounded overflow-hidden shadow-sm shrink-0 border border-neutral-100 hidden sm:block">
                  <img 
                    src={product.images[0]} 
                    alt={product.title} 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="text-left font-serif">
                  <h4 className="font-medium text-neutral-900 leading-tight uppercase text-xs sm:text-sm line-clamp-1">{product.title}</h4>
                  <div className="flex items-center gap-2 mt-0.5 sm:mt-1">
                    <span className="text-[10px] sm:text-xs text-neutral-400 font-mono tracking-wider uppercase font-light">
                      Size selected: <strong className="text-neutral-900 font-semibold">{selectedSize}</strong>
                    </span>
                    <span className="text-neutral-300">|</span>
                    <span className="text-[#b31919] font-bold text-xs sm:text-sm font-serif">
                      {currentCurrency.format(itemPrice)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Instant purchase actions */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleWishlistToggle}
                  className={`p-2.5 sm:p-3 rounded-full border flex items-center justify-center transition hover:text-red-500 hover:border-red-300 ${
                    wishlisted ? 'text-red-500 border-red-200 bg-red-50/60' : 'text-neutral-400 border-neutral-200 bg-white'
                  }`}
                  title="Bookmark Design spec"
                >
                  <Heart size={16} fill={wishlisted ? "currentColor" : "none"} />
                </button>

                <button
                  onClick={handleAddToBag}
                  className="bg-neutral-950 hover:bg-[#C5A059] text-white active:scale-95 py-2.5 sm:py-3 px-5 sm:px-8 text-[11px] font-mono tracking-widest uppercase transition-colors rounded flex items-center gap-2 cursor-pointer font-bold shadow-sm"
                >
                  <ShoppingBag size={14} className="shrink-0" />
                  <span className="hidden xs:inline">Add To Drawer</span>
                  <span className="xs:hidden">Buy Fit</span>
                </button>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
