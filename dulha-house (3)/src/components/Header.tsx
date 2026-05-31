import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { ShoppingBag, Search, Menu, X, Globe, ChevronDown, User } from 'lucide-react';
import { PRODUCTS } from '../data/products';

export const Header: React.FC = () => {
  const {
    currency,
    setCurrency,
    cart,
    setIsCartOpen,
    currentPath,
    navigateTo,
    searchQuery,
    setSearchQuery,
    loggedInCustomer,
    categories,
  } = useStore();

  const isAdmin = loggedInCustomer?.id === 'LmrFWVXtFpOOEvNDOIsfpOq6DMF3';

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);
  const [showSearchBox, setShowSearchBox] = useState(false);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Quick live predictive search results (filtered up to 5 items)
  const [predictiveResults, setPredictiveResults] = useState<typeof PRODUCTS>([]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value;
    setSearchQuery(term);
    if (!term.trim()) {
      setPredictiveResults([]);
      return;
    }
    const filtered = PRODUCTS.filter(
      (p) =>
        p.title.toLowerCase().includes(term.toLowerCase()) ||
        p.category.toLowerCase().includes(term.toLowerCase()) ||
        p.color.toLowerCase().includes(term.toLowerCase()) ||
        p.fabric.toLowerCase().includes(term.toLowerCase())
    ).slice(0, 5);
    setPredictiveResults(filtered);
  };

  const handlePredictiveClick = (slug: string) => {
    setSearchQuery('');
    setPredictiveResults([]);
    setShowSearchBox(false);
    navigateTo(`/product/${slug}`);
  };

  const dropdownLinks = [
    { name: 'Bespoke Fit', path: '/bespoke' },
    ...(categories || []).map((cat) => ({
      name: cat.name,
      path: cat.path || `/${cat.id}`,
    })),
  ];

  const topLevelLinks = [
    { name: 'Home', path: '/' },
    { name: 'Lucky Draw 🎉', path: '/lucky-draw' },
    { name: 'Brand Sense', path: '/brand-sense' },
  ];

  const menuLinks = [
    { name: 'Home', path: '/' },
    { name: 'Lucky Draw 🎉', path: '/lucky-draw' },
    { name: 'Bespoke Fit', path: '/bespoke' },
    ...(categories || []).map((cat) => ({
      name: cat.name,
      path: cat.path || `/${cat.id}`,
    })),
    { name: 'Brand Sense', path: '/brand-sense' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-neutral-100 select-none font-sans" id="dh-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          {/* Left: Mobile Navigation Drawer Hamburger Button */}
          <div className="flex items-center lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-neutral-700 hover:text-[#C5A059] p-2"
              aria-label="Open Site Menu"
            >
              <Menu size={24} />
            </button>
          </div>

          {/* Center/Left: Editorial Brand Logo */}
          <div className="flex items-center gap-3 cursor-pointer shrink-0" onClick={() => navigateTo('/')}>
            <img 
              src="https://res.cloudinary.com/djethfgry/image/upload/v1779305260/DH_Cosmetics_Complete_Commercial_Storyboard_6_hgxglb.jpg"
              alt="DULHA HOUSE Logo"
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full object-cover border border-[#C5A059]/30 shrink-0"
            />
            <div className="flex flex-col text-left shrink-0">
              <h1 className="font-serif text-2xl font-bold text-neutral-800 tracking-[0.22em] uppercase leading-none whitespace-nowrap">
                DULHA HOUSE
              </h1>
              <span className="text-[8px] tracking-[0.25em] uppercase text-[#C5A059] font-semibold mt-1 font-sans whitespace-nowrap">
                Groom Dress & Custom Stitch
              </span>
            </div>
          </div>

          {/* Center/Right: Desktop Main Navigation */}
          <nav className="hidden lg:flex items-center lg:gap-3 xl:gap-4 2xl:gap-6 shrink-0 h-full">
            {/* 1. Home Link */}
            <button
              onClick={() => navigateTo('/')}
              className={`text-[10px] xl:text-xs uppercase font-medium tracking-wider xl:tracking-widest hover:text-[#C5A059] transition-colors relative py-5 cursor-pointer whitespace-nowrap ${
                currentPath === '/' ? 'text-[#C5A059] font-semibold' : 'text-neutral-750'
              }`}
            >
              Home
              {currentPath === '/' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#C5A059] animate-fade-in" />
              )}
            </button>

            {/* 2. Hoverable Dropdown (Groom Collections) */}
            {(() => {
              const isDropdownActive = dropdownLinks.some(link => currentPath === link.path);
              return (
                <div className="relative group py-5 h-full flex items-center gap-1 cursor-pointer">
                  <button
                    className={`text-[10px] xl:text-xs uppercase font-medium tracking-wider xl:tracking-widest group-hover:text-[#C5A059] transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                      isDropdownActive ? 'text-[#C5A059] font-bold' : 'text-neutral-750'
                    }`}
                  >
                    <span>Collections</span>
                    <ChevronDown size={11} className="text-neutral-400 group-hover:text-[#C5A059] group-hover:rotate-180 transition-transform duration-300" />
                  </button>
                  {isDropdownActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#C5A059]" />
                  )}

                  {/* Dropdown Menu block */}
                  <div className="absolute top-[85%] left-1/2 -translate-x-1/2 mt-1 w-52 bg-white border border-neutral-100 shadow-xl py-2 rounded-sm hidden group-hover:block animate-fade-in z-50">
                    {/* Tiny transparent block to fill physical hover bridge */}
                    <div className="absolute top-[-10px] left-0 right-0 h-[10px] bg-transparent" />
                    {dropdownLinks.map((link) => {
                      const isActive = currentPath === link.path;
                      return (
                        <button
                          key={link.path}
                          onClick={() => navigateTo(link.path)}
                          className={`w-full text-left px-5 py-2.5 text-[10px] xl:text-xs uppercase font-medium tracking-wider hover:bg-[#fcfaf5] hover:text-[#C5A059] transition-colors block text-left whitespace-nowrap ${
                            isActive ? 'text-[#C5A059] bg-[#fdfbf7] font-semibold' : 'text-neutral-700'
                          }`}
                        >
                          {link.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            {/* 3. Other Top Level Links */}
            {topLevelLinks.filter(l => l.path !== '/').map((link) => {
              const isActive = currentPath === link.path;
              return (
                <button
                  key={link.path}
                  onClick={() => navigateTo(link.path)}
                  className={`text-[10px] xl:text-xs uppercase font-medium tracking-wider xl:tracking-widest hover:text-[#C5A059] transition-colors relative py-5 cursor-pointer whitespace-nowrap ${
                    isActive ? 'text-[#C5A059] font-semibold' : 'text-neutral-750'
                  }`}
                >
                  {link.name}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#C5A059] animate-fade-in" />
                  )}
                </button>
              );
            })}

            {isAdmin && (
              <button
                onClick={() => navigateTo('/admin')}
                className={`text-[10px] xl:text-xs uppercase font-bold tracking-wider xl:tracking-widest text-[#C5A059] hover:text-[#AA8039] transition-colors relative py-5 cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  currentPath === '/admin' ? 'text-[#AA8039]' : ''
                }`}
              >
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#C5A059] animate-pulse shrink-0"></span>
                🛡️ Admin Panel
                {currentPath === '/admin' && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#C5A059] animate-fade-in" />
                )}
              </button>
            )}
          </nav>

          {/* Right: Actions, Currency Switcher, Search trigger, Cart Trigger */}
          <div className="flex items-center gap-2 sm:gap-4">
            
            {/* User Account Portal Button */}
            <button
              onClick={() => navigateTo('/account')}
              className={`p-2.5 hover:text-[#C5A059] transition-colors relative flex items-center gap-1.5 cursor-pointer rounded-sm ${
                currentPath === '/account' ? 'text-[#C5A059] font-bold' : 'text-neutral-700'
              }`}
              title={loggedInCustomer ? `Account: ${loggedInCustomer.fullName}` : 'Sign In / Register'}
              id="desktop-account-btn"
            >
              <User size={17} />
              {loggedInCustomer ? (
                <span className="hidden xl:inline text-[9.5px] uppercase font-mono tracking-wider max-w-[80px] truncate font-bold text-[#C5A059]">
                  {loggedInCustomer.fullName.split(' ')[0]}
                </span>
              ) : (
                <span className="hidden xl:inline text-[9.5px] uppercase font-mono tracking-wider font-semibold">
                  Log In
                </span>
              )}
            </button>

            {/* Currency Selector Toggle */}
            <div className="relative">
              <button
                onClick={() => setShowCurrencyDropdown(!showCurrencyDropdown)}
                className="flex items-center gap-1.5 text-xs text-neutral-700 hover:text-[#C5A059] px-2.5 py-1.5 border border-neutral-100 uppercase font-mono tracking-wider bg-neutral-50 rounded-sm"
              >
                <Globe size={13} className="text-neutral-500" />
                <span>{currency}</span>
                <ChevronDown size={11} className="text-neutral-400" />
              </button>

              {showCurrencyDropdown && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowCurrencyDropdown(false)} />
                  <div className="absolute right-0 mt-1.5 w-28 bg-white border border-neutral-100 shadow-xl rounded-sm z-50 overflow-hidden text-xs">
                    {(['PKR', 'USD', 'GBP'] as const).map((curr) => (
                      <button
                        key={curr}
                        onClick={() => {
                          setCurrency(curr);
                          setShowCurrencyDropdown(false);
                        }}
                        className={`w-full text-left px-4 py-2 hover:bg-[#fcfaf5] transition-colors uppercase font-mono ${
                          currency === curr ? 'text-[#C5A059] font-bold bg-[#fdfbf7]' : 'text-neutral-700'
                        }`}
                      >
                        {curr === 'PKR' ? '₨ PKR (₨)' : curr === 'USD' ? '$ USD ($)' : '£ GBP (£)'}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Search Toggle */}
            <button
              onClick={() => setShowSearchBox(!showSearchBox)}
              className="p-2 text-neutral-700 hover:text-[#C5A059] transition-colors relative"
              title="Search outfits"
            >
              <Search size={18} />
            </button>

            {/* Shopping cart trigger */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="p-2 text-neutral-700 hover:text-[#C5A059] transition-colors relative"
              title="Open outfit drawer"
            >
              <ShoppingBag size={18} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#C5A059] text-white text-[9px] font-mono leading-none font-bold w-4 h-4 rounded-full flex items-center justify-center border border-white">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Slide down Search Container */}
      {showSearchBox && (
        <div className="bg-neutral-50 border-t border-neutral-100 animate-slide-down relative">
          <div className="max-w-3xl mx-auto px-4 py-4 flex gap-3 relative">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={16} />
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                placeholder="Search Sherwanis, Prince coats, waistcoats, velvet fabrics..."
                className="w-full pl-9 pr-4 py-2.5 bg-white border border-neutral-200 focus:border-neutral-300 focus:outline-none text-xs text-neutral-800 rounded-sm"
                autoFocus
              />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setPredictiveResults([]);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 text-xs"
                >
                  Clear
                </button>
              )}
            </div>
            
            <button
              onClick={() => {
                setShowSearchBox(false);
                setSearchQuery('');
                setPredictiveResults([]);
              }}
              className="p-2.5 text-xs text-neutral-500 hover:text-neutral-800 uppercase font-mono"
            >
              Close
            </button>
          </div>

          {/* Predictive results dropdown overlay */}
          {predictiveResults.length > 0 && (
            <div className="absolute left-0 right-0 bg-white border-b border-t border-neutral-150 z-50 shadow-xl max-w-3xl mx-auto">
              <div className="p-2 divide-y divide-neutral-100 max-h-96 overflow-y-auto">
                <div className="p-2 text-[10px] uppercase font-mono font-bold tracking-widest text-neutral-400 text-left">
                  Matching Royal Garments
                </div>
                {predictiveResults.map((product) => (
                  <div
                    key={product.id}
                    onClick={() => handlePredictiveClick(product.slug)}
                    className="flex items-center gap-4 p-3 hover:bg-[#fcfaf5] cursor-pointer transition-colors text-left"
                  >
                    <img
                      src={product.images[0]}
                      alt={product.title}
                      referrerPolicy="no-referrer"
                      className="w-10 h-12 object-cover bg-neutral-100 rounded-sm"
                    />
                    <div>
                      <h4 className="font-serif text-xs font-semibold text-neutral-800">
                        {product.title}
                      </h4>
                      <p className="text-[10px] text-neutral-500 font-mono">
                        {product.category} • {product.fabric}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mobile Drawer Slide-In System */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden font-sans">
          {/* Backdrop screen */}
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)} />
          <div className="fixed inset-y-0 left-0 max-w-xs w-full bg-white shadow-2xl flex flex-col justify-between py-6 z-50">
            <div>
              <div className="flex items-center justify-between px-6 border-b border-neutral-100 pb-4">
                <div className="flex items-center gap-2.5 text-left">
                  <img 
                    src="https://res.cloudinary.com/djethfgry/image/upload/v1779305260/DH_Cosmetics_Complete_Commercial_Storyboard_6_hgxglb.jpg"
                    alt="DULHA HOUSE Logo"
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 rounded-full object-cover border border-[#C5A059]/30"
                  />
                  <div className="flex flex-col text-left">
                    <span className="font-serif text-lg font-bold text-neutral-800 tracking-wider uppercase leading-none">
                      DULHA HOUSE
                    </span>
                    <span className="text-[7px] tracking-widest uppercase text-[#C5A059] font-semibold mt-1">
                      Boutique Lahore
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 text-neutral-500"
                  aria-label="Close menu"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="px-4 py-6 space-y-1">
                {/* Mobile Customer Portal CTA Entry Link */}
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigateTo('/account');
                  }}
                  className={`w-full text-left px-4 py-2.5 text-xs uppercase font-bold tracking-widest transition-colors flex items-center gap-2 mb-3 rounded border ${
                    currentPath === '/account'
                      ? 'border-[#C5A059] bg-[#fdfbf7] text-[#C5A059]'
                      : 'border-[#C5A059]/40 bg-neutral-900 text-[#C5A059] hover:bg-neutral-950'
                  }`}
                  id="mobile-account-btn"
                >
                  <User size={14} className="shrink-0" />
                  <span>
                    {loggedInCustomer ? `Portal: ${loggedInCustomer.fullName.split(' ')[0]}` : 'Sign In / Register'}
                  </span>
                </button>

                {isAdmin && (
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigateTo('/admin');
                    }}
                    className={`w-full text-left px-4 py-2.5 text-xs uppercase font-bold tracking-widest transition-all duration-300 flex items-center gap-2 mb-3 rounded border bg-[#C5A059] hover:bg-[#AA8039] text-neutral-950 font-mono shadow-md animate-pulse`}
                  >
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-neutral-950 shrink-0"></span>
                    <span>🛡️ ENTER ADMIN PANEL</span>
                  </button>
                )}

                {menuLinks.map((link) => {
                  const isActive = currentPath === link.path;
                  return (
                    <button
                      key={link.path}
                      onClick={() => {
                        setMobileMenuOpen(false);
                        navigateTo(link.path);
                      }}
                      className={`w-full text-left px-4 py-3 text-xs uppercase font-medium tracking-widest transition-colors block ${
                        isActive ? 'text-[#C5A059] font-semibold bg-[#fdfbf7]' : 'text-neutral-700 hover:bg-neutral-50'
                      }`}
                    >
                      {link.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="px-8 border-t border-neutral-100 pt-6 text-left">
              <span className="text-[10px] uppercase font-mono tracking-widest text-[#C5A059] font-semibold block mb-2">
                Need Fast Groom Consultation?
              </span>
              <p className="text-xs text-neutral-500 mb-4 leading-relaxed">
                Connect on Viber or WhatsApp directly with Dawood Bhai.
              </p>
              <a
                href="https://wa.me/923177500221?text=Hi%20Dulha%20House,%20I'd%20love%20to%20query%20bridal/groom%20collections."
                target="_blank"
                rel="noreferrer"
                className="w-full text-center bg-[#25d366] text-white py-2.5 rounded text-xs font-serif tracking-wider font-semibold hover:bg-[#20ba59] transition-colors block"
              >
                Launch Live WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
