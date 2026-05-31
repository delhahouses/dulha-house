import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronRight, 
  ChevronLeft, 
  ArrowRight, 
  Video, 
  ShieldCheck, 
  Truck, 
  Sparkles, 
  MessageSquare, 
  Play, 
  Pause, 
  Volume2, 
  VolumeX,
  Instagram,
  Compass,
  CheckCircle,
  Scissors,
  Users,
  Award
} from 'lucide-react';

export const HomeView: React.FC = () => {
  const { navigateTo, products, reviews, layout, categories } = useStore();
  const [activeReviewIndex, setActiveReviewIndex] = useState(0);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [activeShowcaseTab, setActiveShowcaseTab] = useState<'bestseller' | 'new-in'>('bestseller');

  // Cinematic Video state
  const [heroMode, setHeroMode] = useState<'cinematic' | 'lookbook'>('cinematic');
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const heroSlides = layout.heroSlides || [];

  // Slide loop timer
  useEffect(() => {
    if (heroSlides.length === 0 || heroMode !== 'lookbook') return;
    const slideTimer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(slideTimer);
  }, [heroSlides.length, heroMode]);

  const handleNextSlide = () => {
    if (heroSlides.length === 0) return;
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  };

  const handlePrevSlide = () => {
    if (heroSlides.length === 0) return;
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const handleNextReview = () => {
    if (reviews.length === 0) return;
    setActiveReviewIndex((prev) => (prev + 1) % reviews.length);
  };

  const handlePrevReview = () => {
    if (reviews.length === 0) return;
    setActiveReviewIndex((prev) => (prev - 1 + reviews.length) % reviews.length);
  };

  const toggleVideoPlay = () => {
    if (!videoRef.current) return;
    if (isVideoPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch((err) => console.log('Video autoplay blocked:', err));
    }
    setIsVideoPlaying(!isVideoPlaying);
  };

  const toggleVideoMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isVideoMuted;
    setIsVideoMuted(!isVideoMuted);
  };

  const featuredBestSellers = (products || []).filter((p) => p.best_selling).slice(0, 4);
  const newArrivals = (products || []).filter((p) => p.is_new).slice(0, 4);

  const valueProps = [
    {
      icon: <Scissors className="text-[#C5A059] w-6 h-6 shrink-0 stroke-[1.25]" />,
      title: 'Heritage Master Drafting',
      description: 'Handpinned raw silk backbones, rich tilla wires, and micro-velvets mapped to customized silhouette drafts.',
    },
    {
      icon: <Truck className="text-[#C5A059] w-6 h-6 shrink-0 stroke-[1.25]" />,
      title: 'Global Express Security',
      description: 'Sealed bespoke suits dispatched worldwide via DHL Express with protective canvas carry guards.',
    },
    {
      icon: <Video className="text-[#C5A059] w-6 h-6 shrink-0 stroke-[1.25]" />,
      title: 'Interactive Sizing Session',
      description: 'Initiate personal live video fitting coordinate drafts direct with Mr. Faizan or Dawood Bhai inside Mall Road.',
    },
  ];

  // Instagram gallery assets with high fashion South Asian groom details
  const fallbackLooks = [
    {
      img: 'https://images.unsplash.com/photo-1597113366853-fc192075a46f?auto=format&fit=crop&q=80&w=600',
      tag: '#SultaniHeritage',
      desc: 'Pure Raw Silk Ivory Sherwani adorned with intricate tilla embroideries.'
    },
    {
      img: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&q=80&w=600',
      tag: '#ArtisanAtelier',
      desc: 'Precision zardozi kora dabka hand wirework detailing by Naqi Arcade tailors.'
    },
    {
      img: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=600',
      tag: '#GroomCollective',
      desc: 'Golden brocades and premium Banarasi wedding fabrics layering.'
    },
    {
      img: 'https://images.unsplash.com/photo-1524294078988-0f341cd50676?auto=format&fit=crop&q=80&w=600',
      tag: '#DulhaDiaries',
      desc: 'Rows of premium drapes ready for final wedding-eve steam and DHL seals.'
    },
    {
      img: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&q=80&w=600',
      tag: '#RoyalWaistcoat',
      desc: 'Fine custom brass buttons curated for luxury waistcoats.'
    },
    {
      img: 'https://images.unsplash.com/photo-1607190074257-dd4b7af0309f?auto=format&fit=crop&q=80&w=600',
      tag: '#MallRoadCustom',
      desc: 'Timeless luxury wedding footwear and dapper accessories sync.'
    }
  ];

  const instagramLooks = (layout?.instagramLooks && layout.instagramLooks.length > 0) 
    ? layout.instagramLooks 
    : fallbackLooks;

  return (
    <div className="bg-[#FFFFFF] min-h-screen text-neutral-800 flex flex-col font-sans overflow-x-hidden selection:bg-[#f0e6d2] selection:text-neutral-950" id="dh-home-view">
      
      {/* 1. Luxurious Hero Stage */}
      <section className="relative w-full h-[75vh] md:h-[90vh] lg:h-screen overflow-hidden bg-neutral-950">
        
        {/* Toggle Mode Control - Elegant minimalist pill top center */}
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-40 bg-black/40 backdrop-blur-md border border-white/15 px-1 pb-1 pt-1.5 rounded-full flex gap-1.5 sm:gap-2 justify-center items-center">
          <button
            onClick={() => {
              setHeroMode('cinematic');
              setTimeout(() => {
                if (videoRef.current) {
                  videoRef.current.play().catch(e => console.log('Video play error:', e));
                  setIsVideoPlaying(true);
                }
              }, 100);
            }}
            className={`text-[9px] font-mono tracking-widest font-bold uppercase transition-all px-4 py-1.5 rounded-full cursor-pointer ${
              heroMode === 'cinematic' 
                ? 'bg-[#C5A059] text-white shadow-md' 
                : 'text-neutral-400 hover:text-white bg-transparent'
            }`}
          >
            Cinematic Loop
          </button>
          <button
            onClick={() => setHeroMode('lookbook')}
            className={`text-[9px] font-mono tracking-widest font-bold uppercase transition-all px-4 py-1.5 rounded-full cursor-pointer ${
              heroMode === 'lookbook' 
                ? 'bg-[#C5A059] text-white shadow-md' 
                : 'text-neutral-400 hover:text-white bg-transparent'
            }`}
          >
            Photo Lookbook
          </button>
        </div>

        {/* Dynamic Canvas Background Elements */}
        {heroMode === 'cinematic' ? (
          <div className="absolute inset-0 w-full h-full transition-all duration-1000 ease-in-out">
            <div className="absolute inset-0 bg-radial-gradient from-transparent to-neutral-950/70 z-10" />
            <div className="absolute inset-0 bg-neutral-950/35 z-10" />
            
            <video
              ref={videoRef}
              src="https://player.vimeo.com/external/435133283.sd.mp4?s=d02afca14fdb5faaa9ca4008985dbdec03bc76cb&profile_id=165&oauth2_token_id=57447761"
              autoPlay
              loop
              muted={isVideoMuted}
              playsInline
              className="w-full h-full object-cover scale-[1.03]"
            />

            {/* Micro Video Controls Drawer in right margin */}
            <div className="absolute bottom-10 right-8 z-30 flex items-center gap-2">
              <button
                onClick={toggleVideoPlay}
                className="w-9 h-9 border border-white/20 hover:border-white/60 bg-black/35 backdrop-blur-xs text-white rounded-full flex items-center justify-center transition-all cursor-pointer hover:scale-105"
                title={isVideoPlaying ? "Pause Atelier Film" : "Play Atelier Film"}
              >
                {isVideoPlaying ? <Pause size={13} /> : <Play size={13} className="ml-0.5" />}
              </button>
              <button
                onClick={toggleVideoMute}
                className="w-9 h-9 border border-white/20 hover:border-white/60 bg-black/35 backdrop-blur-xs text-white rounded-full flex items-center justify-center transition-all cursor-pointer hover:scale-105"
                title={isVideoMuted ? "Unmute Silk Craft Audio" : "Mute audio"}
              >
                {isVideoMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
              </button>
            </div>
          </div>
        ) : (
          <div className="absolute inset-0 w-full h-full">
            {heroSlides.map((slide, index) => (
              <div
                key={index}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                  index === currentSlide ? 'opacity-100 scale-100' : 'opacity-0 scale-102 pointer-events-none'
                }`}
              >
                <div className="absolute inset-0 bg-black/45 z-10" />
                <img
                  src={slide.image}
                  alt={slide.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            ))}

            {/* Slider Navigation arrows */}
            <button
              onClick={handlePrevSlide}
              className="absolute left-6 top-1/2 -translate-y-1/2 z-30 w-11 h-11 border border-white/10 text-white hover:text-white hover:border-[#C5A059] bg-black/10 hover:bg-[#C5A059]/10 rounded-full transition-all flex items-center justify-center cursor-pointer"
              aria-label="Previous Slide"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={handleNextSlide}
              className="absolute right-6 top-1/2 -translate-y-1/2 z-30 w-11 h-11 border border-white/10 text-white hover:text-white hover:border-[#C5A059] bg-black/10 hover:bg-[#C5A059]/10 rounded-full transition-all flex items-center justify-center cursor-pointer"
              aria-label="Next Slide"
            >
              <ChevronRight size={18} />
            </button>

            {/* Lookbook Slides Dot Indicators */}
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-30 flex gap-2">
              {heroSlides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentSlide(i)}
                  className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                    i === currentSlide ? 'bg-[#C5A059] w-7' : 'bg-white/40'
                  }`}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          </div>
        )}

        {/* Central Overlay Text Elements */}
        <div className="absolute inset-0 z-20 flex flex-col justify-end lg:justify-center items-start px-6 sm:px-12 lg:px-24 pb-16 lg:pb-0 text-left">
          <div className="max-w-4xl space-y-4">
            
            {/* Slide Down Tag */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1, ease: 'easeOut' }}
              className="inline-flex items-center gap-1.5"
            >
              <span className="w-2.5 h-[1.5px] bg-[#C5A059]"></span>
              <span className="text-[10px] sm:text-xs font-mono tracking-[0.4em] text-[#C5A059] uppercase font-bold">
                {heroMode === 'cinematic' 
                  ? 'THE ART OF SOUTH-ASIAN COUTURE' 
                  : (heroSlides[currentSlide]?.tag || 'THE GROOM COLLECTIVE')
                }
              </span>
            </motion.div>

            {/* Split Title Animation */}
            <motion.h1
              key={heroMode === 'cinematic' ? 'cinem' : `slide-${currentSlide}`}
              initial={{ opacity: 0, y: 35 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] as const }}
              className="font-serif text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-light text-white tracking-wide leading-tight sm:leading-none max-w-4xl"
            >
              {heroMode === 'cinematic' ? (
                <span>Centuries of Hand-Sewn <span className="text-[#C5A059] italic font-medium">Bespoke Royal Heritage</span></span>
              ) : (
                heroSlides[currentSlide]?.title
              )}
            </motion.h1>

            {/* Description Subtext */}
            <motion.p
              key={heroMode === 'cinematic' ? 'cinem-sub' : `slide-sub-${currentSlide}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.3 }}
              className="text-xs sm:text-sm lg:text-[15px] text-neutral-300 max-w-2xl leading-relaxed font-light font-serif pt-1"
            >
              {heroMode === 'cinematic' ? (
                "Step into premium Pakistani wedding luxury. Raw silks, micro-velvets, and Banarasi woven jackets intricately drafted inside the historic Naqi Arcade boutique block of Mall Road."
              ) : (
                heroSlides[currentSlide]?.subtitle
              )}
            </motion.p>
            
            {/* CTAs with glass-morphic expand bounds */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.45 }}
              className="pt-6 flex flex-wrap gap-4 items-center"
            >
              <button
                onClick={() => navigateTo('/new-in')}
                className="bg-[#C5A059] hover:bg-[#b08d4b] text-white font-serif tracking-[0.2em] text-[10px] sm:text-xs uppercase font-semibold py-4 px-9 shadow-lg hover:shadow-[#C5A059]/10 hover:-translate-y-0.5 transition-all duration-300 rounded-xs cursor-pointer"
              >
                Explore Lookbooks
              </button>
              <button
                onClick={() => navigateTo('/bespoke')}
                className="bg-transparent hover:bg-white/10 text-[#f4efe6] border border-white/25 hover:border-[#C5A059] font-serif tracking-[0.2em] text-[10px] sm:text-xs uppercase font-medium py-4 px-8 backdrop-blur-xs transition-all duration-300 rounded-xs cursor-pointer"
              >
                Bespoke Atelier Consultation
              </button>
            </motion.div>

          </div>
        </div>

        {/* Elegant bottom gradient fade wrapper */}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white to-transparent z-10 pointer-events-none" />
      </section>

      {/* 2. Brand Heritage Story: Modern Split Frame layout */}
      <section className="relative bg-white py-24 sm:py-32 border-b border-neutral-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-center">
            
            {/* Left Column: Traditional Craft details */}
            <motion.div 
              initial={{ opacity: 0, x: -35 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8 }}
              className="lg:col-span-5 space-y-6 text-left"
            >
              <div className="space-y-2">
                <span className="text-[10px] uppercase font-mono tracking-[0.35em] text-[#C5A059] font-bold block">
                  {layout.homeIntro?.estdTag || 'ESTD. IN SULTANI ARCADE'}
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-light text-neutral-950 tracking-wide leading-tight">
                  {layout.homeIntro?.title || 'Bespoke Tailors of Mall Road'}
                </h2>
                <div className="w-14 h-[1px] bg-[#C5A059] mt-3" />
              </div>

              <p className="font-serif text-sm text-neutral-600 leading-relaxed italic pr-4">
                "{layout.homeIntro?.quote || 'Each stitch is an echo of South-Asian wedding legacy, carved from physical pattern templates and tailored with pure golden tilla wirecraft.'}"
              </p>

              <div className="space-y-4 text-xs font-serif text-neutral-500 leading-relaxed max-w-md">
                <p>
                  {layout.homeIntro?.paragraph1 || 'At Dulha House, we believe a wedding garment is more than fabric—it is heritage wreathed around individual shoulders. Inside our historical Sultani Arcade halls, master drapers draft every waistcoat, sherwani, and velvet ensemble under the personal direction of Mr. Faizan.'}
                </p>
                <p>
                  {layout.homeIntro?.paragraph2 || 'No client is too distant; our globally structured video-consultation framework guides brides and grooms through precision taping, live loom inspections, and DHL shipping security.'}
                </p>
              </div>

              {/* Dynamic Heritage Badges Row */}
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-neutral-100 max-w-sm">
                <div>
                  <span className="text-xl font-serif text-[#C5A059] font-light block">
                    {layout.homeIntro?.badge1Number || '100%'}
                  </span>
                  <span className="text-[9px] font-mono uppercase tracking-widest text-neutral-400 block font-bold">
                    {layout.homeIntro?.badge1Text || 'Pure Raw Silk'}
                  </span>
                </div>
                <div>
                  <span className="text-xl font-serif text-[#C5A059] font-light block">
                    {layout.homeIntro?.badge2Number || 'Bespoke'}
                  </span>
                  <span className="text-[9px] font-mono uppercase tracking-widest text-neutral-400 block font-bold">
                    {layout.homeIntro?.badge2Text || 'Virtual Calibration'}
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => navigateTo('/bespoke')}
                  className="inline-flex items-center gap-2 group text-[10px] font-mono uppercase tracking-widest font-bold text-neutral-800 hover:text-[#C5A059] transition-colors cursor-pointer"
                >
                  <span>{layout.homeIntro?.buttonText || 'Discover Our Workspace'}</span>
                  <ArrowRight size={12} className="group-hover:translate-x-1.5 transition-transform" />
                </button>
              </div>
            </motion.div>

            {/* Right Column: High Fashion Collage Frame */}
            <motion.div 
              initial={{ opacity: 0, x: 35 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.9 }}
              className="lg:col-span-7 grid grid-cols-12 gap-4 items-end relative"
            >
              <div className="absolute -inset-4 bg-[#FAF9F5] -z-10 rounded-sm scale-95 translate-x-4 translate-y-4" />
              
              {/* Primary large image */}
              <div className="col-span-8 overflow-hidden aspect-[4/5] bg-neutral-100 shadow-sm border border-neutral-150 relative group">
                <div className="absolute inset-0 bg-neutral-900/10 group-hover:bg-transparent transition-colors duration-500 z-10" />
                <img
                  src={layout.homeIntro?.image1 || 'https://images.unsplash.com/photo-1597113366853-fc192075a46f?auto=format&fit=crop&q=80&w=800'}
                  alt="Dulha House Atelier Workmanship"
                  className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-103"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Offset stacked detailed image */}
              <div className="col-span-4 space-y-4">
                <div className="overflow-hidden aspect-[1/1] bg-neutral-100 shadow-md border border-neutral-150 group">
                  <img
                    src={layout.homeIntro?.image2 || 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&q=80&w=400'}
                    alt="Embroiderer Hand Crafting"
                    className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="bg-[#151515] p-5 text-left border border-[#C5A059]/15">
                  <Sparkles className="text-[#C5A059] w-5 h-5 mb-2 stroke-[1.25]" />
                  <span className="text-[9px] font-mono uppercase tracking-widest text-[#C5A059] font-bold block mb-1">
                    {layout.homeIntro?.overlayBadgeText || 'Guaranteed Fit'}
                  </span>
                  <p className="text-[10px] font-serif text-neutral-400 leading-normal font-light">
                    {layout.homeIntro?.overlayBodyText || 'Every garment contains structural tailoring buffers to provide effortless alterations if requested.'}
                  </p>
                </div>
              </div>

            </motion.div>

          </div>
        </div>
      </section>

      {/* 3. Luxury Category Sections: Bento-inspired grid */}
      <section className="bg-[#FAF9F5] py-24 sm:py-32 border-b border-neutral-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          
          <div className="space-y-2 mb-14">
            <span className="text-[10px] uppercase font-mono tracking-[0.35em] text-[#C5A059] font-bold">
              THE BOUTIQUE COLLECTIONS
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-neutral-950 tracking-wide">
              Shop By Royal Groom Silhouette
            </h2>
            <div className="w-12 h-[1px] bg-[#C5A059] mx-auto mt-3" />
          </div>

          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 md:grid-cols-12 gap-6"
          >
            {categories.map((cat, idx) => {
              // Create asymmetric sizing style representing true luxury catalog bento
              let colSpan = "md:col-span-3";
              if (idx === 0) colSpan = "md:col-span-6"; // First category (e.g., Sherwani) gets primary stage size
              if (idx === 1) colSpan = "md:col-span-6"; // Second gets large

              return (
                <motion.div
                  key={idx}
                  variants={fadeInUpVariant}
                  onClick={() => navigateTo(cat.path || `/${cat.id}`)}
                  className={`group relative aspect-[4/3] md:aspect-auto md:h-[450px] overflow-hidden bg-neutral-950 cursor-pointer shadow-xs border border-neutral-200/40 rounded-xs ${colSpan}`}
                >
                  {/* Subtle dark layout layer */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent z-10 transition-colors duration-500 group-hover:via-black/20" />
                  
                  <img
                    src={cat.img || "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&q=80&w=700"}
                    alt={cat.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                  
                  {/* Label overlay structured nicely */}
                  <div className="absolute inset-0 z-20 p-8 flex flex-col justify-end items-start text-left">
                    <span className="text-[9px] font-mono tracking-widest text-[#C5A059] uppercase font-bold mb-1 block">
                      {cat.desc || 'Explore curation'}
                    </span>
                    <h3 className="font-serif text-2xl font-light text-white tracking-wide">
                      {cat.name}
                    </h3>
                    
                    <div className="h-0 group-hover:h-8 overflow-hidden opacity-0 group-hover:opacity-100 transition-all duration-300 mt-2 flex items-center justify-start">
                      <span className="text-white text-[10px] font-mono tracking-widest uppercase flex items-center gap-1.5 border-b border-white pb-0.5">
                        Browse collection <ArrowRight size={10} />
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

        </div>
      </section>

      {/* 4. Elegant Double-Stage Animated Showcase */}
      <section className="bg-white py-24 sm:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          
          <div className="space-y-4 mb-10">
            <span className="text-[10px] uppercase font-mono tracking-[0.35em] text-[#C5A059] font-bold block">
              CURATED GARMENTS
            </span>
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 max-w-xl mx-auto border-b border-neutral-100 pb-2">
              <button
                onClick={() => setActiveShowcaseTab('bestseller')}
                className={`pb-3 text-lg font-serif tracking-wide transition-all uppercase relative cursor-pointer ${
                  activeShowcaseTab === 'bestseller' ? 'text-neutral-950 font-medium' : 'text-neutral-400 hover:text-neutral-700'
                }`}
              >
                The Royal Best-sellers
                {activeShowcaseTab === 'bestseller' && (
                  <motion.div layoutId="showcaseLine" className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#C5A059]" />
                )}
              </button>
              <button
                onClick={() => setActiveShowcaseTab('new-in')}
                className={`pb-3 text-lg font-serif tracking-wide transition-all uppercase relative cursor-pointer ${
                  activeShowcaseTab === 'new-in' ? 'text-neutral-950 font-medium' : 'text-neutral-400 hover:text-neutral-700'
                }`}
              >
                Fresh New Arrivals
                {activeShowcaseTab === 'new-in' && (
                  <motion.div layoutId="showcaseLine" className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#C5A059]" />
                )}
              </button>
            </div>
          </div>

          {/* Catalog showcase container */}
          <div className="min-h-[400px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeShowcaseTab}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.5 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
              >
                {activeShowcaseTab === 'bestseller' ? (
                  featuredBestSellers.length > 0 ? (
                    featuredBestSellers.map((prod) => (
                      <ProductCard key={prod.id} product={prod} />
                    ))
                  ) : (
                    <div className="col-span-full py-16 text-neutral-400 text-xs font-serif italic text-center">
                      No featured best sellers assigned in database.
                    </div>
                  )
                ) : (
                  newArrivals.length > 0 ? (
                    newArrivals.map((prod) => (
                      <ProductCard key={prod.id} product={prod} />
                    ))
                  ) : (
                    <div className="col-span-full py-16 text-neutral-400 text-xs font-serif italic text-center">
                      No new arrivals assigned in database.
                    </div>
                  )
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Discover Catalog direct link */}
          <div className="mt-16 text-center">
            <button
              onClick={() => navigateTo('/new-in')}
              className="group inline-flex items-center gap-3 border border-[#C5A059]/40 text-[#C5A059] hover:bg-[#C5A059] hover:text-neutral-950 text-[10px] font-mono tracking-widest uppercase font-bold py-4 px-12 transition-all duration-300 rounded-xs cursor-pointer"
            >
              <span>Explore The Full Catalog</span>
              <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

        </div>
      </section>

      {/* 5. Luxury Grooms' Testimonials Stage */}
      <section className="bg-[#121212] text-white py-24 sm:py-32 relative overflow-hidden border-t border-b border-[#C5A059]/10" id="groom-review-slider">
        <div className="absolute inset-0 bg-[radial-gradient(#C5A059_0.4px,transparent_0.4px)] [background-size:24px_24px] opacity-10 pointer-events-none" />
        
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          
          <div className="space-y-2 mb-12">
            <MessageSquare className="text-[#C5A059] w-8 h-8 mx-auto stroke-[1.25] opacity-80" />
            <span className="text-[10px] uppercase font-mono tracking-[0.35em] text-[#C5A059] font-bold block pt-2">
              {layout.clientDiaryPage?.reviewTag || 'CLIENT DIARIES'}
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-white tracking-wide">
              Praise from Our Royal Grooms
            </h2>
            <div className="w-12 h-[1px] bg-[#C5A059] mx-auto mt-3" />
          </div>

          {/* Testimonial Active Display Block */}
          <div className="min-h-[260px] flex items-center justify-center">
            <AnimatePresence mode="wait">
              {reviews.length > 0 ? (
                <motion.div 
                  key={activeReviewIndex} 
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                  className="max-w-3xl text-center space-y-6"
                >
                  <p className="font-serif text-lg sm:text-2xl text-neutral-300 italic font-light leading-relaxed">
                    "{reviews[activeReviewIndex]?.text || (reviews[0] && reviews[0].text)}"
                  </p>
                  
                  <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                    <img
                      src={reviews[activeReviewIndex]?.image || (reviews[0] && reviews[0].image)}
                      alt={reviews[activeReviewIndex]?.author || (reviews[0] && reviews[0].author)}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-full object-cover border border-[#C5A059]/40 shadow-md grayscale-[10%]"
                    />
                    <div className="text-center sm:text-left">
                      <h4 className="font-serif font-bold text-base text-white tracking-wider">
                        {reviews[activeReviewIndex]?.author || (reviews[0] && reviews[0].author)}
                      </h4>
                      <span className="text-[10px] font-mono text-neutral-400 block uppercase tracking-widest mt-0.5">
                        {(reviews[activeReviewIndex]?.location || (reviews[0] && reviews[0].location))} • Fitted in {(reviews[activeReviewIndex]?.outfitWorn || (reviews[0] && reviews[0].outfitWorn))}
                      </span>
                      {(reviews[activeReviewIndex]?.staffMentioned || (reviews[0]?.staffMentioned)) && (
                        <span className="text-[10px] text-[#C5A059] font-semibold block mt-1 font-mono uppercase tracking-wider">
                          Consultant: Master tailored by {(reviews[activeReviewIndex]?.staffMentioned || reviews[0]?.staffMentioned)}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="py-12 text-center text-neutral-400 text-xs font-serif italic">
                  No physical diaries published yet. Open admin console to submit your custom client reviews.
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* Testimonial Navigation controllers */}
          {reviews.length > 1 && (
            <div className="flex justify-center items-center gap-6 mt-10">
              <button
                onClick={handlePrevReview}
                className="w-10 h-10 border border-neutral-800 hover:border-[#C5A059] rounded-full transition-all text-neutral-400 hover:text-white flex items-center justify-center cursor-pointer hover:bg-neutral-900"
              >
                <ChevronLeft size={16} />
              </button>
              <div className="flex gap-2">
                {reviews.map((_, i) => (
                  <span
                    key={i}
                    onClick={() => setActiveReviewIndex(i)}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      i === activeReviewIndex ? 'bg-[#C5A059] w-6' : 'bg-neutral-700 w-1.5'
                    }`}
                  />
                ))}
              </div>
              <button
                onClick={handleNextReview}
                className="w-10 h-10 border border-neutral-800 hover:border-[#C5A059] rounded-full transition-all text-neutral-400 hover:text-white flex items-center justify-center cursor-pointer hover:bg-neutral-900"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
          
          <button
            onClick={() => navigateTo('/client-diary')}
            className="text-[10px] uppercase font-mono tracking-[0.25em] text-[#C5A059] hover:text-[#fff] transition-colors underline block mx-auto mt-12 cursor-pointer font-bold"
          >
            Explore client gallery wedding chronicle
          </button>
        </div>
      </section>

      {/* 6. Instagram Style Lookbook Gazette */}
      <section className="bg-white py-24 sm:py-32 border-b border-neutral-100">
        <div id="gazette-highlight-curation" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center py-10 bg-gradient-to-b from-neutral-50 via-white to-neutral-50/40 rounded-3xl border border-[#C5A059]/10 shadow-[0_4px_24px_rgba(197,160,89,0.03)] transition-all duration-300 hover:border-[#C5A059]/25 hover:shadow-[0_8px_32px_rgba(197,160,89,0.06)]">
          
          <div className="space-y-2 mb-14">
            <span className="text-[10px] uppercase font-mono tracking-[0.35em] text-[#C5A059] font-bold">
              LIFE IN SILKS DIRECTORY
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-light text-neutral-950 tracking-wide">
              Atelier Snapshot Gazette
            </h2>
            <div className="w-12 h-[1px] bg-[#C5A059] mx-auto mt-3" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {instagramLooks.map((item, index) => (
              <div 
                key={index}
                className="group relative aspect-square overflow-hidden bg-neutral-100 border border-neutral-150 rounded-xs shadow-2xs"
              >
                {/* Floating look hover overlay */}
                <div className="absolute inset-0 bg-neutral-950/75 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 p-4 flex flex-col justify-between items-center text-center">
                  <div className="flex justify-center items-center gap-1.5 pt-2">
                    <Instagram size={14} className="text-[#C5A059]" />
                    <span className="text-[9px] font-mono font-bold tracking-wider text-white">INSTAGRAM</span>
                  </div>
                  
                  <div className="space-y-1">
                    <p className="text-[9px] font-mono text-[#C5A059] font-extrabold uppercase">{item.tag}</p>
                    <p className="text-[9px] font-serif text-neutral-300 leading-normal max-w-xs">{item.desc}</p>
                  </div>
                  
                  <a 
                    href="https://instagram.com" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-[8px] font-mono tracking-widest uppercase border-b border-[#C5A059] text-[#C5A059] pb-0.5 cursor-pointer hover:text-white hover:border-white transition-colors"
                  >
                    View Original
                  </a>
                </div>

                <img
                  src={item.img}
                  alt={item.desc}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  loading="lazy"
                />
              </div>
            ))}
          </div>

          {/* Social Links Footer Prompt */}
          <div className="mt-8 flex items-center justify-center gap-2 text-neutral-400 font-mono text-[10px]">
            <Compass size={12} className="text-neutral-400 stroke-[1.5]" />
            <span>Tag us <span className="text-neutral-950 font-bold">#DulhaHouseMasterclass</span> to get featured on Mall Road logs.</span>
          </div>

        </div>
      </section>

      {/* 7. Conversion-First Bespoke Reservations Card & Propositions */}
      <section className="bg-[#FAF9F5] py-24 border-b border-neutral-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Main Proposition card banner */}
          <div className="bg-[#151515] text-white p-8 sm:p-14 lg:p-20 relative overflow-hidden rounded-xs border border-[#C5A059]/15 shadow-md">
            <div className="absolute top-0 right-0 w-80 h-80 bg-radial-gradient from-[#C5A059]/15 to-transparent pointer-events-none rounded-full" />
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 relative z-10 items-center">
              
              <div className="lg:col-span-8 text-left space-y-5">
                <span className="text-[10px] uppercase font-mono tracking-[0.4em] text-[#C5A059] font-bold block">
                  FAST SIZING INSURANCE
                </span>
                <h3 className="font-serif text-3xl sm:text-4xl font-light text-white leading-tight">
                  Coordinate Your Dream Wedding Outfit, Measured on Video call with Mr. Faizan
                </h3>
                <div className="w-14 h-[1px] bg-[#C5A059]" />
                <p className="font-serif text-xs text-neutral-400 leading-relaxed max-w-xl">
                  Whether you reside in Dallas, London, Toronto, or Dubai, experience Naqi Arcade drafting luxury. Submit a design reference, select customized silk drapes on live chat, and complete final measurements over WhatsApp video comfortably. We protect every order with specialized sizing insurance.
                </p>

                {/* Grid checklist propositions */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 text-left">
                  <div className="flex gap-2 items-start">
                    <CheckCircle size={14} className="text-[#C5A059] mt-0.5 shrink-0" />
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-white font-bold block">Sizings Lock</span>
                      <p className="text-[9px] font-serif text-neutral-400 mt-0.5">Dual master-taping calibration.</p>
                    </div>
                  </div>
                  <div className="flex gap-2 items-start">
                    <CheckCircle size={14} className="text-[#C5A059] mt-0.5 shrink-0" />
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-white font-bold block">Alteration Shield</span>
                      <p className="text-[9px] font-serif text-neutral-400 mt-0.5">Sizing buffers built in hem linings.</p>
                    </div>
                  </div>
                  <div className="flex gap-2 items-start">
                    <CheckCircle size={14} className="text-[#C5A059] mt-0.5 shrink-0" />
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-white font-bold block">DHL Air Courier</span>
                      <p className="text-[9px] font-serif text-neutral-400 mt-0.5">Insured express padded boxes.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Instant Call-back Booking Reservation panel */}
              <div className="lg:col-span-4 bg-white/5 border border-white/10 p-6 sm:p-8 backdrop-blur-md rounded-xs text-left">
                <h4 className="font-serif text-lg font-bold text-white tracking-wider mb-2">Book virtual session</h4>
                <p className="text-[10px] font-serif text-neutral-300 leading-relaxed mb-6">
                  Ready to draft your timeline? Coordinate a direct sizing appointment on WhatsApp block without waiting.
                </p>

                <div className="space-y-4">
                  <button 
                    onClick={() => {
                      if (layout.socialLinks?.whatsapp) {
                        window.open(layout.socialLinks.whatsapp, '_blank');
                      } else {
                        window.open('https://wa.me/923177500221', '_blank');
                      }
                    }}
                    className="w-full bg-[#C5A059] hover:bg-[#b08d4b] text-neutral-950 font-mono text-[10px] sm:text-xs font-bold uppercase tracking-widest py-4 px-4 rounded-xs text-center block shadow transition-all duration-300 hover:scale-[1.01] cursor-pointer"
                  >
                    💬 Direct WhatsApp Atelier
                  </button>
                  <button
                    onClick={() => navigateTo('/bespoke')}
                    className="w-full border border-white/20 hover:border-white text-white font-mono text-[10px] uppercase tracking-widest py-3 px-4 rounded-xs text-center block transition-colors cursor-pointer"
                  >
                    Submit Sizing Ticket
                  </button>
                </div>
              </div>

            </div>
          </div>

          {/* Three Value Proposition grids below the booking block */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-16">
            {valueProps.map((prop, idx) => (
              <div key={idx} className="flex gap-4 p-5 bg-white border border-neutral-150 rounded-xs hover:border-[#C5A059]/40 transition-colors text-left shadow-2xs">
                {prop.icon}
                <div className="space-y-1">
                  <h3 className="font-serif font-medium text-base text-neutral-900 tracking-wide">
                    {prop.title}
                  </h3>
                  <p className="text-[11px] font-serif text-neutral-500 leading-relaxed">
                    {prop.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 8. Conversion Newsletter Invitation Card */}
      <section className="bg-white py-20 text-center relative border-t border-neutral-100">
        <div className="max-w-2xl mx-auto px-4">
          <span className="text-[10px] uppercase font-mono tracking-[0.35em] text-[#C5A059] font-bold block mb-2">
            E-BOUTIQUE ENVELOPE
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-light tracking-wide text-neutral-900 mb-2">
            Join The Groom Collective Newsletter
          </h2>
          <div className="w-8 h-[1px] bg-[#C5A059] mx-auto mb-4" />
          <p className="text-xs font-serif text-neutral-500 max-w-md mx-auto mb-8 leading-relaxed">
            Subscribe to receive royal lookbook updates, textile drops from Naqi Arcade, and private notifications of Naqi Arcade collection releases.
          </p>

          <form 
            onSubmit={(e) => {
              e.preventDefault();
              window.dispatchEvent(new CustomEvent('dh-prepare-welcome-celebration'));
              alert('Shukria (Thank You)! You are now subscribed to the premium Groom collective newsletter for Dulha House.');
              window.dispatchEvent(new CustomEvent('dh-trigger-welcome-celebration'));
            }}
            className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto bg-[#FAF9F5] p-2 rounded border border-neutral-200"
          >
            <input 
              type="email" 
              required
              placeholder="Your email address (e.g., groom@example.com)"
              className="flex-1 px-4 py-3 bg-transparent border-0 focus:outline-none focus:ring-0 text-xs text-neutral-850 font-serif"
            />
            <button 
              type="submit"
              className="bg-[#151515] text-white hover:bg-[#C5A059] hover:text-neutral-950 text-[10px] font-mono tracking-widest uppercase font-bold py-3.5 px-6 transition-colors rounded-xs cursor-pointer"
            >
              Subscribe
            </button>
          </form>
        </div>
      </section>

    </div>
  );
};

// Variable presets to enable smooth entrance viewport fade triggers
const fadeInUpVariant = {
  hidden: { opacity: 0, y: 35 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as const } 
  }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12
    }
  }
};
