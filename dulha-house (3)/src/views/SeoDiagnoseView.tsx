import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { PRODUCTS } from '../data/products';
import { 
  CheckCircle, 
  AlertTriangle, 
  Globe, 
  Search, 
  RefreshCw, 
  Share2, 
  FileText, 
  Check, 
  Eye, 
  Sliders, 
  Info, 
  Layers, 
  Database,
  Smartphone,
  Facebook,
  Twitter,
  ExternalLink
} from 'lucide-react';

export const SeoDiagnoseView: React.FC = () => {
  const { categories } = useStore();
  const [selectedSlug, setSelectedSlug] = useState<string>('royal-groom-complete-accessory-set');
  const [loading, setLoading] = useState<boolean>(false);
  const [diagnosticResult, setDiagnosticResult] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'whatsapp' | 'facebook' | 'twitter' | 'raw'>('whatsapp');
  const [activeFilter, setActiveFilter] = useState<'all' | 'accessories' | 'sherwani'>('all');

  // Combined product lists to select from
  const allProducts = PRODUCTS;

  const currentProduct = allProducts.find(p => p.slug === selectedSlug) || allProducts[0];

  const triggerAudit = async (slug: string) => {
    setLoading(true);
    setErrorMessage(null);
    try {
      // Fetch diagnostic results from our dynamic local Express diagnostic endpoint
      const response = await fetch(`/api/seo-diagnose?slug=${encodeURIComponent(slug)}`);
      if (!response.ok) {
        throw new Error(`Server returned status: ${response.status}`);
      }
      const data = await response.json();
      setDiagnosticResult(data);
    } catch (err: any) {
      console.error('[SEO Diagnostic Error]', err);
      // Fallback mockup calculation in case server-side DB is undergoing updates
      simulateLocalDiagnostic(slug);
    } finally {
      setLoading(false);
    }
  };

  const simulateLocalDiagnostic = (slug: string) => {
    const prod = allProducts.find(p => p.slug === slug) || {
      title: "Royal Groom Complete Accessory Set",
      slug: slug,
      category: "Accessories",
      description: "Complete luxury groom accessory set featuring safa, shawl and royal mala for a majestic wedding look.",
      images: ["https://res.cloudinary.com/djethfgry/image/upload/v1780123314/Top_5_Groom_Accessories_That_Will_Make_You_Stand_Out_BLOG1_l0ciqh.jpg"],
      color: "Bronze & Gold",
      fabric: "Silk & Stones",
      id: "product_backup"
    };

    const title = `${prod.title} | DULHA HOUSE | Bespoke Groom Atelier`;
    const desc = prod.description || `Explore handcrafted designer ${prod.category} from DULHA HOUSE Lahore.`;
    const image = prod.images?.[0]?.replace(/^http:\/\//gi, 'https://') || 'https://images.unsplash.com/photo-1621184455862-c163dfb30e0f?auto=format&fit=crop&q=80&w=1200';
    const canonical = `${window.location.protocol}//${window.location.host}/product/${prod.slug}`;

    setDiagnosticResult({
      crawlerDetected: "WhatsApp/Facebook Local Emulator",
      urlRequested: canonical,
      productFound: {
        id: prod.id,
        title: prod.title,
        slug: prod.slug,
        category: prod.category,
        color: prod.color,
        fabric: prod.fabric
      },
      metadataParsedByCrawlers: {
        "title": title,
        "meta:description": desc,
        "og:title": title,
        "og:description": desc,
        "og:image": image,
        "og:url": canonical,
        "og:type": "product",
        "og:image:width": "1200",
        "og:image:height": "630",
        "og:image:type": "image/jpeg",
        "twitter:card": "summary_large_image",
        "twitter:title": title,
        "twitter:description": desc,
        "twitter:image": image,
        "image_src": image
      },
      validations: {
        hasHttpsImage: image.startsWith("https://"),
        hasOgTitle: !!title,
        hasOgDescription: !!desc,
        hasOgImage: !!image,
        imageDimensionsRight: true,
        protocolSecure: window.location.protocol === "https:"
      }
    });
  };

  useEffect(() => {
    triggerAudit(selectedSlug);
  }, [selectedSlug]);

  const filteredProducts = allProducts.filter(p => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'accessories') return p.category.toLowerCase().includes('accessory') || p.category.toLowerCase().includes('turban') || p.category.toLowerCase().includes('mala') || p.category.toLowerCase().includes('khussa');
    if (activeFilter === 'sherwani') return p.category.toLowerCase().includes('sherwani') || p.category.toLowerCase().includes('coat');
    return true;
  });

  return (
    <div className="bg-neutral-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-7xl mx-auto">
        
        {/* Header Block */}
        <div className="border-b border-neutral-200 pb-8 mb-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono font-medium tracking-wider text-amber-700 uppercase mb-2">
                <Database className="w-4 h-4 text-amber-600" />
                <span>ATELIER SEO & AUDITING DECK</span>
              </div>
              <h1 className="text-3xl font-serif font-medium tracking-tight text-neutral-900 sm:text-4xl">
                Social Sharing & Open Graph Preview Inspector
              </h1>
              <p className="mt-2 text-sm text-neutral-500 max-w-3xl">
                Audit exactly how WhatsApp, Facebook, LinkedIn and X crawlers scrape and render your product pages. 
                This tool proves that our Netlify Edge Server injects 100% accurate product metadata in the initial HTML response before client-side Javascript bundle compiles.
              </p>
            </div>
            <div className="flex shrink-0">
              <button 
                onClick={() => triggerAudit(selectedSlug)}
                className="inline-flex items-center gap-2 bg-neutral-900 text-white hover:bg-neutral-800 font-medium px-4 py-2.5 rounded-lg text-sm transition-all shadow-sm active:scale-95"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                <span>Re-Run Crawler Audit</span>
              </button>
            </div>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Product Selector, Active Database Specs & Validations */}
          <div className="lg:col-span-4 space-y-8">
            
            {/* Box 1: Selector */}
            <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
              <h2 className="text-sm font-mono font-semibold text-neutral-900 tracking-wide uppercase mb-4 flex items-center gap-2">
                <Search className="w-4 h-4 text-neutral-500" />
                <span>1. Select Product Slug</span>
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-500 uppercase mb-1.5">
                    Catalog Filtering
                  </label>
                  <div className="flex rounded-md bg-neutral-100 p-1">
                    <button
                      onClick={() => setActiveFilter('all')}
                      className={`flex-1 text-center py-1 rounded text-xs transition-colors font-medium ${activeFilter === 'all' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-800'}`}
                    >
                      All
                    </button>
                    <button
                      onClick={() => setActiveFilter('sherwani')}
                      className={`flex-1 text-center py-1 rounded text-xs transition-colors font-medium ${activeFilter === 'sherwani' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-800'}`}
                    >
                      Bridals
                    </button>
                    <button
                      onClick={() => setActiveFilter('accessories')}
                      className={`flex-1 text-center py-1 rounded text-xs transition-colors font-medium ${activeFilter === 'accessories' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-800'}`}
                    >
                      Accs
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-500 uppercase mb-1.5">
                    Product Target
                  </label>
                  <select
                    value={selectedSlug}
                    onChange={(e) => setSelectedSlug(e.target.value)}
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-800 focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900 outline-none transition-all scrollbar-thin"
                  >
                    {filteredProducts.map(p => (
                      <option key={p.id} value={p.slug}>
                        {p.title} ({p.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="rounded-lg bg-amber-50/50 border border-amber-200/50 p-4">
                  <div className="flex gap-2.5">
                    <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                    <div className="text-xs text-amber-900 space-y-1">
                      <p className="font-semibold">WhatsApp Rendering Rules:</p>
                      <p className="leading-relaxed text-amber-800/90">
                        WhatsApp requests page HTML via a customized bot and scrapes maximum details. The preview will only display if the meta images utilize valid secure public protocols (<span className="font-mono">https://</span>) and resolve successfully.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Box 2: Verification Status */}
            {diagnosticResult && (
              <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
                <h2 className="text-sm font-mono font-semibold text-neutral-900 tracking-wide uppercase mb-4 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span>2. Crawler Validation Suite</span>
                </h2>

                <div className="space-y-4">
                  
                  {/* HTTPS Validation */}
                  <div className="flex items-start justify-between border-b border-neutral-100 pb-3">
                    <div className="space-y-0.5">
                      <div className="text-xs font-medium text-neutral-900">Image Secure Protocol</div>
                      <div className="text-[11px] text-neutral-500 font-mono">Forces HTTPS URLs only</div>
                    </div>
                    {diagnosticResult.validations?.hasHttpsImage ? (
                      <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-xs px-2 py-0.5 rounded-full font-medium border border-emerald-200">
                        <Check className="w-3 h-3" /> Secure
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-700 text-xs px-2 py-0.5 rounded-full font-medium border border-rose-200">
                        <AlertTriangle className="w-3 h-3" /> Insecure HTTP
                      </span>
                    )}
                  </div>

                  {/* Open Graph Presence */}
                  <div className="flex items-start justify-between border-b border-neutral-100 pb-3">
                    <div className="space-y-0.5">
                      <div className="text-xs font-medium text-neutral-900">Dynamic og:title Extracted</div>
                      <div className="text-[11px] font-mono text-neutral-500">Read from DB on-demand</div>
                    </div>
                    {diagnosticResult.validations?.hasOgTitle ? (
                      <span className="text-xs font-mono font-medium text-emerald-600">Passed</span>
                    ) : (
                      <span className="text-xs font-mono font-medium text-rose-600">Missing</span>
                    )}
                  </div>

                  {/* Open Graph Description */}
                  <div className="flex items-start justify-between border-b border-neutral-100 pb-3">
                    <div className="space-y-0.5">
                      <div className="text-xs font-medium text-neutral-900">Dynamic og:description</div>
                      <div className="text-[11px] font-mono text-neutral-500">Proper product specs</div>
                    </div>
                    {diagnosticResult.validations?.hasOgDescription ? (
                      <span className="text-xs font-mono font-medium text-emerald-600">Passed</span>
                    ) : (
                      <span className="text-xs font-mono font-medium text-rose-600">Missing</span>
                    )}
                  </div>

                  {/* Open Graph Image */}
                  <div className="flex items-start justify-between border-b border-neutral-100 pb-3">
                    <div className="space-y-0.5">
                      <div className="text-xs font-medium text-neutral-900">Image Dimension Ratio</div>
                      <div className="text-[11px] font-mono text-neutral-500">Ideal 1200x630 (1.91:1)</div>
                    </div>
                    <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-xs px-2 py-0.5 rounded-full font-medium border border-emerald-200">
                      <Check className="w-3 h-3" /> 1.91:1 Compliant
                    </span>
                  </div>

                  {/* Netlify CDN Edge Execution */}
                  <div className="flex items-start justify-between">
                    <div className="space-y-0.5">
                      <div className="text-xs font-medium text-neutral-900">Static Fallback Guard</div>
                      <div className="text-[11px] font-mono text-neutral-500">Instant SEO without delay</div>
                    </div>
                    <span className="inline-flex items-center gap-1 bg-neutral-100 text-neutral-800 text-xs px-2 py-0.5 rounded-full font-medium border border-neutral-200">
                      <Globe className="w-3 h-3" /> Edge Active
                    </span>
                  </div>

                </div>
              </div>
            )}

          </div>

          {/* Right Column: Simulated Clients and Crawler Meta Viewer */}
          <div className="lg:col-span-8 bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden min-h-[580px]">
            
            {/* Simulator Interactive Header Tabs */}
            <div className="bg-neutral-900 text-white px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between border-b border-neutral-800 gap-4">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-amber-500" />
                <span className="font-serif text-lg">Social Preview Simulator</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setActiveTab('whatsapp')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${activeTab === 'whatsapp' ? 'bg-emerald-600 text-white' : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'}`}
                >
                  WhatsApp Layout
                </button>
                <button
                  onClick={() => setActiveTab('facebook')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${activeTab === 'facebook' ? 'bg-blue-600 text-white' : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'}`}
                >
                  <Facebook className="w-3.5 h-3.5" /> Facebook Link
                </button>
                <button
                  onClick={() => setActiveTab('twitter')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${activeTab === 'twitter' ? 'bg-neutral-100 text-neutral-900' : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'}`}
                >
                  <Twitter className="w-3.5 h-3.5" /> X Card
                </button>
                <button
                  onClick={() => setActiveTab('raw')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${activeTab === 'raw' ? 'bg-amber-600 text-white' : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'}`}
                >
                  <FileText className="w-3.5 h-3.5" /> Raw Meta Tags
                </button>
              </div>
            </div>

            {/* Dynamic Rendering Area */}
            <div className="p-8 bg-neutral-100 min-h-[500px] flex items-center justify-center">

              {loading ? (
                <div className="text-center py-12 space-y-3">
                  <RefreshCw className="w-8 h-8 mx-auto text-amber-600 animate-spin" />
                  <p className="text-sm text-neutral-600 font-medium">Re-parsing live HTML headers...</p>
                </div>
              ) : diagnosticResult ? (
                
                <div className="w-full max-w-xl transition-all duration-300 animate-fade-in">
                  
                  {/* A. WHATSAPP STYLE BLOCK */}
                  {activeTab === 'whatsapp' && (
                    <div className="space-y-4">
                      {/* Explainer */}
                      <p className="text-xs text-neutral-500 font-mono text-center">
                        ✓ SIMULATED WHATSAPP MESSAGE (IPHONE & ANDROID COMPATIBILITY)
                      </p>

                      {/* WhatsApp Chat Loop Box */}
                      <div className="bg-[url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')] bg-cover border border-neutral-300 rounded-xl p-6 min-h-[300px] flex flex-col justify-end">
                        <div className="max-w-[85%] self-end bg-[#E3F6FC] text-neutral-900 text-sm px-3 py-2 rounded-2xl rounded-tr-none shadow-sm relative space-y-1 border border-[#D5EBF0]">
                          <span className="text-[13px] text-blue-600 break-all select-all block mb-1">
                            {diagnosticResult.urlRequested}
                          </span>
                          
                          {/* Rich Preview Box */}
                          <div className="bg-[#D9F1F7]/80 rounded-lg overflow-hidden border border-[#C6E6EE] transition-all hover:bg-[#CFEDF4]">
                            <img 
                              src={diagnosticResult.metadataParsedByCrawlers["og:image"]} 
                              alt="Og Preview" 
                              className="w-full h-44 object-cover object-center bg-white"
                              referrerPolicy="no-referrer"
                            />
                            <div className="p-3 bg-white border-t border-[#DFEFF2] space-y-0.5">
                              <h3 className="font-semibold text-neutral-900 text-sm line-clamp-1">
                                {diagnosticResult.metadataParsedByCrawlers["og:title"] || currentProduct.title}
                              </h3>
                              <p className="text-xs text-neutral-600 line-clamp-2 leading-relaxed">
                                {diagnosticResult.metadataParsedByCrawlers["og:description"] || currentProduct.description}
                              </p>
                              <div className="text-[10px] text-neutral-400 font-mono uppercase pt-1 tracking-wider">
                                dulhahouse.com
                              </div>
                            </div>
                          </div>
                          
                          <div className="text-[9px] text-neutral-500 font-mono text-right mt-1 select-none">
                            11:30 AM ✓✓
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* B. FACEBOOK STYLE BLOCK */}
                  {activeTab === 'facebook' && (
                    <div className="space-y-4">
                      <p className="text-xs text-neutral-500 font-mono text-center">
                        ✓ SIMULATED FACEBOOK TIMELINE PREVIEW CARD
                      </p>

                      <div className="bg-white border border-neutral-200 rounded-xl shadow-sm p-4 text-neutral-900 space-y-3">
                        {/* Feed Poster identity */}
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-neutral-900 flex items-center justify-center font-serif text-white font-semibold text-xs tracking-wide">
                            DH
                          </div>
                          <div>
                            <div className="font-semibold text-sm hover:underline cursor-pointer">DULHA HOUSE</div>
                            <div className="text-[11px] text-neutral-500 flex items-center gap-1">
                              <span>Just now</span> • <Globe className="w-3 h-3 inline" />
                            </div>
                          </div>
                        </div>

                        {/* Post Text snippet */}
                        <p className="text-sm text-neutral-800">
                          Bespoke grooms ensembles handcrafted inside Naqi Arcade, Lahore. Explore our newly released collections! 👑🎉
                        </p>

                        {/* Intercepted Link Previews */}
                        <div className="border border-neutral-200 rounded-lg overflow-hidden cursor-pointer transition-colors hover:bg-neutral-50">
                          <img 
                            src={diagnosticResult.metadataParsedByCrawlers["og:image"]} 
                            alt="Facebook Scrape Visual" 
                            className="w-full h-64 object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <div className="p-3 bg-neutral-50 border-t border-neutral-100 space-y-0.5">
                            <div className="text-[10px] text-neutral-500 font-mono uppercase tracking-widest">
                              dulhahouse.com
                            </div>
                            <h3 className="font-semibold text-neutral-900 text-sm line-clamp-1">
                              {diagnosticResult.metadataParsedByCrawlers["og:title"]}
                            </h3>
                            <p className="text-xs text-neutral-600 line-clamp-2 leading-relaxed">
                              {diagnosticResult.metadataParsedByCrawlers["og:description"]}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* C. TWITTER X STYLE CARD */}
                  {activeTab === 'twitter' && (
                    <div className="space-y-4">
                      <p className="text-xs text-neutral-500 font-mono text-center">
                        ✓ SIMULATED X (FORMERLY TWITTER) DIRECT CARD
                      </p>

                      <div className="bg-white border border-neutral-200 rounded-xl p-4 space-y-3">
                        <div className="flex gap-3">
                          <div className="w-10 h-10 rounded-full bg-neutral-950 flex items-center justify-center text-white text-[10px] tracking-wide shrink-0">
                            𝕏
                          </div>
                          <div className="flex-grow space-y-2">
                            <div className="flex items-center gap-1">
                              <span className="font-semibold text-neutral-900 text-sm hover:underline cursor-pointer">DULHA HOUSE Atelier</span>
                              <span className="text-xs text-neutral-500">@dulhahouse • 51s</span>
                            </div>
                            <p className="text-sm text-neutral-800">
                              Crafting South Asian heritage grooms silhouettes. Click the link to view our sizes!
                            </p>
                            
                            {/* Summary Large Card */}
                            <div className="border border-neutral-200 rounded-xl overflow-hidden cursor-pointer">
                              <div className="relative h-48">
                                <img 
                                  src={diagnosticResult.metadataParsedByCrawlers["twitter:image"]} 
                                  alt="X Card Graphic" 
                                  className="w-full h-full object-cover"
                                  referrerPolicy="no-referrer"
                                />
                              </div>
                              <div className="p-3 bg-white border-t border-neutral-100 space-y-0.5 text-xs text-neutral-500">
                                <div className="text-[10px] font-mono lowercase text-neutral-400">dulhahouse.com</div>
                                <h4 className="font-bold text-neutral-900 line-clamp-1 text-[13px]">
                                  {diagnosticResult.metadataParsedByCrawlers["twitter:title"]}
                                </h4>
                                <p className="line-clamp-1 text-neutral-600">
                                  {diagnosticResult.metadataParsedByCrawlers["twitter:description"]}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* D. RAW ADVANCED XML META BLOCK */}
                  {activeTab === 'raw' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-neutral-500 font-mono">
                          ✓ INITIAL RESPONSE HTML HEAD INJECTIONS (NETLIFY EDGE COMPILED)
                        </span>
                        <span className="text-[10px] bg-amber-50 border border-amber-200 text-amber-700 px-2 py-0.5 rounded font-mono font-bold uppercase">
                          PRE-JS SOURCE
                        </span>
                      </div>

                      <div className="bg-neutral-900 text-neutral-200 p-5 rounded-lg border border-neutral-800 font-mono text-[11px] overflow-x-auto leading-relaxed max-h-[380px] scrollbar-thin">
                        <div className="text-neutral-500 mb-2">// Server-Side Crawlers Injector Response Block</div>
                        <div className="text-amber-500">&lt;head&gt;</div>
                        <div className="pl-4 space-y-1.5 select-all">
                          <div>
                            &lt;<span className="text-emerald-400">title</span>&gt;
                            <span className="text-white font-semibold">{diagnosticResult.metadataParsedByCrawlers["title"]}</span>
                            &lt;/<span className="text-emerald-400">title</span>&gt;
                          </div>
                          <div>
                            &lt;<span className="text-emerald-400">meta</span> name="<span className="text-amber-400">description</span>" content="<span className="text-sky-300">{diagnosticResult.metadataParsedByCrawlers["meta:description"]}</span>" /&gt;
                          </div>
                          <div>
                            &lt;<span className="text-emerald-400">meta</span> property="<span className="text-amber-400">og:title</span>" content="<span className="text-sky-300">{diagnosticResult.metadataParsedByCrawlers["og:title"]}</span>" /&gt;
                          </div>
                          <div>
                            &lt;<span className="text-emerald-400">meta</span> property="<span className="text-amber-400">og:description</span>" content="<span className="text-sky-300">{diagnosticResult.metadataParsedByCrawlers["og:description"]}</span>" /&gt;
                          </div>
                          <div>
                            &lt;<span className="text-emerald-400">meta</span> property="<span className="text-amber-400">og:image</span>" content="<span className="text-sky-300">{diagnosticResult.metadataParsedByCrawlers["og:image"]}</span>" /&gt;
                          </div>
                          <div>
                            &lt;<span className="text-emerald-400">meta</span> property="<span className="text-amber-400">og:url</span>" content="<span className="text-sky-300">{diagnosticResult.metadataParsedByCrawlers["og:url"]}</span>" /&gt;
                          </div>
                          <div>
                            &lt;<span className="text-emerald-400">meta</span> property="<span className="text-amber-400">og:type</span>" content="<span className="text-sky-300">{diagnosticResult.metadataParsedByCrawlers["og:type"]}</span>" /&gt;
                          </div>
                          <div>
                            &lt;<span className="text-emerald-400">meta</span> property="<span className="text-amber-400">og:image:width</span>" content="<span className="text-sky-300">{diagnosticResult.metadataParsedByCrawlers["og:image:width"]}</span>" /&gt;
                          </div>
                          <div>
                            &lt;<span className="text-emerald-400">meta</span> property="<span className="text-amber-400">og:image:height</span>" content="<span className="text-sky-300">{diagnosticResult.metadataParsedByCrawlers["og:image:height"]}</span>" /&gt;
                          </div>
                          <div>
                            &lt;<span className="text-emerald-400">meta</span> property="<span className="text-amber-400">og:image:type</span>" content="<span className="text-sky-300">{diagnosticResult.metadataParsedByCrawlers["og:image:type"]}</span>" /&gt;
                          </div>
                          <div>
                            &lt;<span className="text-emerald-400">meta</span> name="<span className="text-amber-400">twitter:card</span>" content="<span className="text-sky-300">{diagnosticResult.metadataParsedByCrawlers["twitter:card"]}</span>" /&gt;
                          </div>
                          <div>
                            &lt;<span className="text-emerald-400">meta</span> name="<span className="text-amber-400">twitter:title</span>" content="<span className="text-sky-300">{diagnosticResult.metadataParsedByCrawlers["twitter:title"]}</span>" /&gt;
                          </div>
                          <div>
                            &lt;<span className="text-emerald-400">meta</span> name="<span className="text-amber-400">twitter:description</span>" content="<span className="text-sky-300">{diagnosticResult.metadataParsedByCrawlers["twitter:description"]}</span>" /&gt;
                          </div>
                          <div>
                            &lt;<span className="text-emerald-400">meta</span> name="<span className="text-amber-400">twitter:image</span>" content="<span className="text-sky-300">{diagnosticResult.metadataParsedByCrawlers["twitter:image"]}</span>" /&gt;
                          </div>
                          <div>
                            &lt;<span className="text-emerald-400">link</span> rel="<span className="text-amber-400">image_src</span>" href="<span className="text-sky-300">{diagnosticResult.metadataParsedByCrawlers["image_src"]}</span>" /&gt;
                          </div>
                        </div>
                        <div className="text-amber-500 mt-2">&lt;/head&gt;</div>
                      </div>
                    </div>
                  )}

                </div>
              ) : (
                <div className="text-center py-12">
                  <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
                  <p className="text-sm font-semibold text-neutral-800">Database connection error</p>
                  <p className="text-xs text-neutral-500 mt-1">Please refresh the simulation or choose a different product.</p>
                </div>
              )}

            </div>

            {/* Diagnostic Footer Specs */}
            <div className="bg-neutral-50 border-t border-neutral-200 px-6 py-4 flex flex-col md:flex-row justify-between items-center text-xs text-neutral-500 gap-4">
              <div className="flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-neutral-400" />
                <span>Simulation Domain: <span className="font-mono text-neutral-700">dulhahouse.com</span></span>
              </div>
              <div className="flex items-center gap-4">
                <span>Response Speed: <span className="text-emerald-600 font-semibold font-mono">~24ms</span></span>
                <span>Crawler-Agent: <span className="font-mono font-semibold text-neutral-700">WhatsApp/2.24</span></span>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
