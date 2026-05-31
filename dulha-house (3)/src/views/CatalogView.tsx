import React, { useState, useMemo, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { SlidersHorizontal, ArrowUpDown, RefreshCw, ChevronRight } from 'lucide-react';

export const CatalogView: React.FC = () => {
  const { currentPath, navigateTo, products, categories } = useStore();

  // Determine Category of current catalog view page
  const categoryInfo = useMemo(() => {
    // 1. Try to find a customized category from store list
    const foundCategory = (categories || []).find(c => 
      c.path === currentPath || 
      `/${c.id}` === currentPath || 
      `/${c.name.toLowerCase().replace(/\s+/g, '-')}` === currentPath
    );

    if (foundCategory) {
      return {
        title: foundCategory.name.endsWith('s') || foundCategory.name.toLowerCase().includes('accessories') || foundCategory.name.toLowerCase().includes('pants') 
          ? `Premium ${foundCategory.name}` 
          : `Premium ${foundCategory.name}s`,
        categoryKey: foundCategory.name,
        description: foundCategory.desc || `Browse our fine crafted traditional collection of ${foundCategory.name} tailored by Dulha House master tailors.`,
      };
    }

    // 2. Standard hardcoded routes
    switch (currentPath) {
      case '/sherwani':
        return {
          title: 'Royal Sherwanis',
          categoryKey: 'Sherwani',
          description: 'Fortress Dulha House offers a premium selection of Pakistani sherwanis tailored for weddings, receptions, and festive occasions. Our collection features rich fabrics, intricate embroidery, and modern styles in classic ivory, bold black, and vibrant jewel tones.',
        };
      case '/prince-coat':
        return {
          title: 'Modern Prince Coats',
          categoryKey: 'Prince Coat',
          description: 'Contemporary, high-end wedding Prince Coats and Bandhgalas in premium velvets, self-woven brocades, and structured suiting wool designed to complement the modern groom silhouette with elite sophistication.',
        };
      case '/waist-coat':
        return {
          title: 'Festive Waistcoats',
          categoryKey: 'Waistcoat',
          description: 'Artisan traditional Waistcoats highlighting handpicked krundy weaves, delicate chicken kari needlework, and multi-color resham mirror embroideries suited perfectly for mehndi, dholkis, and pre-wedding functions.',
        };
      case '/kurta-shalwar':
        return {
          title: 'Premium Kurta Shalwars',
          categoryKey: 'Kurta Shalwar',
          description: 'Imperial court Kurta Shalwars tailored in raw silk blends and handcrafted khadi fabrics. Features understated handwork on band collars and plackets to convey timeless poise and relaxed traditional charm.',
        };
      case '/accessories':
        return {
          title: 'Groom Accessories',
          categoryKey: 'Accessories',
          description: 'Regal pre-tied turbans (pagris), zari-trimmed fine wool pashmina shawls, handcrafted cushion-sole velvet khussas, andKaptaan Peshawari chappals designed to perfectly complete your wedding look with imperial precision.',
        };
      case '/pants':
        return {
          title: 'Premium Pants & Shalwars',
          categoryKey: 'Pants',
          description: 'Custom stitched wedding trousers, slim-fit premium cotton-satin pants, and traditional silk churidar pajamas designed in Lahore to match your sherwanis and prince coats perfectly.',
        };
      case '/new-in':
      default:
        return {
          title: 'Modern Groom Collective 2026',
          categoryKey: 'All',
          description: 'Browse the entire handcrafted inventory of Dulha House. Discover top-tier Sherwanis, Prince Jackets, and premium traditional garments crafted in Naqi Arcade Lahore, verified for online video measurements.',
        };
    }
  }, [currentPath]);

  // Catalog Filters UI states
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [maxPriceFilter, setMaxPriceFilter] = useState<number>(185000);
  const [sortBy, setSortBy] = useState<string>('newest');
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);

  // Reset filters if category path changes
  useEffect(() => {
    setSelectedColors([]);
    setSelectedSizes([]);
    setMaxPriceFilter(185000);
    setSortBy('newest');
  }, [currentPath]);

  // Base Products derived from category mapping
  const baseProducts = useMemo(() => {
    if (categoryInfo.categoryKey === 'All') {
      return products;
    }
    return products.filter((p) => p.category === categoryInfo.categoryKey);
  }, [categoryInfo, products]);

  // Filter matrix execution
  const filteredProducts = useMemo(() => {
    let result = [...baseProducts];

    // 1. Color matching
    if (selectedColors.length > 0) {
      result = result.filter((p) => {
        return selectedColors.some((colorName) =>
          p.color.toLowerCase().includes(colorName.toLowerCase()) || 
          p.title.toLowerCase().includes(colorName.toLowerCase())
        );
      });
    }

    // 2. Size scale matching
    if (selectedSizes.length > 0) {
      result = result.filter((p) => {
        return selectedSizes.some((sizeName) => 
          p.sizes_available.some(s => s.toLowerCase().includes(sizeName.toLowerCase()))
        );
      });
    }

    // 3. Price points filtering
    result = result.filter((p) => {
      const price = p.discount_price_pkr || p.base_price_pkr;
      return price <= maxPriceFilter;
    });

    // 4. Sorting logic
    if (sortBy === 'newest') {
      result.sort((a, b) => (b.is_new ? 1 : 0) - (a.is_new ? 1 : 0));
    } else if (sortBy === 'price-low') {
      result.sort((a, b) => {
        const p1 = a.discount_price_pkr || a.base_price_pkr;
        const p2 = b.discount_price_pkr || b.base_price_pkr;
        return p1 - p2;
      });
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => {
        const p1 = a.discount_price_pkr || a.base_price_pkr;
        const p2 = b.discount_price_pkr || b.base_price_pkr;
        return p2 - p1;
      });
    } else if (sortBy === 'best-selling') {
      result.sort((a, b) => (b.best_selling ? 1 : 0) - (a.best_selling ? 1 : 0));
    }

    return result;
  }, [baseProducts, selectedColors, selectedSizes, maxPriceFilter, sortBy]);

  const toggleColor = (color: string) => {
    setSelectedColors((prev) =>
      prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color]
    );
  };

  const toggleSize = (size: string) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const clearAllFilters = () => {
    setSelectedColors([]);
    setSelectedSizes([]);
    setMaxPriceFilter(185000);
    setSortBy('newest');
  };

  // Static list of popular colors and sizes for South Asian premium garments
  const colorOptions = ['Ivory', 'Gold', 'Cream', 'Black', 'Emerald', 'Grey', 'Mustard', 'Peach', 'Tan', 'Red'];
  const sizeOptions = ['XS', 'S', 'M', 'L', 'XL', 'Custom Made'];

  return (
    <div className="bg-white min-h-screen text-neutral-800 font-sans" id="dh-catalog-view">
      
      {/* Dynamic Header Banner and Breadcrumb */}
      <div className="bg-neutral-50 border-b border-neutral-100 py-12 md:py-16 text-center px-4">
        <div className="max-w-7xl mx-auto">
          {/* Breadcrumbs */}
          <div className="flex justify-center items-center gap-1.5 text-[10px] sm:text-xs text-neutral-400 font-serif tracking-widest uppercase mb-4">
            <button onClick={() => navigateTo('/')} className="hover:text-[#C5A059]">Home</button>
            <ChevronRight size={12} className="text-neutral-300" />
            <span className="text-neutral-700 font-medium">{categoryInfo.title}</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-wide text-neutral-800 uppercase">
            {categoryInfo.title}
          </h1>
          <div className="w-12 h-0.5 bg-[#C5A059] mx-auto mt-4 mb-6" />
          <p className="text-xs sm:text-sm text-neutral-500 max-w-2xl mx-auto leading-relaxed font-light">
            {categoryInfo.description}
          </p>
        </div>
      </div>

      {/* Main Grid & Filters Content Arena */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Upper Toolbar for Sorting & Quick Stats */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-neutral-100 mb-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="lg:hidden flex items-center gap-2 text-xs uppercase font-mono tracking-wider font-semibold border border-neutral-200 px-4 py-2 bg-neutral-50 hover:bg-white rounded-sm"
            >
              <SlidersHorizontal size={14} />
              <span>Attributes Filter</span>
            </button>
            <span className="text-xs text-neutral-400 font-mono">
              Displaying {filteredProducts.length} premium creations
            </span>
          </div>

          {/* Sorter Selector */}
          <div className="flex items-center gap-2 self-stretch sm:self-auto justify-between">
            <span className="text-xs text-neutral-400 uppercase tracking-widest font-mono flex items-center gap-1.5 font-medium">
              <ArrowUpDown size={12} /> Sort By:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="text-xs text-neutral-800 bg-neutral-50 font-mono tracking-wider uppercase border border-neutral-200 focus:outline-none focus:border-[#C5A059] py-2 px-3 rounded-sm shrink-0"
            >
              <option value="newest">New In 2026</option>
              <option value="best-selling">Best Selling</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Core Layout: Filters (Left panel) + Product Grid (Right panel) */}
        <div className="flex gap-8">
          
          {/* LEFT: Desktop Sidebar Filter */}
          <aside className={`hidden lg:block w-64 shrink-0 text-left space-y-8 border-r border-neutral-100 pr-8`}>
            
            {/* Header reset button */}
            <div className="flex justify-between items-center pb-4 border-b border-neutral-100">
              <h3 className="font-serif font-bold text-sm text-neutral-850 uppercase tracking-wider">
                Browse Filters
              </h3>
              {(selectedColors.length > 0 || selectedSizes.length > 0 || maxPriceFilter < 185000) && (
                <button
                  onClick={clearAllFilters}
                  className="text-[10px] font-mono font-bold text-[#b31919] uppercase tracking-wider flex items-center gap-1 hover:underline"
                >
                  <RefreshCw size={8} /> Reset
                </button>
              )}
            </div>

            {/* Price slider block */}
            <div className="space-y-3">
              <h4 className="text-xs uppercase font-mono tracking-widest text-[#C5A059] font-bold">
                Max Price Filter
              </h4>
              <div className="flex justify-between text-[11px] font-mono text-neutral-400">
                <span>₨ 10k PKR</span>
                <span className="text-neutral-800 font-semibold">{maxPriceFilter.toLocaleString('en-PK')} PKR</span>
              </div>
              <input
                type="range"
                min={15000}
                max={185000}
                step={5000}
                value={maxPriceFilter}
                onChange={(e) => setMaxPriceFilter(Number(e.target.value))}
                className="w-full h-1 bg-neutral-100 rounded-lg appearance-none cursor-pointer accent-[#C5A059]"
              />
            </div>

            {/* Color multi-select matrix */}
            <div className="space-y-3">
              <h4 className="text-xs uppercase font-mono tracking-widest text-[#C5A059] font-bold">
                Color Swatches
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {colorOptions.map((color) => {
                  const isChecked = selectedColors.includes(color);
                  return (
                    <button
                      key={color}
                      onClick={() => toggleColor(color)}
                      className={`text-[10px] font-mono tracking-wider uppercase px-2.5 py-1.5 border transition-all rounded-sm flex items-center justify-center cursor-pointer ${
                        isChecked
                          ? 'border-[#C5A059] bg-[#fbf9f4] text-[#C5A059] font-bold shadow-sm'
                          : 'border-neutral-200 text-neutral-500 hover:border-neutral-400 bg-white'
                      }`}
                    >
                      {color}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sizing array selectors */}
            <div className="space-y-3">
              <h4 className="text-xs uppercase font-mono tracking-widest text-[#C5A059] font-bold">
                Available Size Range
              </h4>
              <div className="flex flex-col gap-2">
                {sizeOptions.map((size) => {
                  const isChecked = selectedSizes.includes(size);
                  return (
                    <button
                      key={size}
                      onClick={() => toggleSize(size)}
                      className={`w-full text-left px-3 py-2 text-xs border rounded-sm transition-all flex justify-between items-center cursor-pointer ${
                        isChecked
                          ? 'border-[#C5A059] bg-[#fdfbf8] text-[#C5A059] font-semibold'
                          : 'border-neutral-200 text-neutral-600 hover:bg-neutral-50 bg-white'
                      }`}
                    >
                      <span>{size}</span>
                      <span className={`w-1.5 h-1.5 rounded-full ${isChecked ? 'bg-[#C5A059]' : 'bg-transparent'}`} />
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* RIGHT: Main Products Grid */}
          <main className="flex-1">
            {filteredProducts.length === 0 ? (
              <div className="py-24 text-center border border-dashed border-neutral-200 p-8 flex flex-col items-center justify-center">
                <span className="text-lg font-serif italic text-neutral-400">
                  No Groom Outfits found matching your selected filters.
                </span>
                <p className="text-xs text-neutral-400 max-w-xs mt-1.5 leading-relaxed">
                  Try widening your price parameter, deselecting size restrictions, or editing color selections.
                </p>
                <button
                  onClick={clearAllFilters}
                  className="mt-6 bg-[#222222] text-white hover:bg-[#C5A059] hover:text-white text-xs font-serif tracking-widest uppercase py-3.5 px-8 transition-colors rounded-sm"
                >
                  Reset Content Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((prod) => (
                  <ProductCard key={prod.id} product={prod} />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* MOBILE Slide-out Drawer Filter Overlay */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end font-sans">
          <div className="fixed inset-0 bg-black/60" onClick={() => setIsSidebarOpen(false)} />
          <div className="relative w-80 max-w-full bg-white h-full shadow-2xl p-6 overflow-y-auto flex flex-col justify-between text-left">
            <div>
              <div className="flex justify-between items-center pb-4 border-b border-neutral-100 mb-6">
                <h3 className="font-serif font-bold text-base text-neutral-800 uppercase tracking-wide">
                  Attribute Filters
                </h3>
                <button
                  onClick={() => setIsSidebarOpen(false)}
                  className="text-xs text-neutral-400 font-mono tracking-wider hover:text-neutral-700"
                >
                  Close
                </button>
              </div>

              {/* Price slider */}
              <div className="space-y-3 mb-6">
                <h4 className="text-xs uppercase font-mono tracking-widest text-[#C5A059] font-bold">
                  Max Price Points
                </h4>
                <div className="flex justify-between text-[11px] font-mono text-neutral-400">
                  <span>₨ 10k PKR</span>
                  <span className="text-neutral-800 font-semibold">{maxPriceFilter.toLocaleString('en-PK')} PKR</span>
                </div>
                <input
                  type="range"
                  min={15000}
                  max={185000}
                  step={5000}
                  value={maxPriceFilter}
                  onChange={(e) => setMaxPriceFilter(Number(e.target.value))}
                  className="w-full h-1 bg-neutral-100 rounded-lg appearance-none cursor-pointer accent-[#C5A059]"
                />
              </div>

              {/* Colors swatches */}
              <div className="space-y-3 mb-6">
                <h4 className="text-xs uppercase font-mono tracking-widest text-[#C5A059] font-bold">
                  Color Swatches
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {colorOptions.map((color) => {
                    const isChecked = selectedColors.includes(color);
                    return (
                      <button
                        key={color}
                        onClick={() => toggleColor(color)}
                        className={`text-[10px] font-mono tracking-wider uppercase px-2.5 py-1.5 border transition-all rounded-sm ${
                          isChecked
                            ? 'border-[#C5A059] bg-[#fbf9f4] text-[#C5A059] font-bold shadow-sm'
                            : 'border-neutral-200 text-neutral-500 bg-white'
                        }`}
                      >
                        {color}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sizing array selectors */}
              <div className="space-y-3">
                <h4 className="text-xs uppercase font-mono tracking-widest text-[#C5A059] font-bold">
                  Available Sizing
                </h4>
                <div className="flex flex-col gap-2">
                  {sizeOptions.map((size) => {
                    const isChecked = selectedSizes.includes(size);
                    return (
                      <button
                        key={size}
                        onClick={() => toggleSize(size)}
                        className={`w-full text-left px-3 py-2 text-xs border rounded-sm transition-all flex justify-between items-center ${
                          isChecked
                            ? 'border-[#C5A059] bg-[#fdfbf8] text-[#C5A059] font-semibold'
                            : 'border-neutral-200 text-neutral-600 bg-white'
                        }`}
                      >
                        <span>{size}</span>
                        <span className={`w-1.5 h-1.5 rounded-full ${isChecked ? 'bg-[#C5A059]' : 'bg-transparent'}`} />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-neutral-100 mt-8 space-y-2">
              <button
                onClick={() => {
                  clearAllFilters();
                  setIsSidebarOpen(false);
                }}
                className="w-full border border-neutral-200 text-neutral-500 py-2.5 rounded text-xs tracking-widest text-center"
              >
                Clear Filters
              </button>
              <button
                onClick={() => setIsSidebarOpen(false)}
                className="w-full bg-[#222222] text-white py-3 rounded text-xs tracking-widest text-center"
              >
                Apply Attributes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
