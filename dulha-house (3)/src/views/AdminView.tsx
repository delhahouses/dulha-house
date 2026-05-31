import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { Product, ClientReview, CustomOrder, AppLayout, Customer, ReferralTransaction } from '../types';
import { PakistaniEvent } from '../data/events';
import { auth } from '../firebase';
import { LuckyDrawView } from './LuckyDrawView';

import { 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';

import { 
  Lock, Key, LogOut, LayoutDashboard, ShoppingBag, Star, Folder,
  Settings, RefreshCw, Trash2, Edit, Plus, Check, 
  Mail, Phone, MapPin, Scissors, Video, HelpCircle, 
  FileText, Clipboard, Eye, Download, Info, CheckCircle, Save, Database,
  Upload, Image as ImageIcon, Gift, Bell, Sun, Moon, Menu, X, ArrowUpRight, UserCheck, Users, Percent
} from 'lucide-react';

import { AdminDashboard } from '../components/AdminDashboard';
import { AdminOrders } from '../components/AdminOrders';
import { AdminProducts } from '../components/AdminProducts';

export const AdminView: React.FC = () => {
  const { 
    products, reviews, orders, layout, events, categories,
    updateOrderStatus, updateOrderNotes, deleteOrder,
    addProduct, updateProduct, deleteProduct,
    addCategory, updateCategory, deleteCategory,
    addReview, updateReview, deleteReview,
    updateLayout, updateEvent, setActiveEvent, resetDatabase, addOrder,
    customers, referralTransactions, commissionRate, setCommissionRate, updateCustomerPoints
  } = useStore();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('dh_admin_logged_in') === 'true';
  });
  
  const [activeTab, setActiveTab] = useState<'dashboard' | 'orders' | 'products' | 'reviews' | 'pages' | 'events' | 'database' | 'customers' | 'categories' | 'luckydraw'>('dashboard');
  const [loginError, setLoginError] = useState('');

  // Sizing layout editor state
  const [selectedPageSection, setSelectedPageSection] = useState<'announcement' | 'hero' | 'home' | 'bespoke' | 'diaries' | 'contact' | 'terms' | 'about' | 'brandSense' | 'social' | 'gazette'>('announcement');

  // Dark Mode Configuration
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('dh_admin_dark_mode') === 'true';
  });

  const toggleDarkMode = () => {
    const next = !isDarkMode;
    setIsDarkMode(next);
    localStorage.setItem('dh_admin_dark_mode', String(next));
  };

  // Mobile Drawer Toggle
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Notifications Drawer
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [notifs, setNotifs] = useState([
    { id: 1, text: 'Groom Bilal Sarfraz requested custom sherwani sizing calibration over WhatsApp', time: '5 mins ago', read: false },
    { id: 2, text: 'Simulated demo order completed for Zainab Bibi (PKR 120,000 potential)', time: '2 hours ago', read: false },
    { id: 3, text: 'Paid commission ledger transaction DH-ROYAL-9 disbursed to upline', time: '1 day ago', read: true }
  ]);

  // Events CRUD form state
  const [editingEvent, setEditingEvent] = useState<PakistaniEvent | null>(null);
  const [eventFormSuccess, setEventFormSuccess] = useState('');

  // Products CRUD form state
  const [productForm, setProductForm] = useState<Partial<Product>>({
    id: '', title: '', category: 'Sherwani', base_price_pkr: 120000,
    fabric: '', embellishment: '', cut_style: '', color: '',
    inner_suit_details: '', images: [''], sizes_available: ['S', 'M', 'L', 'Custom Made'],
    related_products: [], description: '', best_selling: false, is_new: false
  });
  const [isEditingProduct, setIsEditingProduct] = useState(false);
  const [productFormError, setProductFormError] = useState('');
  const [productFormSuccess, setProductFormSuccess] = useState('');

  // Reviews CRUD form state
  const [reviewForm, setReviewForm] = useState<Partial<ClientReview>>({
    id: '', author: '', location: '', rating: 5, text: '', staffMentioned: '', outfitWorn: '', image: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=400'
  });
  const [isEditingReview, setIsEditingReview] = useState(false);
  const [deletingReviewId, setDeletingReviewId] = useState<string | null>(null);

  // Client Diaries Alias Audit Log State
  const [auditLogs, setAuditLogs] = useState<{ id: string; alias: string; action: 'EDITED' | 'DELETED'; timestamp: string }[]>(() => {
    try {
      const saved = localStorage.getItem('dh_diary_audit_logs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const recordAuditLog = (alias: string, action: 'EDITED' | 'DELETED') => {
    const newLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      alias,
      action,
      timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) + ' ' + new Date().toLocaleDateString()
    };
    const updated = [newLog, ...auditLogs].slice(0, 50);
    setAuditLogs(updated);
    localStorage.setItem('dh_diary_audit_logs', JSON.stringify(updated));
  };

  // Categories CRUD states
  const [isAddingCat, setIsAddingCat] = useState(false);
  const [editingCat, setEditingCat] = useState<any>(null);
  const [catError, setCatError] = useState('');
  const [catForm, setCatForm] = useState({
    id: '', name: '', desc: '', img: '', path: ''
  });

  const startEditCategory = (cat: any) => {
    setEditingCat(cat);
    setCatForm({
      id: cat.id,
      name: cat.name,
      desc: cat.desc || '',
      img: cat.img || '',
      path: cat.path || `/${cat.id}`
    });
    setIsAddingCat(false);
  };

  const handleRemoveCategory = async (categoryId: string) => {
    if (confirm(`Are you sure you want to delete the "${categoryId}" Groom category?`)) {
      await deleteCategory(categoryId);
    }
  };

  const saveCategoryForm = async () => {
    if (!catForm.name || !catForm.id) {
      setCatError('Category label and unique ID slug are required.');
      return;
    }
    
    setCatError('');
    try {
      const payload = {
        id: catForm.id,
        name: catForm.name,
        desc: catForm.desc,
        img: catForm.img,
        path: catForm.path || `/${catForm.id}`
      };

      if (editingCat) {
        await updateCategory(payload);
      } else {
        const duplicate = (categories || []).find(c => c.id === payload.id);
        if (duplicate) {
          setCatError(`Category ID "${payload.id}" is already registered.`);
          return;
        }
        await addCategory(payload);
      }

      setIsAddingCat(false);
      setEditingCat(null);
      setCatForm({ id: '', name: '', desc: '', img: '', path: '' });
    } catch (err: any) {
      setCatError(err.message || 'Error occurred while saving the Groom category.');
    }
  };

  // Administrative Customer Points manual override state
  const [adjustingPointsCustomerId, setAdjustingPointsCustomerId] = useState<string | null>(null);
  const [pointsAdjustmentValue, setPointsAdjustmentValue] = useState<number>(0);

  // Listen to Auth State dynamically
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        if (firebaseUser.uid === 'LmrFWVXtFpOOEvNDOIsfpOq6DMF3') {
          setIsLoggedIn(true);
          localStorage.setItem('dh_admin_logged_in', 'true');
          setLoginError('');
        } else {
          setIsLoggedIn(false);
          localStorage.removeItem('dh_admin_logged_in');
        }
      } else {
        setIsLoggedIn(false);
        localStorage.removeItem('dh_admin_logged_in');
      }
    });

    return unsubscribe;
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const result = await signInWithEmailAndPassword(auth, username, password);
      const user = result.user;
      if (user.uid !== 'LmrFWVXtFpOOEvNDOIsfpOq6DMF3') {
        await signOut(auth);
        setLoginError(`Access Denied: Your account is not authorized to access this admin panel.`);
        setIsLoggedIn(false);
        localStorage.removeItem('dh_admin_logged_in');
      } else {
        setIsLoggedIn(true);
        localStorage.setItem('dh_admin_logged_in', 'true');
      }
    } catch (err: any) {
      setLoginError(err.message || 'Incorrect email/password or network error.');
    }
  };

  const handleGoogleLogin = async () => {
    setLoginError('');
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      if (user.uid !== 'LmrFWVXtFpOOEvNDOIsfpOq6DMF3') {
        await signOut(auth);
        setLoginError(`Access Denied: Only the authorized administrator account is allowed.`);
        setIsLoggedIn(false);
        localStorage.removeItem('dh_admin_logged_in');
      } else {
        setIsLoggedIn(true);
        localStorage.setItem('dh_admin_logged_in', 'true');
      }
    } catch (err: any) {
      setLoginError(err.message || 'Error executing Google authentication login.');
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setIsLoggedIn(false);
      localStorage.removeItem('dh_admin_logged_in');
    } catch (err) {
      console.error("Sign out fail:", err);
    }
  };

  const handleBypass = () => {
    setUsername('admin@dulhahouse.com');
    setPassword('atelierAdminPass123');
  };

  // Generate Simulated Test Order to show off the CRM list in real-time
  const handleAddSimulatedOrder = () => {
    const mockOrderType = Math.random() > 0.5 ? 'cart_order' : 'bespoke_consultation';
    if (mockOrderType === 'cart_order' && products.length > 0) {
      const p = products[Math.floor(Math.random() * products.length)];
      addOrder({
        type: 'cart_order',
        clientName: ['Bilal Sarfraz', 'Hamza Malik', 'Zainab Qazi', 'Amara Butt'][Math.floor(Math.random() * 4)],
        whatsappNumber: '+92 3218841444',
        country: ['United States', 'Canada', 'United Kingdom', 'Pakistan'][Math.floor(Math.random() * 4)],
        weddingDate: '2026-08-12',
        cartItems: [
          {
            productId: p.id,
            productTitle: p.title,
            category: p.category,
            selectedSize: 'Custom Made',
            quantity: 1,
            price: p.discount_price_pkr || p.base_price_pkr,
            customMeasurements: {
              chest: '40', shoulders: '18', waist: '34', length: '40', sleeves: '25',
              additional_notes: 'Soft gold brocade borders.'
            }
          }
        ],
        totalPrice: p.discount_price_pkr || p.base_price_pkr,
        currency: 'PKR',
        message: 'Prefer standard gold tilla decorations.'
      });
    } else {
      addOrder({
        type: 'bespoke_consultation',
        clientName: ['Zainab Bibi', 'Mustafa Khan', 'Daniyal Mumtaz'][Math.floor(Math.random() * 3)],
        whatsappNumber: '+44 7722991040',
        country: 'United Kingdom',
        weddingDate: '2026-10-05',
        categoryInterest: 'Sherwani',
        message: 'Looking for raw banarasi silk ivory coat with very heavy hand embroideries on collar'
      });
    }
  };

  // Page Editor Handler
  const handleUpdateLayoutField = (section: keyof AppLayout, key: string, value: any) => {
    const currentSectionData = { ...layout[section] as any };
    currentSectionData[key] = value;
    updateLayout(section, currentSectionData);
  };

  const handleUpdateSocialField = (key: string, value: any) => {
    const socialCopy = { ...layout.socialLinks };
    socialCopy[key] = value;
    updateLayout('socialLinks' as any, socialCopy);
  };

  const handleUpdateLayoutStep = (stepIdx: number, key: string, value: any) => {
    const bespokePageCopy = { ...layout.bespokePage };
    const stepsCopy = [...bespokePageCopy.steps];
    stepsCopy[stepIdx] = { ...stepsCopy[stepIdx], [key]: value };
    bespokePageCopy.steps = stepsCopy;
    updateLayout('bespokePage', bespokePageCopy);
  };

  const handleUpdateHeroSlide = (slideIdx: number, key: string, value: any) => {
    const heroSlidesCopy = [...layout.heroSlides];
    heroSlidesCopy[slideIdx] = { ...heroSlidesCopy[slideIdx], [key]: value };
    updateLayout('heroSlides', heroSlidesCopy);
  };

  const handleAddHeroSlide = () => {
    const newSlide = {
      image: 'https://images.unsplash.com/photo-1593030103066-0093718efeb9?auto=format&fit=crop&q=80&w=1200',
      tag: 'NEW EXCLUSIVE',
      title: 'Royal Emperor Collection',
      subtitle: 'Impeccable fits designed for standard premium silhouettes.'
    };
    const heroSlidesCopy = [...layout.heroSlides, newSlide];
    updateLayout('heroSlides', heroSlidesCopy);
  };

  const handleDeleteHeroSlide = (slideIdx: number) => {
    if (layout.heroSlides.length <= 1) {
      alert("⚠️ You must keep at least one slide in the hero slider.");
      return;
    }
    if (!window.confirm("Are you sure you want to permanently delete this hero slide from the storefront?")) return;
    const heroSlidesCopy = layout.heroSlides.filter((_, idx) => idx !== slideIdx);
    updateLayout('heroSlides', heroSlidesCopy);
  };

  const handleUpdateStaffMember = (staffIdx: number, key: string, value: any) => {
    const brandCopy = { ...layout.brandSensePage };
    const staffCopy = [...brandCopy.staffMembers];
    staffCopy[staffIdx] = { ...staffCopy[staffIdx], [key]: value };
    brandCopy.staffMembers = staffCopy;
    updateLayout('brandSensePage', brandCopy);
  };

  // Product Save Form
  const saveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.title || !productForm.fabric || !productForm.color || !productForm.description) {
      setProductFormError('Please fill out essential fields: Title, Fabric, Color, and Description.');
      return;
    }

    const price = Number(productForm.base_price_pkr);
    if (isNaN(price) || price <= 0) {
      setProductFormError('Base price must be a valid positive number.');
      return;
    }

    const compiledProduct: Product = {
      ...productForm,
      id: productForm.id || `product_${Date.now()}`,
      title: productForm.title || '',
      slug: productForm.slug || productForm.title?.toLowerCase().replace(/[^a-z0-0]+/g, '-').replace(/(^-|-$)/g, '') || '',
      category: productForm.category as Product['category'] || 'Sherwani',
      base_price_pkr: price,
      discount_price_pkr: productForm.discount_price_pkr ? Number(productForm.discount_price_pkr) : undefined,
      fabric: productForm.fabric || '',
      embellishment: productForm.embellishment || 'None',
      cut_style: productForm.cut_style || 'Classic Fit',
      color: productForm.color || '',
      inner_suit_details: productForm.inner_suit_details || 'Matching Premium inner suit',
      images: Array.isArray(productForm.images) ? productForm.images.filter(x => x && x.trim()) : ['https://images.unsplash.com/photo-1621184455862-c163dfb30e0f?auto=format&fit=crop&q=80&w=1200'],
      sizes_available: productForm.sizes_available || ['S', 'M', 'L'],
      related_products: productForm.related_products || [],
      description: productForm.description || '',
      best_selling: !!productForm.best_selling,
      is_new: !!productForm.is_new,
      status: productForm.status || 'active',
      sku: productForm.sku || `SKU-${Date.now().toString().slice(-6)}`,
      stock_count: productForm.stock_count !== undefined ? Number(productForm.stock_count) : 5,
      seo_title: productForm.seo_title || productForm.title || '',
      seo_description: productForm.seo_description || productForm.description?.slice(0, 160) || '',
      seo_keywords: productForm.seo_keywords || '',
      weight_kg: productForm.weight_kg !== undefined ? Number(productForm.weight_kg) : 1.5,
      shipping_dims: productForm.shipping_dims || { length: 45, width: 35, height: 10 },
      tags: Array.isArray(productForm.tags) ? productForm.tags : [],
      custom_made_option: productForm.custom_made_option !== undefined ? !!productForm.custom_made_option : true,
      cost_price_pkr: productForm.cost_price_pkr !== undefined ? Number(productForm.cost_price_pkr) : undefined,
      courier_service: productForm.courier_service || 'DHL International Premium'
    };

    if (isEditingProduct) {
      updateProduct(compiledProduct);
      setProductFormSuccess('Garment updated in the database!');
    } else {
      addProduct(compiledProduct);
      setProductFormSuccess('New royal garment cataloged successfully!');
    }

    setTimeout(() => {
      setProductForm({
        id: '', title: '', category: 'Sherwani', base_price_pkr: 120000,
        fabric: '', embellishment: '', cut_style: '', color: '',
        inner_suit_details: '', images: [''], sizes_available: ['S', 'M', 'L', 'Custom Made'],
        related_products: [], description: '', best_selling: false, is_new: false,
        status: 'active', sku: '', stock_count: 5, seo_title: '', seo_description: '',
        seo_keywords: '', weight_kg: 1.5, shipping_dims: { length: 45, width: 35, height: 10 },
        tags: [], custom_made_option: true, cost_price_pkr: undefined, courier_service: 'DHL International Premium'
      });
      setIsEditingProduct(false);
      setProductFormSuccess('');
      setProductFormError('');
    }, 1500);
  };

  const saveReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewForm.author || !reviewForm.text || !reviewForm.outfitWorn) {
      alert('Review author text, worn garments, and notes are required.');
      return;
    }

    const compiled: ClientReview = {
      id: reviewForm.id || `review_${Date.now()}`,
      author: reviewForm.author,
      location: reviewForm.location || 'Lahore, PK',
      rating: Number(reviewForm.rating) || 5,
      text: reviewForm.text,
      staffMentioned: reviewForm.staffMentioned,
      outfitWorn: reviewForm.outfitWorn,
      image: reviewForm.image || 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=400'
    };

    if (isEditingReview) {
      const updatedWithFlag: ClientReview = { ...compiled, isEdited: true };
      updateReview(updatedWithFlag);
      recordAuditLog(compiled.author, 'EDITED');
    } else {
      addReview(compiled);
    }

    setReviewForm({
      id: '', author: '', location: '', rating: 5, text: '', staffMentioned: '', outfitWorn: '', image: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=400'
    });
    setIsEditingReview(false);
  };

  const handleBackupDownload = () => {
    const fileData = { products, reviews, layout, orders };
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(fileData, null, 2))}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute('download', 'dulha_house_db_backup.json');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // SECURE AUTH REGION (Logged Out)
  if (!isLoggedIn) {
     return (
      <div className="bg-[#1c1c1c] text-[#f4efe6] min-h-screen py-24 px-6 flex flex-col justify-center items-center font-sans">
        <div className="bg-[#222222] border border-[#C5A059]/40 p-8 rounded shadow-2xl max-w-md w-full text-center space-y-6 animate-fade-in relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500 via-[#C5A059] to-yellow-600" />
          <div className="mx-auto bg-[#C5A059]/10 p-4 rounded-full w-16 h-16 flex items-center justify-center border border-[#C5A059]/30">
            <Lock className="text-[#C5A059] w-8 h-8" />
          </div>

          <div className="space-y-1">
            <span className="text-[10px] uppercase font-mono tracking-[0.2em] text-[#C5A059] block">
              Naqi Arcade Lahore
            </span>
            <h1 className="font-serif text-2xl font-semibold tracking-wide uppercase text-white">
              Atelier CMS System
            </h1>
            <p className="text-neutral-400 text-xs">
              Secure separate administrative login gate.
            </p>
          </div>

          {loginError && (
            <div className="bg-red-950/40 border border-red-500/40 text-red-200 text-xs py-2 px-3 rounded text-left leading-relaxed">
              ⚠️ {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 text-left">
            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase text-neutral-400 tracking-wider font-semibold block">
                Atelier Admin Email ID
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500 text-xs font-mono">
                  @
                </span>
                <input
                  type="email"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-[#1c1c1c] border border-neutral-800 focus:border-[#C5A059] focus:outline-none p-2.5 pl-8 rounded text-white text-xs font-mono"
                  placeholder="admin@dulhahouse.com"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-mono uppercase text-[#C5A059]/90 tracking-wider font-semibold block">
                Access Token Password
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500">
                  <Key size={12} />
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#1c1c1c] border border-neutral-800 focus:border-[#C5A059] focus:outline-none p-2.5 pl-8 rounded text-white text-xs font-mono"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-[#C5A059] hover:bg-[#b08d4b] text-white py-3 px-4 text-xs font-serif tracking-widest uppercase font-semibold transition-all duration-300 rounded-sm shadow-md cursor-pointer block text-center"
            >
              Sign In with Email Auth
            </button>
          </form>

          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-neutral-800"></div>
            <span className="flex-shrink mx-4 text-[9px] font-mono text-neutral-500 uppercase tracking-widest">or</span>
            <div className="flex-grow border-t border-neutral-800"></div>
          </div>

          <button
            onClick={handleGoogleLogin}
            type="button"
            className="w-full py-2.5 px-4 bg-white/5 border border-neutral-800 hover:bg-neutral-800 hover:border-neutral-700 font-mono text-xs text-stone-200 transition-all duration-300 rounded flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12.24 10.285V13.4h6.887C18.2 15.614 15.645 18 12.24 18c-3.86 0-7-3.14-7-7s3.14-7 7-7c1.7 0 3.25.61 4.45 1.635l2.427-2.428C17.303 1.487 14.927 1 12.24 1 6.58 1 2 5.58 2 11.24s4.58 10.24 10.24 10.24c5.91 0 10.15-4.15 10.15-10.15 0-.685-.06-1.345-.17-1.9H12.24z"/>
            </svg>
            Google Admin Sign-in
          </button>

          <div className="pt-2 border-t border-neutral-800/80 text-center space-y-2">
            <p className="text-[10px] text-neutral-500">Only authorized administrator is allowed.</p>
            <button
              onClick={handleBypass}
              type="button"
              className="text-[10px] text-neutral-400 hover:text-[#C5A059] underline font-mono cursor-pointer block mx-auto py-1"
            >
              Prefill Form Templates
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 flex flex-col md:flex-row ${
      isDarkMode ? 'dark bg-zinc-950 text-zinc-150' : 'bg-neutral-50 text-neutral-800'
    }`}>
      
      {/* SIDEBAR NAVIGATION PANEL */}
      <aside className={`w-72 border-r select-none py-6 px-4 flex flex-col justify-between shrink-0 transition-all duration-300 z-30 md:relative fixed inset-y-0 left-0 transform md:translate-x-0 ${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } ${
        isDarkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-300 shadow-xl' : 'bg-white border-neutral-200 shadow-sm text-stone-705'
      }`}>
        <div className="space-y-6">
          {/* Brand details */}
          <div className="flex items-center justify-between border-b pb-4 border-neutral-100/10">
            <div className="space-y-0.5">
              <span className="text-[10px] font-mono tracking-widest text-[#C5A059] uppercase font-bold block">
                Atelier Lahore
              </span>
              <h1 className="font-serif text-lg font-bold uppercase tracking-wider text-[#C5A059]">
                Dulha House CRM
              </h1>
            </div>
            
            {/* Close Mobile Sidebar */}
            <button onClick={() => setIsSidebarOpen(false)} className="md:hidden p-1 rounded hover:bg-neutral-800 text-neutral-400">
              <X size={18} />
            </button>
          </div>

          {/* Nav List */}
          <nav className="space-y-1 font-mono text-[11px] uppercase tracking-wide">
            <button
              onClick={() => { setActiveTab('dashboard'); setIsSidebarOpen(false); }}
              className={`w-full p-3 rounded-xl flex items-center justify-between transition-all cursor-pointer ${
                activeTab === 'dashboard' ? 'bg-[#C5A059] text-white font-bold' : 'hover:bg-[#C5A059]/10 hover:text-[#C5A059]'
              }`}
            >
              <span className="flex items-center gap-2"><LayoutDashboard size={14} /> Ateliers Stats</span>
            </button>

            <button
              onClick={() => { setActiveTab('orders'); setIsSidebarOpen(false); }}
              className={`w-full p-3 rounded-xl flex items-center justify-between transition-all cursor-pointer ${
                activeTab === 'orders' ? 'bg-[#C5A059] text-white font-bold' : 'hover:bg-[#C5A059]/10 hover:text-[#C5A059]'
              }`}
            >
              <span className="flex items-center gap-2"><Clipboard size={14} /> Groom Sizing Queue</span>
              {orders.filter(o => o.status === 'Pending').length > 0 && (
                <span className="bg-amber-500 text-zinc-950 font-bold text-[9px] px-1.5 py-0.5 rounded-full">
                  {orders.filter(o => o.status === 'Pending').length}
                </span>
              )}
            </button>

            <button
              onClick={() => { setActiveTab('products'); setIsSidebarOpen(false); }}
              className={`w-full p-3 rounded-xl flex items-center justify-between transition-all cursor-pointer ${
                activeTab === 'products' ? 'bg-[#C5A059] text-white font-bold' : 'hover:bg-[#C5A059]/10 hover:text-[#C5A059]'
              }`}
            >
              <span className="flex items-center gap-2"><ShoppingBag size={14} /> Garments Catalogue</span>
            </button>

            <button
              onClick={() => { setActiveTab('categories'); setIsSidebarOpen(false); }}
              className={`w-full p-3 rounded-xl flex items-center justify-between transition-all cursor-pointer ${
                activeTab === 'categories' ? 'bg-[#C5A059] text-white font-bold' : 'hover:bg-[#C5A059]/10 hover:text-[#C5A059]'
              }`}
            >
              <span className="flex items-center gap-2"><Folder size={14} /> Groom Categories</span>
            </button>

            <button
              onClick={() => { setActiveTab('customers'); setIsSidebarOpen(false); }}
              className={`w-full p-3 rounded-xl flex items-center justify-between transition-all cursor-pointer ${
                activeTab === 'customers' ? 'bg-[#C5A059] text-white font-bold' : 'hover:bg-[#C5A059]/10 hover:text-[#C5A059]'
              }`}
            >
              <span className="flex items-center gap-2"><Users size={14} /> Customer Ledger</span>
            </button>

            <button
              onClick={() => { setActiveTab('reviews'); setIsSidebarOpen(false); }}
              className={`w-full p-3 rounded-xl flex items-center justify-between transition-all cursor-pointer ${
                activeTab === 'reviews' ? 'bg-[#C5A059] text-white font-bold' : 'hover:bg-[#C5A059]/10 hover:text-[#C5A059]'
              }`}
            >
              <span className="flex items-center gap-2"><Star size={14} /> Client Diaries</span>
            </button>

            <button
              onClick={() => { setActiveTab('pages'); setIsSidebarOpen(false); }}
              className={`w-full p-3 rounded-xl flex items-center justify-between transition-all cursor-pointer ${
                activeTab === 'pages' ? 'bg-[#C5A059] text-white font-bold' : 'hover:bg-[#C5A059]/10 hover:text-[#C5A059]'
              }`}
            >
              <span className="flex items-center gap-2"><FileText size={14} /> Copywriter CMS</span>
            </button>

            <button
              onClick={() => { setActiveTab('events'); setIsSidebarOpen(false); }}
              className={`w-full p-3 rounded-xl flex items-center justify-between transition-all cursor-pointer ${
                activeTab === 'events' ? 'bg-[#C5A059] text-white font-bold' : 'hover:bg-[#C5A059]/10 hover:text-[#C5A059]'
              }`}
            >
              <span className="flex items-center gap-2"><Gift size={14} /> Holiday Campaigns</span>
            </button>

            <button
              onClick={() => { setActiveTab('luckydraw'); setIsSidebarOpen(false); }}
              className={`w-full p-3 rounded-xl flex items-center justify-between transition-all cursor-pointer ${
                activeTab === 'luckydraw' ? 'bg-[#C5A059] text-white font-bold' : 'hover:bg-[#C5A059]/10 hover:text-[#C5A059]'
              }`}
            >
              <span className="flex items-center gap-2">🎉 Lucky Draw Wheel</span>
            </button>

            <button
              onClick={() => { setActiveTab('database'); setIsSidebarOpen(false); }}
              className={`w-full p-3 rounded-xl flex items-center justify-between transition-all cursor-pointer ${
                activeTab === 'database' ? 'bg-[#C5A059] text-white font-bold' : 'hover:bg-[#C5A059]/10 hover:text-[#C5A059]'
              }`}
            >
              <span className="flex items-center gap-2"><Database size={14} /> Database Sandbox</span>
            </button>
          </nav>
        </div>

        {/* Bottom controls panel */}
        <div className="space-y-4 pt-6 border-t border-neutral-100/10 font-mono text-[10px]">
          <div className="flex items-center justify-between">
            <span className="text-neutral-450 uppercase">Visual Theme</span>
            <button
              onClick={toggleDarkMode}
              className="p-2 border rounded-xl hover:bg-neutral-800 text-amber-500 cursor-pointer"
              title="Toggle Dark Mode"
            >
              {isDarkMode ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          </div>

          <div className="space-y-2">
            <p className="text-neutral-500 truncate block">Root Admin Session active</p>
            <button
              onClick={handleLogout}
              className="w-full py-2.5 bg-red-950/20 hover:bg-red-950/40 text-red-400 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer font-bold uppercase tracking-wider text-[9px]"
            >
              <LogOut size={12} /> Sign out System admin
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN LAYOUT CANVAS */}
      <main className="flex-1 flex flex-col min-w-0 min-h-screen">
        
        {/* TOP BAR BRAND HEADLINE */}
        <header className={`py-4 px-6 border-b flex items-center justify-between shrink-0 sticky top-0 z-20 ${
          isDarkMode ? 'bg-zinc-900 border-zinc-800 text-white shadow-md' : 'bg-white border-neutral-200'
        }`}>
          <div className="flex items-center gap-3">
            <button onClick={() => setIsSidebarOpen(true)} className="md:hidden p-2 rounded hover:bg-[#C5A059]/15 text-[#C5A059]">
              <Menu size={18} />
            </button>
            <h2 className="font-serif text-base uppercase tracking-wider font-semibold">
              {activeTab} Workshop Cabinets
            </h2>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <span className="hidden sm:flex items-center gap-1.5 text-emerald-500 font-mono text-[9px] uppercase font-bold bg-emerald-500/10 px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" /> Connection: Secure
            </span>

            {/* In-app notification bell drawer wrapper */}
            <div className="relative">
              <button onClick={() => setIsNotifOpen(!isNotifOpen)} className="p-2 border rounded-full hover:bg-[#C5A059]/10 relative text-[#C5A059] cursor-pointer">
                <Bell size={14} />
                {notifs.some(n => !n.read) && (
                  <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border border-white dark:border-zinc-950" />
                )}
              </button>

              {isNotifOpen && (
                <div className={`absolute right-0 mt-3 w-80 rounded-2xl border p-4 shadow-2xl z-50 text-left font-sans ${
                  isDarkMode ? 'bg-zinc-900 border-zinc-805 text-white' : 'bg-white border-neutral-200 text-stone-900'
                }`}>
                  <div className="flex justify-between items-center pb-2 border-b border-neutral-100/10 mb-3">
                    <h4 className="font-serif font-bold text-xs">System Activity Alerts</h4>
                    <button onClick={() => setNotifs(n => n.map(x => ({ ...x, read: true })))} className="text-[10px] text-[#C5A059] hover:underline cursor-pointer">
                      Mark read
                    </button>
                  </div>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {notifs.map(n => (
                      <div key={n.id} className={`p-2 rounded-lg text-xs space-y-1 transition-colors ${
                        n.read ? 'opacity-60' : 'bg-[#C5A059]/5 border-l-2 border-[#C5A059]'
                      }`}>
                        <p>{n.text}</p>
                        <span className="text-[9px] font-mono text-neutral-400 block">{n.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* CONTAINER WORKBENCH */}
        <div className="p-6 flex-grow overflow-y-auto">
          
          {/* TAB 1: DASHBOARD STATS */}
          {activeTab === 'dashboard' && (
            <AdminDashboard
              products={products}
              orders={orders}
              customers={customers}
              referralTransactions={referralTransactions}
              setActiveTab={setActiveTab}
              setSelectedPageSection={setSelectedPageSection}
              resetDatabase={resetDatabase}
              handleAddSimulatedOrder={handleAddSimulatedOrder}
              isDarkMode={isDarkMode}
            />
          )}

          {/* TAB 2: SEWING MEASUREMENTS QUEUE */}
          {activeTab === 'orders' && (
            <AdminOrders
              orders={orders}
              updateOrderStatus={updateOrderStatus}
              updateOrderNotes={updateOrderNotes}
              deleteOrder={deleteOrder}
              isDarkMode={isDarkMode}
            />
          )}

          {/* TAB 3: ROYAL APPARELS REGISTRY */}
          {activeTab === 'products' && (
            <AdminProducts
              products={products}
              categories={categories}
              productForm={productForm}
              setProductForm={setProductForm}
              isEditingProduct={isEditingProduct}
              setIsEditingProduct={setIsEditingProduct}
              productFormError={productFormError}
              productFormSuccess={productFormSuccess}
              saveProduct={saveProduct}
              deleteProduct={deleteProduct}
              isDarkMode={isDarkMode}
            />
          )}

          {/* TAB 4: GROOM CATEGORIES */}
          {activeTab === 'categories' && (
            <div className="space-y-6 text-left">
              <div className={`p-6 rounded-2xl border ${
                isDarkMode ? 'bg-zinc-900/60 border-zinc-805' : 'bg-white border-neutral-150'
              }`}>
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-4 pb-4 border-b border-dashed border-neutral-100/10">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-[#C5A059] uppercase tracking-wider flex items-center gap-1.5">
                      <Folder size={18} /> Grooms Apparel Divisions
                    </h3>
                  </div>
                  <button
                    onClick={() => {
                      setIsAddingCat(true);
                      setEditingCat(null);
                      setCatForm({ id: '', name: '', desc: '', img: '', path: '' });
                      setCatError('');
                    }}
                    className="bg-[#C5A059] hover:bg-[#b08d4b] text-white text-[10px] font-mono uppercase tracking-widest font-bold py-2 px-4 rounded-lg cursor-pointer max-w-fit"
                  >
                    + Add New Category
                  </button>
                </div>

                <p className="text-xs text-neutral-400 font-serif leading-relaxed mb-6 font-light">
                  Manage departments across Dulha House catalogs. Values appended dynamically appear on filters.
                </p>

                {/* Add Category Drawer Form */}
                {(isAddingCat || editingCat) && (
                  <div className={`p-5 rounded-xl border mb-6 grid grid-cols-1 md:grid-cols-2 gap-4 ${
                    isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-stone-50 border-neutral-250'
                  }`}>
                    {catError && <div className="md:col-span-2 text-xs text-red-400 font-mono">⚠️ {catError}</div>}
                    
                    <div className="space-y-1.5 text-xs">
                      <label className="font-mono uppercase font-bold block text-neutral-400">Category Label *</label>
                      <input
                        type="text"
                        value={catForm.name}
                        onChange={(e) => {
                          const n = e.target.value;
                          setCatForm(p => ({
                            ...p, name: n,
                            id: editingCat ? p.id : n.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-'),
                            path: editingCat ? p.path : `/${n.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-')}`
                          }));
                        }}
                        className={`w-full p-2 rounded ${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-white'}`}
                      />
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <label className="font-mono uppercase font-brand font-bold block text-neutral-400">Slug ID Coordinate *</label>
                      <input
                        type="text"
                        disabled={!!editingCat}
                        value={catForm.id}
                        className="w-full p-2 rounded bg-neutral-100 font-mono disabled:opacity-50 text-neutral-600 cursor-not-allowed"
                      />
                    </div>

                    <div className="space-y-1.5 text-xs md:col-span-2">
                      <label className="font-mono uppercase block text-neutral-400">Slogan Description Subtitle *</label>
                      <input
                        type="text"
                        value={catForm.desc}
                        onChange={(e) => setCatForm(p => ({ ...p, desc: e.target.value }))}
                        className={`w-full p-2 rounded ${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-white'}`}
                      />
                    </div>

                    <div className="space-y-1.5 text-xs md:col-span-2">
                      <label className="font-mono uppercase block text-neutral-400">Image Cover URL</label>
                      <input
                        type="text"
                        value={catForm.img}
                        onChange={(e) => setCatForm(p => ({ ...p, img: e.target.value }))}
                        className={`w-full p-2 rounded ${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-white'}`}
                      />
                    </div>

                    <div className="md:col-span-2 flex justify-end gap-2.5 pt-2 text-xs">
                      <button onClick={() => { setIsAddingCat(false); setEditingCat(null); }} className="px-3 py-1.5 border hover:bg-neutral-100 rounded">Cancel</button>
                      <button onClick={saveCategoryForm} className="px-4 py-1.5 bg-[#C5A059] text-white rounded">Apply</button>
                    </div>
                  </div>
                )}

                {/* Category department block lists */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {(categories || []).map(cat => (
                    <div key={cat.id} className={`p-4 rounded-xl border flex flex-col justify-between ${
                      isDarkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-stone-50 border-neutral-150 shadow-sm'
                    }`}>
                      <div className="space-y-3.5">
                        <img src={cat.img || 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35'} alt="" className="w-full h-32 object-cover rounded-lg border border-neutral-100/10" referrerPolicy="no-referrer" />
                        <div className="space-y-0.5">
                          <h4 className="font-serif font-bold text-[#C5A059]">{cat.name}</h4>
                          <p className="text-[10px] text-neutral-400 italic line-clamp-1">"{cat.desc}"</p>
                        </div>
                      </div>

                      <div className="flex gap-2 border-t border-neutral-100/10 pt-3 mt-4 text-[10px] uppercase font-mono">
                        <button onClick={() => startEditCategory(cat)} className="flex-1 py-1 bg-[#C5A059]/10 text-[#C5A059] rounded">Edit</button>
                        <button onClick={() => handleRemoveCategory(cat.id)} className="flex-1 py-1 bg-red-950/10 text-red-400 rounded">Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: CUSTOMERS & MEMBERS REGISTER */}
          {activeTab === 'customers' && (
            <div className="space-y-6 text-left">
              <div className={`p-6 rounded-2xl border ${
                isDarkMode ? 'bg-zinc-900/60 border-zinc-805' : 'bg-white border-neutral-150'
              }`}>
                <h3 className="font-serif text-lg font-bold text-[#C5A059] uppercase tracking-wider mb-6">
                  Loyalty Points & Referrals ledger
                </h3>

                <div className="overflow-x-auto text-xs">
                  <table className="w-full text-left">
                    <thead className="text-[9px] font-mono uppercase text-neutral-400 tracking-wider font-semibold border-b">
                      <tr>
                        <th className="pb-3">Groom Member Profile</th>
                        <th className="pb-3 text-center">Referral Code</th>
                        <th className="pb-3 text-center">Referrer Upline</th>
                        <th className="pb-3 text-center">Custom Fits Made</th>
                        <th className="pb-3 text-right">Referral Points Balance</th>
                        <th className="pb-3 text-right">Ledger Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100/10">
                      {(customers || []).map((c) => (
                        <tr key={c.id} className="hover:bg-[#C5A059]/5 transition-colors">
                          <td className="py-3.5 space-y-0.5">
                            <strong className="text-sm font-bold block">{c.fullName || "Groom Member"}</strong>
                            <span className="text-[10.5px] text-neutral-400 font-mono block">{c.email}</span>
                          </td>
                          <td className="py-3.5 text-center font-mono text-zinc-100 text-[#C5A059] uppercase font-bold">
                            {c.referralCode || 'None'}
                          </td>
                          <td className="py-3.5 text-center font-mono text-zinc-350 italic">
                            {c.referredByCode || 'None'}
                          </td>
                          <td className="py-3.5 text-center font-bold">
                            {(orders || []).filter(o => o.customerId === c.id).length}
                          </td>
                          <td className="py-3.5 text-right font-mono font-bold text-emerald-400">
                            {c.points || 0} pts
                          </td>
                          <td className="py-3.5 text-right">
                            {adjustingPointsCustomerId === c.id ? (
                              <div className="flex items-center gap-1 bg-neutral-900/40 p-1.5 rounded-lg border max-w-fit ml-auto">
                                <input
                                  type="number"
                                  value={pointsAdjustmentValue}
                                  onChange={(e) => setPointsAdjustmentValue(Number(e.target.value))}
                                  className="w-16 p-1 bg-[#1c1c1c] border border-neutral-700 text-white rounded text-xs text-center"
                                />
                                <button
                                  onClick={async () => {
                                    await updateCustomerPoints(c.id, pointsAdjustmentValue);
                                    setAdjustingPointsCustomerId(null);
                                  }}
                                  className="p-1 px-2.5 bg-emerald-700 text-white text-[10px] rounded uppercase font-bold"
                                >
                                  OK
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  setAdjustingPointsCustomerId(c.id);
                                  setPointsAdjustmentValue(c.points || 0);
                                }}
                                className="text-xs text-[#C5A059] hover:underline font-mono"
                              >
                                Modify Points
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: CLIENT DIARIES / REVIEW MODERATORS */}
          {activeTab === 'reviews' && (
            <div className="space-y-6 text-left">
              {/* Form trigger block */}
              <div className={`p-6 rounded-2xl border transition-all duration-300 ${
                isEditingReview 
                  ? (isDarkMode ? 'bg-zinc-900/90 border-[#C5A059]' : 'bg-[#C5A059]/5 border-[#C5A059]')
                  : (isDarkMode ? 'bg-zinc-900/60 border-zinc-805' : 'bg-white border-[#C5A059]/30')
              }`}>
                <div className="flex justify-between items-center mb-6 flex-wrap gap-2">
                  <h3 className="font-serif text-lg font-bold text-[#C5A059] uppercase tracking-wider">
                    {isEditingReview ? `Alter Review Log` : 'Register New Wedding Client diary'}
                  </h3>
                  {isEditingReview && (
                    <span className="font-mono text-[10px] bg-[#C5A059] text-white px-2.5 py-1 rounded uppercase tracking-wider animate-pulse">
                      Focusing Alias: {reviewForm.author}
                    </span>
                  )}
                </div>
                <form onSubmit={saveReview} className="grid grid-cols-1 md:grid-cols-4 gap-5 text-xs">
                  <div className="space-y-1">
                    <label className="text-stone-400 block font-bold font-mono uppercase font-semibold">Client Name *</label>
                    <input 
                      type="text" 
                      value={reviewForm.author || ''} 
                      onChange={e => setReviewForm(p => ({ ...p, author: e.target.value }))} 
                      className="w-full p-2 rounded border bg-white text-black font-sans shadow-sm border-neutral-300 focus:border-[#C5A059] focus:outline-none focus:ring-1 focus:ring-[#C5A059] font-medium" 
                      id="review-author-input-field"
                      required 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-stone-400 block font-bold font-mono uppercase font-semibold">Groom City / Location</label>
                    <input 
                      type="text" 
                      value={reviewForm.location || ''} 
                      onChange={e => setReviewForm(p => ({ ...p, location: e.target.value }))} 
                      className="w-full p-2 rounded border bg-white text-black font-sans shadow-sm border-neutral-300 focus:border-[#C5A059] focus:outline-none focus:ring-1 focus:ring-[#C5A059] font-medium" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-stone-400 block font-bold font-mono uppercase font-semibold">Outfits Selection worn *</label>
                    <input 
                      type="text" 
                      value={reviewForm.outfitWorn || ''} 
                      onChange={e => setReviewForm(p => ({ ...p, outfitWorn: e.target.value }))} 
                      className="w-full p-2 rounded border bg-white text-black font-sans shadow-sm border-neutral-300 focus:border-[#C5A059] focus:outline-none focus:ring-1 focus:ring-[#C5A059] font-medium" 
                      placeholder="e.g. Shalwar Suit" 
                      required 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-stone-400 block font-bold font-mono uppercase font-semibold">Portrait / Photo URL</label>
                    <input 
                      type="url" 
                      value={reviewForm.image || ''} 
                      onChange={e => setReviewForm(p => ({ ...p, image: e.target.value }))} 
                      className="w-full p-2 rounded border bg-white text-black font-sans shadow-sm border-neutral-300 focus:border-[#C5A059] focus:outline-none focus:ring-1 focus:ring-[#C5A059] font-medium" 
                      placeholder="e.g. https://images.unsplash.com/..." 
                    />
                  </div>
                  <div className="md:col-span-4 space-y-1">
                    <label className="text-stone-400 block font-bold font-mono uppercase font-semibold">Inspirational narrative diary text *</label>
                    <textarea 
                      rows={3} 
                      value={reviewForm.text || ''} 
                      onChange={e => setReviewForm(p => ({ ...p, text: e.target.value }))} 
                      className="w-full p-2.5 rounded border bg-white text-black font-sans shadow-sm border-neutral-300 focus:border-[#C5A059] focus:outline-none focus:ring-1 focus:ring-[#C5A059] font-medium" 
                      required 
                    />
                  </div>
                  <div className="md:col-span-4 flex justify-end gap-3 pt-2">
                    {isEditingReview && (
                      <button 
                        type="button" 
                        onClick={() => {
                          setReviewForm({
                            id: '', author: '', location: '', rating: 5, text: '', staffMentioned: '', outfitWorn: '', image: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=400'
                          });
                          setIsEditingReview(false);
                        }}
                        className="bg-zinc-600 hover:bg-zinc-500 text-white px-5 py-2 rounded-lg font-mono text-xs uppercase tracking-wider cursor-pointer"
                      >
                        Cancel Edit
                      </button>
                    )}
                    <button type="submit" className="bg-[#C5A059] hover:bg-[#b08d4b] text-white px-5 py-2 rounded-lg font-mono text-xs uppercase tracking-wider cursor-pointer font-bold">
                      {isEditingReview ? 'Apply Alteration' : 'Submit Diary'}
                    </button>
                  </div>
                </form>
              </div>

              {/* Client Diaries Operation Audit Box */}
              <div className={`p-5 rounded-2xl border transition-all duration-300 ${
                isDarkMode ? 'bg-zinc-900/40 border-zinc-805 text-white' : 'bg-white border-[#C5A059]/30 text-neutral-800'
              }`}>
                <div className="flex justify-between items-center mb-3 flex-wrap gap-2">
                  <h4 className="font-serif text-sm font-bold text-[#C5A059] uppercase tracking-wider">
                    Atelier Client Alias Ledger (Edited/Deleted Status)
                  </h4>
                  <span className="font-mono text-[9px] bg-neutral-100 dark:bg-zinc-950 text-[#C5A059] px-2 py-0.5 rounded uppercase font-semibold">
                    Real-time Audit
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400 mb-4 leading-relaxed font-sans">
                  The ledger automatically tracks state updates to client alias directories. Real-time logging determines whether a custom wedding story has been modified or permanently deleted from our databases.
                </p>
                {auditLogs.length === 0 ? (
                  <div className="text-[10px] font-mono text-stone-500 py-3 border border-dashed border-zinc-500/20 rounded-lg text-center bg-zinc-900/5">
                    No active modifications or deletions recorded in the current session.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {auditLogs.map(log => (
                      <div key={log.id} className={`p-2 rounded-lg border text-[10px] font-mono flex items-center justify-between ${
                        log.action === 'EDITED'
                          ? (isDarkMode ? 'bg-amber-950/15 border-amber-550/30 text-amber-50' : 'bg-amber-50 border-amber-250 text-amber-800')
                          : (isDarkMode ? 'bg-red-950/15 border-red-500/30 text-red-100' : 'bg-red-50 border-red-250 text-red-850')
                      }`}>
                        <div className="flex items-center gap-2">
                          <span className={`font-bold px-1.5 py-0.5 rounded text-[8px] tracking-wide text-white ${
                            log.action === 'EDITED' ? 'bg-amber-600' : 'bg-red-650'
                          }`}>
                            {log.action}
                          </span>
                          <span className="font-bold font-sans">{log.alias}</span>
                        </div>
                        <span className="text-[8px] text-neutral-500">{log.timestamp}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Mod list reviews grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {(reviews || []).map(rev => {
                  const isCurrentlyEditing = isEditingReview && reviewForm.id === rev.id;
                  const isCurrentlyDeleting = deletingReviewId === rev.id;

                  return (
                    <div 
                      key={rev.id} 
                      className={`p-4 rounded-xl border flex flex-col justify-between relative overflow-hidden transition-all duration-300 ${
                        isCurrentlyEditing
                          ? (isDarkMode ? 'bg-[#C5A059]/10 border-[#C5A059] shadow-inner scale-[1.02] ring-1 ring-[#C5A059]' : 'bg-[#C5A059]/5 border-[#C5A059] shadow-md scale-[1.02] ring-1 ring-[#C5A059]/40')
                          : isCurrentlyDeleting
                          ? 'opacity-40 border-red-500 bg-red-500/5 scale-[0.98]'
                          : isDarkMode 
                          ? 'bg-zinc-900 border-zinc-805 text-white hover:border-zinc-700 hover:shadow-lg' 
                          : 'bg-white border-neutral-150 text-neutral-700 hover:border-[#C5A059]/50 hover:shadow-lg'
                      }`}
                    >
                      {/* Interactive operation state badges */}
                      {isCurrentlyEditing && (
                        <div className="absolute top-2 right-2 bg-[#C5A059] text-white text-[8px] font-mono tracking-wider px-2 py-0.5 rounded uppercase font-bold animate-pulse shadow">
                          ✏️ Editing State
                        </div>
                      )}
                      {isCurrentlyDeleting && (
                        <div className="absolute top-2 right-2 bg-red-600 text-white text-[8px] font-mono tracking-wider px-2 py-0.5 rounded uppercase font-bold animate-pulse shadow">
                          🗑️ Deleting...
                        </div>
                      )}
                      {!isCurrentlyEditing && !isCurrentlyDeleting && rev.isEdited && (
                        <div className="absolute top-2 right-2 bg-amber-500 text-white text-[8px] font-mono tracking-wider px-2 py-0.5 rounded uppercase font-bold shadow">
                          ✍️ Edited Alias
                        </div>
                      )}

                      <div className="space-y-3">
                        <img src={rev.image} alt="" className="w-full h-40 object-cover rounded-lg" referrerPolicy="no-referrer" />
                        <div className="space-y-1.5">
                          <div className="flex gap-1 text-[#C5A059] text-xs font-bold leading-none">{'★'.repeat(rev.rating)}</div>
                          <h4 className="font-serif font-bold text-sm text-[#C5A059]">{rev.author} <span className="text-[10px] text-neutral-400 font-sans font-light">({rev.location})</span></h4>
                          <p className={`text-[11px] leading-relaxed italic ${
                            isDarkMode ? 'text-zinc-300' : 'text-neutral-600'
                          }`}>
                            "{rev.text}"
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-2 border-t border-neutral-100/10 pt-3 mt-4 text-[10px] font-mono">
                        <button 
                          onClick={() => { 
                            setReviewForm(rev); 
                            setIsEditingReview(true); 
                          }} 
                          className={`flex-grow py-1.5 rounded text-center transition-all cursor-pointer font-bold ${
                            isCurrentlyEditing
                              ? 'bg-[#C5A059] text-white'
                              : 'bg-[#C5A059]/10 text-[#C5A059] hover:bg-[#C5A059]/25'
                          }`}
                        >
                          {isCurrentlyEditing ? 'EDITING' : 'Modify'}
                        </button>
                        <button 
                          onClick={async () => {
                            setDeletingReviewId(rev.id);
                            const proceed = window.confirm(`Are you sure you want to permanently delete client diary for alias "${rev.author}"?`);
                            if (proceed) {
                              await deleteReview(rev.id);
                              recordAuditLog(rev.author, 'DELETED');
                            }
                            setDeletingReviewId(null);
                          }} 
                          className={`flex-grow py-1.5 rounded text-center transition-all cursor-pointer font-bold ${
                            isCurrentlyDeleting
                              ? 'bg-red-600 text-white animate-pulse'
                              : 'bg-red-950/10 text-red-410 hover:bg-red-950/20'
                          }`}
                          disabled={isCurrentlyDeleting}
                        >
                          {isCurrentlyDeleting ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 7: EVENTS & HOlIDAYS CAMPAIGNS */}
          {activeTab === 'events' && (
            <div className="space-y-6 text-left">
              <div className={`p-6 rounded-2xl border ${
                isDarkMode ? 'bg-zinc-900/60 border-zinc-805' : 'bg-white border-neutral-200'
              }`}>
                <h3 className="font-serif text-lg font-[#C5A059] uppercase tracking-wider mb-4 font-bold">
                  Cultural Holiday active coupons list
                </h3>

                <div className="space-y-3 text-xs max-w-xl">
                  {(events || []).map(ev => (
                    <div key={ev.id} className={`p-4 rounded-xl border flex items-center justify-between ${
                      ev.isActive ? 'border-amber-500 bg-amber-950/10' : 'bg-zinc-900/10 border-neutral-200/5'
                    }`}>
                      <div>
                        <h4 className="font-serif font-bold text-sm">{ev.title}</h4>
                        <span className="font-mono text-emerald-400">Coupon Code: {ev.discountCode} ({ev.discountPercentage}% Off)</span>
                      </div>
                      
                      <button
                        onClick={async () => {
                          await setActiveEvent(ev.id);
                        }}
                        className={`px-3 py-1.5 font-mono text-[9px] uppercase font-bold tracking-wider rounded-lg ${
                          ev.isActive ? 'bg-amber-500 text-zinc-950' : 'bg-zinc-800 text-zinc-400 hover:text-white'
                        }`}
                      >
                        {ev.isActive ? '✓ Active on Frontpage' : 'Activate Campaign'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: PAGE COPYWRITER CONTENT CMS */}
          {activeTab === 'pages' && (
            <div className={`p-6 rounded-2xl border flex flex-col xl:flex-row gap-6 text-left ${
              isDarkMode ? 'bg-zinc-900 border-zinc-900' : 'bg-white border-neutral-150'
            }`}>
              {/* CMS inner links */}
              <div className="w-full xl:w-64 border-r border-neutral-100/10 pr-0 xl:pr-6 space-y-1.5 text-xs font-mono">
                 {['announcement', 'hero', 'home', 'bespoke', 'diaries', 'contact', 'terms', 'about', 'brandSense', 'social', 'gazette'].map(sec => (
                  <button
                    key={sec}
                    onClick={() => setSelectedPageSection(sec as any)}
                    className={`w-full p-3 font-semibold text-left rounded-lg border transition-all duration-300 cursor-pointer uppercase tracking-widest flex items-center justify-between text-[10.5px] ${
                      selectedPageSection === sec 
                        ? 'border-[#C5A059] bg-[#C5A059]/15 text-[#C5A059] font-bold shadow-[0_0_15px_rgba(197,160,89,0.15)]' 
                        : 'border-neutral-800/40 text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/10 hover:border-neutral-700/60'
                    }`}
                  >
                    <span>{sec} Content</span>
                    {selectedPageSection === sec && <Check size={12} className="text-[#C5A059]" />}
                  </button>
                ))}
              </div>

              {/* CMS Form inputs */}
              <div className="flex-1 space-y-4 text-xs font-sans">
                <span className="text-[#C5A059] font-mono block uppercase text-[10px] tracking-widest font-bold">TEXT ENGINE / LAYOUT CONFIG EDITOR</span>
                <div className="w-full h-px bg-neutral-100/10 pb-4 mb-4" />

                {selectedPageSection === 'announcement' && (
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-stone-400 block font-bold font-mono uppercase">Top Announcement Ticker Message *</label>
                      <input type="text" value={layout.headerAnnouncement} onChange={e => updateLayout('headerAnnouncement', e.target.value)} className="w-full p-2.5 bg-neutral-50 dark:bg-zinc-950 text-white rounded border" />
                    </div>
                  </div>
                )}

                {selectedPageSection === 'home' && layout.homeIntro && (
                  <div className="space-y-6">
                    {/* Role & Permit Configuration Header block */}
                    <div className="p-4 rounded-xl bg-gradient-to-br from-[#1c1917] to-zinc-950 border border-[#C5A059]/30 space-y-3.5 shadow-md">
                      <div className="flex items-center justify-between border-b border-neutral-800 pb-2.5">
                        <div className="flex items-center gap-2">
                          <UserCheck size={16} className="text-[#C5A059]" />
                          <span className="font-serif text-[11px] font-bold text-neutral-300 uppercase tracking-wide">CMS Writing Authorization Panel</span>
                        </div>
                        <span className="text-[9px] font-mono font-bold bg-green-500/10 text-green-400 px-2 py-0.5 rounded flex items-center gap-1 uppercase">
                          ● WRITE ACCESS GRANTED
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div className="space-y-1">
                          <label className="text-stone-400 block font-bold font-mono uppercase text-[9px] tracking-wider">Activating Editor Profile Role</label>
                          <select 
                            className="w-full p-2 bg-neutral-900 border border-neutral-800 text-white text-[10.5px] font-mono rounded focus:border-[#C5A059] outline-none"
                            defaultValue="Super Administrator"
                          >
                            <option>Super Administrator</option>
                            <option>Master Pattern Draftsman</option>
                            <option>Online Fittings Director</option>
                            <option>Marketing Manager</option>
                            <option>Atelier Boutique Draper</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="text-stone-400 block font-bold font-mono uppercase text-[9px] tracking-wider">Storage Writing Mode</label>
                          <div className="flex items-center gap-2 pt-2 text-stone-300 text-[10.5px]">
                            <input 
                              type="checkbox" 
                              id="grant_perm" 
                              defaultChecked 
                              className="accent-[#C5A059] cursor-pointer" 
                            />
                            <label htmlFor="grant_perm" className="cursor-pointer font-bold select-none text-[#C5A059]">
                              Permit Asset & Picture Writes
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Establishment Tag</label>
                        <input 
                          type="text" 
                          value={layout.homeIntro.estdTag || ''} 
                          onChange={e => handleUpdateLayoutField('homeIntro', 'estdTag', e.target.value)} 
                          className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059] outline-none" 
                          placeholder="ESTD. IN SULTANI ARCADE"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Brand Header Title</label>
                        <input 
                          type="text" 
                          value={layout.homeIntro.title || ''} 
                          onChange={e => handleUpdateLayoutField('homeIntro', 'title', e.target.value)} 
                          className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059] outline-none" 
                          placeholder="Elite Groom Bespoke Tailors in Sultani Arcade"
                        />
                      </div>

                      <div className="space-y-1 md:col-span-2">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Intro Description Text</label>
                        <textarea 
                          rows={2} 
                          value={layout.homeIntro.subtitle || ''} 
                          onChange={e => handleUpdateLayoutField('homeIntro', 'subtitle', e.target.value)} 
                          className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059] outline-none" 
                          placeholder="Experience raw silks, lush micro-velvets, and Banarasi woven works..."
                        />
                      </div>

                      <div className="space-y-1 md:col-span-2">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Traditional Craft Creed Quote</label>
                        <textarea 
                          rows={2} 
                          value={layout.homeIntro.quote || ''} 
                          onChange={e => handleUpdateLayoutField('homeIntro', 'quote', e.target.value)} 
                          className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059] outline-none italic text-stone-300 font-serif" 
                          placeholder="Each stitch is an echo..."
                        />
                      </div>

                      <div className="space-y-1 md:col-span-2">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Atelier Concept Story Paragraph 1</label>
                        <textarea 
                          rows={3} 
                          value={layout.homeIntro.paragraph1 || ''} 
                          onChange={e => handleUpdateLayoutField('homeIntro', 'paragraph1', e.target.value)} 
                          className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059] outline-none leading-relaxed" 
                          placeholder="About physical-pattern drawings and Lahore drapers..."
                        />
                      </div>

                      <div className="space-y-1 md:col-span-2">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Atelier Concept Story Paragraph 2</label>
                        <textarea 
                          rows={2} 
                          value={layout.homeIntro.paragraph2 || ''} 
                          onChange={e => handleUpdateLayoutField('homeIntro', 'paragraph2', e.target.value)} 
                          className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059] outline-none leading-relaxed" 
                          placeholder="About globally structured consultation and free insured DHL couriers..."
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Fitting Badge 1 Metric</label>
                        <input 
                          type="text" 
                          value={layout.homeIntro.badge1Number || ''} 
                          onChange={e => handleUpdateLayoutField('homeIntro', 'badge1Number', e.target.value)} 
                          className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059] outline-none font-mono text-[11px]" 
                          placeholder="100%"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Fitting Badge 1 Label</label>
                        <input 
                          type="text" 
                          value={layout.homeIntro.badge1Text || ''} 
                          onChange={e => handleUpdateLayoutField('homeIntro', 'badge1Text', e.target.value)} 
                          className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059] outline-none font-mono text-[11px]" 
                          placeholder="Pure Raw Silk"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Fitting Badge 2 Metric</label>
                        <input 
                          type="text" 
                          value={layout.homeIntro.badge2Number || ''} 
                          onChange={e => handleUpdateLayoutField('homeIntro', 'badge2Number', e.target.value)} 
                          className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059] outline-none font-mono text-[11px]" 
                          placeholder="Bespoke"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Fitting Badge 2 Label</label>
                        <input 
                          type="text" 
                          value={layout.homeIntro.badge2Text || ''} 
                          onChange={e => handleUpdateLayoutField('homeIntro', 'badge2Text', e.target.value)} 
                          className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059] outline-none font-mono text-[11px]" 
                          placeholder="Virtual Calibration"
                        />
                      </div>

                      <div className="space-y-1 md:col-span-2">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Showcase Button Text</label>
                        <input 
                          type="text" 
                          value={layout.homeIntro.buttonText || ''} 
                          onChange={e => handleUpdateLayoutField('homeIntro', 'buttonText', e.target.value)} 
                          className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059] outline-none" 
                          placeholder="Coordinate Personal Fitting"
                        />
                      </div>

                      <div className="space-y-1 md:col-span-2">
                        <label className="text-[#C5A059] block font-bold font-mono uppercase text-[10px] tracking-widest pt-2 flex items-center gap-1">
                          <ImageIcon size={12} /> Brand Collage Images (Unsplash or CDN URLs)
                        </label>
                        <div className="w-full h-px bg-neutral-800 mb-2" />
                      </div>

                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Showcase Image 1 (Left Primary URL)</label>
                        <input 
                          type="text" 
                          value={layout.homeIntro.image1 || ''} 
                          onChange={e => handleUpdateLayoutField('homeIntro', 'image1', e.target.value)} 
                          className="w-full p-2.5 bg-zinc-950/80 text-white font-mono rounded border border-neutral-800 text-[10.5px] focus:border-[#C5A059] outline-none" 
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Showcase Image 2 (Right Detailed URL)</label>
                        <input 
                          type="text" 
                          value={layout.homeIntro.image2 || ''} 
                          onChange={e => handleUpdateLayoutField('homeIntro', 'image2', e.target.value)} 
                          className="w-full p-2.5 bg-zinc-950/80 text-white font-mono rounded border border-neutral-800 text-[10.5px] focus:border-[#C5A059] outline-none" 
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Floating Overlay Badge Title</label>
                        <input 
                          type="text" 
                          value={layout.homeIntro.overlayBadgeText || ''} 
                          onChange={e => handleUpdateLayoutField('homeIntro', 'overlayBadgeText', e.target.value)} 
                          className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059] outline-none" 
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Floating Overlay Body Copy</label>
                        <input 
                          type="text" 
                          value={layout.homeIntro.overlayBodyText || ''} 
                          onChange={e => handleUpdateLayoutField('homeIntro', 'overlayBodyText', e.target.value)} 
                          className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059] outline-none" 
                        />
                      </div>
                    </div>

                    {/* Dynamic Synchronized Live Preview of Section 2 */}
                    <div className="mt-8 border border-[#C5A059]/30 rounded-2xl bg-zinc-950 overflow-hidden relative shadow-lg">
                      <div className="px-5 py-2.5 bg-[#C5A059]/15 border-b border-[#C5A059]/20 flex items-center justify-between text-[10px] font-mono text-[#C5A059] uppercase tracking-wider font-bold animate-pulse">
                        <span>💎 Brand Heritage Story Interactive Preview</span>
                        <span className="bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded text-[8.5px] font-mono">● LIVE CMS SYNCHRONIZED</span>
                      </div>
                      
                      <div className="p-6 md:p-8 bg-[#121212] text-left space-y-6">
                        <div className="space-y-2.5 border-b border-neutral-900 pb-5">
                          <span className="text-[9px] uppercase font-mono tracking-[0.35em] text-[#C5A059] font-bold block">
                            {layout.homeIntro.estdTag || 'ESTD. IN SULTANI ARCADE'}
                          </span>
                          <h4 className="font-serif text-xl md:text-2xl font-light text-white tracking-wide">
                            {layout.homeIntro.title || 'Bespoke Tailors of Mall Road'}
                          </h4>
                          <p className="font-serif text-xs text-neutral-400 leading-relaxed italic border-l-2 border-[#C5A059]/55 pl-3.5 pt-1">
                            "{layout.homeIntro.quote || 'No stitching sample is rushed...'}"
                          </p>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-[11.5px] font-serif text-neutral-350 leading-relaxed font-light">
                          <p className="whitespace-pre-line">{layout.homeIntro.paragraph1 || 'Atelier background story...'}</p>
                          <p className="whitespace-pre-line">{layout.homeIntro.paragraph2 || 'Virtual calibration details...'}</p>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-neutral-900">
                          <div className="bg-zinc-950/40 p-3 rounded-lg border border-neutral-900">
                            <span className="text-lg font-serif text-[#C5A059] font-light block">{layout.homeIntro.badge1Number || '100%'}</span>
                            <span className="text-[8.5px] font-mono uppercase tracking-widest text-[#C5A059] block font-bold">{layout.homeIntro.badge1Text || 'Silk Threads'}</span>
                          </div>
                          <div className="bg-zinc-950/40 p-3 rounded-lg border border-neutral-900">
                            <span className="text-lg font-serif text-[#C5A059] font-light block">{layout.homeIntro.badge2Number || 'Bespoke'}</span>
                            <span className="text-[8.5px] font-mono uppercase tracking-widest text-[#C5A059] block font-bold">{layout.homeIntro.badge2Text || 'Tailoring'}</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mt-2">
                          <div className="aspect-[4/3] bg-zinc-900 border border-neutral-800 rounded-lg overflow-hidden">
                            <img src={layout.homeIntro.image1 || 'https://images.unsplash.com/photo-1597113366853-fc192075a46f'} className="w-full h-full object-cover" alt="" />
                          </div>
                          <div className="aspect-[4/3] bg-zinc-900 border border-neutral-800 rounded-lg overflow-hidden flex flex-col justify-center p-3 text-center bg-black/60 relative">
                            <img src={layout.homeIntro.image2 || 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2'} className="absolute inset-0 w-full h-full object-cover opacity-25" alt="" />
                            <div className="relative z-10 text-left">
                              <span className="text-[8px] font-mono block uppercase text-[#C5A059] font-bold">({layout.homeIntro.overlayBadgeText || 'Fits Guaranteed'})</span>
                              <p className="text-[9.5px] text-stone-300 tracking-tight leading-snug mt-1 font-sans">{layout.homeIntro.overlayBodyText || 'Tailoring buffers included...'}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {selectedPageSection === 'hero' && (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center bg-[#C5A059]/10 p-4 rounded-xl border border-dashed border-[#C5A059]/30">
                      <div>
                        <h4 className="font-serif font-bold text-sm text-[#C5A059]">Active Storefront Image Slides</h4>
                        <p className="text-[10px] text-neutral-400">Manage carousel items visible on main showcase header</p>
                      </div>
                      <button onClick={handleAddHeroSlide} className="px-3.5 py-1.5 bg-[#C5A059] text-white rounded-lg flex items-center gap-1 font-mono hover:bg-[#b08d4b] uppercase text-[9.5px]">
                        + Add Slide
                      </button>
                    </div>

                    <div className="space-y-4">
                      {layout.heroSlides.map((slide, sIdx) => (
                        <div key={sIdx} className="p-4 rounded-xl border bg-black/40 border-neutral-100/10 space-y-3 relative">
                          <div className="flex justify-between">
                            <span className="font-mono text-[9px] uppercase font-bold bg-[#C5A059]/10 text-[#C5A059] px-2 py-0.5 rounded">Seq ID #{sIdx + 1}</span>
                            <button onClick={() => handleDeleteHeroSlide(sIdx)} className="text-red-400 font-mono text-[10px] uppercase">Wipe Slide</button>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                            <div className="space-y-1">
                              <label className="text-neutral-500 font-mono">Accent Label Tag</label>
                              <input type="text" value={slide.tag} onChange={e => handleUpdateHeroSlide(sIdx, 'tag', e.target.value)} className="w-full p-2 border bg-[#111] text-white" />
                            </div>
                            <div className="space-y-1">
                              <label className="text-neutral-500 font-mono">Title Overlay Head</label>
                              <input type="text" value={slide.title} onChange={e => handleUpdateHeroSlide(sIdx, 'title', e.target.value)} className="w-full p-2 border bg-[#111] text-white" />
                            </div>
                            <div className="md:col-span-2 space-y-1">
                              <label className="text-neutral-500 font-mono">Large Picture Cover Image URL</label>
                              <input type="text" value={slide.image} onChange={e => handleUpdateHeroSlide(sIdx, 'image', e.target.value)} className="w-full p-2 border bg-[#111] font-mono text-[9px] text-white" />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedPageSection === 'bespoke' && layout.bespokePage && (
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-stone-400 block font-bold font-mono">Consultation page Intro tagline</label>
                      <input type="text" value={layout.bespokePage.tag} onChange={e => handleUpdateLayoutField('bespokePage', 'tag', e.target.value)} className="w-full p-2 bg-[#111] text-white border" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-stone-400 block font-bold font-mono">Imperial Section Title</label>
                      <input type="text" value={layout.bespokePage.title} onChange={e => handleUpdateLayoutField('bespokePage', 'title', e.target.value)} className="w-full p-2 bg-[#111] text-white border" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-stone-400 block font-bold font-mono">Warning notice / Sewing durations alerts</label>
                      <input type="text" value={layout.bespokePage.durationNotice} onChange={e => handleUpdateLayoutField('bespokePage', 'durationNotice', e.target.value)} className="w-full p-2 bg-[#111] text-white border text-amber-500" />
                    </div>
                  </div>
                )}

                {/* Page sub-section editors for diaries, contact, terms, about, brandSense, and social links */}
                {selectedPageSection === 'diaries' && layout.clientDiaryPage && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Page Accent Tag</label>
                        <input type="text" value={layout.clientDiaryPage.tag || ''} onChange={e => handleUpdateLayoutField('clientDiaryPage', 'tag', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Page Header Title</label>
                        <input type="text" value={layout.clientDiaryPage.title || ''} onChange={e => handleUpdateLayoutField('clientDiaryPage', 'title', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]" />
                      </div>
                      <div className="md:col-span-2 space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Description Text</label>
                        <textarea rows={2} value={layout.clientDiaryPage.description || ''} onChange={e => handleUpdateLayoutField('clientDiaryPage', 'description', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Review Section Tag</label>
                        <input type="text" value={layout.clientDiaryPage.reviewTag || ''} onChange={e => handleUpdateLayoutField('clientDiaryPage', 'reviewTag', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Review Section Title</label>
                        <input type="text" value={layout.clientDiaryPage.reviewTitle || ''} onChange={e => handleUpdateLayoutField('clientDiaryPage', 'reviewTitle', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Lookbook Grid Accent Tag</label>
                        <input type="text" value={layout.clientDiaryPage.lookbookTag || ''} onChange={e => handleUpdateLayoutField('clientDiaryPage', 'lookbookTag', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Lookbook Grid Section Title</label>
                        <input type="text" value={layout.clientDiaryPage.lookbookTitle || ''} onChange={e => handleUpdateLayoutField('clientDiaryPage', 'lookbookTitle', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">CTA Box Header Title</label>
                        <input type="text" value={layout.clientDiaryPage.ctaTitle || ''} onChange={e => handleUpdateLayoutField('clientDiaryPage', 'ctaTitle', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">CTA Box Button Text</label>
                        <input type="text" value={layout.clientDiaryPage.ctaButtonText || ''} onChange={e => handleUpdateLayoutField('clientDiaryPage', 'ctaButtonText', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]" />
                      </div>
                      <div className="md:col-span-2 space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">CTA Box Subtitle Message</label>
                        <input type="text" value={layout.clientDiaryPage.ctaSubtitle || ''} onChange={e => handleUpdateLayoutField('clientDiaryPage', 'ctaSubtitle', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059]" />
                      </div>
                    </div>

                    <div className="mt-8 border border-[#C5A059]/25 rounded-xl bg-zinc-950 overflow-hidden relative">
                      <div className="px-4 py-2 bg-[#C5A059]/10 border-b border-[#C5A059]/20 flex items-center justify-between text-[10px] font-mono text-[#C5A059] uppercase tracking-wider">
                        <span>💎 Storefront Testimonial Section Live Preview</span>
                        <span className="animate-pulse bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded text-[8px] font-bold">● Live Sync</span>
                      </div>
                      <div className="p-8 text-center bg-[#121212] space-y-4">
                        <span className="text-[9px] uppercase font-mono tracking-[0.3em] text-[#C5A059] block">
                          {layout.clientDiaryPage.reviewTag || 'CLIENT DIARIES'}
                        </span>
                        <h3 className="font-serif text-xl sm:text-2xl font-light text-white tracking-wide">
                          {layout.clientDiaryPage.reviewTitle || 'Praise From Royal Grooms'}
                        </h3>
                        <div className="w-12 h-[1px] bg-[#C5A059] mx-auto my-2" />
                        <p className="font-serif text-sm text-neutral-300 italic max-w-xl mx-auto">
                          "I walked directly into the Lahore arcade store. Mr. Faizan worked with me for an hour to pick the deep emerald micro-velvet fabric. The fitting contours are masterpieces."
                        </p>
                        <div className="text-xs font-mono uppercase tracking-widest text-[#C5A059] text-[9px]">
                          Muhammad Bilal — Fitted in Bespoke Velvet Sherwani
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {selectedPageSection === 'contact' && layout.contactPage && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Contact Topic Tag</label>
                        <input type="text" value={layout.contactPage.tag || ''} onChange={e => handleUpdateLayoutField('contactPage', 'tag', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059]" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Main Contact title</label>
                        <input type="text" value={layout.contactPage.title || ''} onChange={e => handleUpdateLayoutField('contactPage', 'title', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059]" />
                      </div>
                      <div className="md:col-span-2 space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Main Contact Description</label>
                        <textarea rows={2} value={layout.contactPage.description || ''} onChange={e => handleUpdateLayoutField('contactPage', 'description', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059]" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Store address (Lahore Arcade)</label>
                        <input type="text" value={layout.contactPage.address || ''} onChange={e => handleUpdateLayoutField('contactPage', 'address', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059]" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Customer Phone helpline</label>
                        <input type="text" value={layout.contactPage.phone || ''} onChange={e => handleUpdateLayoutField('contactPage', 'phone', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059]" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">WhatsApp Contact hotline link</label>
                        <input type="text" value={layout.contactPage.whatsapp || ''} onChange={e => handleUpdateLayoutField('contactPage', 'whatsapp', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059]" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Atelier Official Email</label>
                        <input type="text" value={layout.contactPage.email || ''} onChange={e => handleUpdateLayoutField('contactPage', 'email', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059]" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Weekday Open timings</label>
                        <input type="text" value={layout.contactPage.hoursWeekday || ''} onChange={e => handleUpdateLayoutField('contactPage', 'hoursWeekday', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059]" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Weekend Open timings</label>
                        <input type="text" value={layout.contactPage.hoursWeekend || ''} onChange={e => handleUpdateLayoutField('contactPage', 'hoursWeekend', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059]" />
                      </div>
                    </div>

                    <div className="mt-8 border border-[#C5A059]/25 rounded-xl bg-zinc-950 overflow-hidden relative">
                      <div className="px-4 py-2 bg-[#C5A059]/10 border-b border-[#C5A059]/20 flex items-center justify-between text-[10px] font-mono text-[#C5A059] uppercase tracking-wider">
                        <span>💎 Storefront Contact Bento Live Preview</span>
                        <span className="animate-pulse bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded text-[8px] font-bold">● Live Sync</span>
                      </div>
                      <div className="p-6 bg-[#161616] grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <span className="text-[9px] uppercase font-mono tracking-wider text-[#C5A059]">{layout.contactPage.tag || 'CONTACT'}</span>
                          <h4 className="font-serif text-lg text-white">{layout.contactPage.title || 'Visit Our Atelier'}</h4>
                          <p className="text-xs text-neutral-400 italic">"{layout.contactPage.description || 'Talk to drapers'}"</p>
                        </div>
                        <div className="p-4 bg-zinc-900 rounded border border-neutral-800 text-xs space-y-2">
                          <div><strong className="text-[#C5A059] font-mono">Boutique:</strong> <span className="text-neutral-300">{layout.contactPage.address || 'Arcade Store'}</span></div>
                          <div><strong className="text-[#C5A059] font-mono">Mobile Hotline:</strong> <span className="text-white">{layout.contactPage.phone || '+92'}</span></div>
                          <div><strong className="text-[#C5A059] font-mono">Hours Weekday:</strong> <span className="text-neutral-300">{layout.contactPage.hoursWeekday || '12pm-10pm'}</span></div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {selectedPageSection === 'terms' && (
                  <div className="space-y-6">
                    <div className="space-y-4">
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Terms of Service Document Copy</label>
                        <textarea rows={4} value={layout.termsOfService || ''} onChange={e => updateLayout('termsOfService', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059] font-mono text-xs" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Privacy Policy Document Copy</label>
                        <textarea rows={4} value={layout.privacyPolicy || ''} onChange={e => updateLayout('privacyPolicy', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059] font-mono text-xs" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Shipping Returns & Custom Fit Alterations Policy Copy</label>
                        <textarea rows={4} value={layout.shippingReturns || ''} onChange={e => updateLayout('shippingReturns', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 focus:border-[#C5A059] font-mono text-xs" />
                      </div>
                    </div>

                    <div className="mt-8 border border-[#C5A059]/25 rounded-xl bg-zinc-950 overflow-hidden relative">
                      <div className="px-4 py-2 bg-[#C5A059]/10 border-b border-[#C5A059]/20 flex items-center justify-between text-[10px] font-mono text-[#C5A059] uppercase tracking-wider">
                        <span>💎 Custom Fits Alterations & Return Guarantee Policy Live Preview</span>
                        <span className="animate-pulse bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded text-[8px] font-bold">● Live Sync</span>
                      </div>
                      <div className="p-6 bg-[#121212] space-y-3 prose prose-invert font-serif text-xs text-neutral-300 max-w-none">
                        <h4 className="text-[#C5A059] font-serif uppercase tracking-wider font-bold mb-2">Fits & Free Alterations Insurance Policy Preview</h4>
                        <p className="whitespace-pre-line text-neutral-400 font-light leading-relaxed">
                          {layout.shippingReturns ? layout.shippingReturns.slice(0, 300) : 'Custom wedding drapes details...'}...
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {selectedPageSection === 'about' && layout.aboutPage && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Heritage Tag</label>
                        <input type="text" value={layout.aboutPage.tag || ''} onChange={e => handleUpdateLayoutField('aboutPage', 'tag', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">About Page Title</label>
                        <input type="text" value={layout.aboutPage.title || ''} onChange={e => handleUpdateLayoutField('aboutPage', 'title', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800" />
                      </div>
                      <div className="md:col-span-2 space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Atelier Mission summary</label>
                        <textarea rows={2} value={layout.aboutPage.description || ''} onChange={e => handleUpdateLayoutField('aboutPage', 'description', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Story Sub-Heading Title</label>
                        <input type="text" value={layout.aboutPage.storyTitle || ''} onChange={e => handleUpdateLayoutField('aboutPage', 'storyTitle', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Atelier Masterwork Cover Image URL</label>
                        <input type="text" value={layout.aboutPage.image || ''} onChange={e => handleUpdateLayoutField('aboutPage', 'image', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 font-mono text-[10px]" />
                      </div>
                      <div className="md:col-span-2 space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Historical Background Narrative Story content</label>
                        <textarea rows={4} value={layout.aboutPage.storyContent || ''} onChange={e => handleUpdateLayoutField('aboutPage', 'storyContent', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 leading-relaxed" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Marketing Quote Statement</label>
                        <input type="text" value={layout.aboutPage.marketingQuote || ''} onChange={e => handleUpdateLayoutField('aboutPage', 'marketingQuote', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Quote Author Name</label>
                        <input type="text" value={layout.aboutPage.marketingAuthor || ''} onChange={e => handleUpdateLayoutField('aboutPage', 'marketingAuthor', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800" />
                      </div>
                    </div>

                    <div className="mt-8 border border-[#C5A059]/25 rounded-xl bg-zinc-950 overflow-hidden relative">
                      <div className="px-4 py-2 bg-[#C5A059]/10 border-b border-[#C5A059]/20 flex items-center justify-between text-[10px] font-mono text-[#C5A059] uppercase tracking-wider">
                        <span>💎 Brand Heritage split layout Live Preview</span>
                        <span className="animate-pulse bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded text-[8px] font-bold">● Live Sync</span>
                      </div>
                      <div className="p-6 bg-[#161616] grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <span className="text-[9px] uppercase font-mono tracking-[0.25em] text-[#C5A059] block">{layout.aboutPage.tag || 'OUR STORY'}</span>
                          <h4 className="font-serif text-lg font-light text-white">{layout.aboutPage.title || 'Crafting Royal Grooms'}</h4>
                          <p className="text-xs text-neutral-400 font-light leading-relaxed whitespace-pre-line">
                            {layout.aboutPage.storyContent ? layout.aboutPage.storyContent.slice(0, 180) : 'Atelier story content...'}...
                          </p>
                        </div>
                        <div className="flex flex-col justify-between p-4 bg-zinc-900 border border-neutral-850 rounded">
                          <img src={layout.aboutPage.image || 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e'} className="w-full h-32 object-cover rounded mb-2" alt="" />
                          <p className="text-[11px] italic font-serif text-stone-300">"{layout.aboutPage.marketingQuote || 'Perfect quality guarantees'}"</p>
                          <span className="text-[9px] font-mono text-[#C5A059] block mt-1">— {layout.aboutPage.marketingAuthor || 'Creative director'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {selectedPageSection === 'brandSense' && layout.brandSensePage && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Brand Identity Tagline</label>
                        <input type="text" value={layout.brandSensePage.tag || ''} onChange={e => handleUpdateLayoutField('brandSensePage', 'tag', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Brand Page Header</label>
                        <input type="text" value={layout.brandSensePage.title || ''} onChange={e => handleUpdateLayoutField('brandSensePage', 'title', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800" />
                      </div>
                      <div className="md:col-span-2 space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Brand Philosophy Description</label>
                        <textarea rows={2} value={layout.brandSensePage.description || ''} onChange={e => handleUpdateLayoutField('brandSensePage', 'description', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Atelier Founded Year</label>
                        <input type="text" value={layout.brandSensePage.foundedYear || ''} onChange={e => handleUpdateLayoutField('brandSensePage', 'foundedYear', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 font-mono" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Philosophy Section Subhead</label>
                        <input type="text" value={layout.brandSensePage.philosophyTitle || ''} onChange={e => handleUpdateLayoutField('brandSensePage', 'philosophyTitle', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800" />
                      </div>
                      <div className="md:col-span-2 space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Design Philosophy Creed content</label>
                        <textarea rows={3} value={layout.brandSensePage.philosophyContent || ''} onChange={e => handleUpdateLayoutField('brandSensePage', 'philosophyContent', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 leading-relaxed" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Staff Section Title</label>
                        <input type="text" value={layout.brandSensePage.staffTitle || ''} onChange={e => handleUpdateLayoutField('brandSensePage', 'staffTitle', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800" />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <span className="text-[10px] font-mono text-stone-400 block uppercase font-bold">Customize Master Personnel (Artisans & Cutters)</span>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {(layout.brandSensePage.staffMembers || []).map((staff, idx) => (
                          <div key={idx} className="p-4 rounded-xl border border-neutral-850 bg-black/40 space-y-3.5 text-xs text-left">
                            <span className="font-mono text-[8px] bg-[#C5A059]/10 text-[#C5A059] px-1.5 py-0.5 rounded font-bold uppercase">Personnel ID #{idx + 1}</span>
                            <div className="space-y-2">
                              <div className="space-y-0.5">
                                <label className="text-neutral-500 font-mono text-[9px] uppercase">Artisan Name</label>
                                <input type="text" value={staff.name} onChange={e => handleUpdateStaffMember(idx, 'name', e.target.value)} className="w-full p-2 bg-[#1c1c1c] text-white border text-xs" />
                              </div>
                              <div className="space-y-0.5">
                                <label className="text-neutral-500 font-mono text-[9px] uppercase">Specialist Role</label>
                                <input type="text" value={staff.role} onChange={e => handleUpdateStaffMember(idx, 'role', e.target.value)} className="w-full p-2 bg-[#1c1c1c] text-white border text-xs" />
                              </div>
                              <div className="space-y-0.5">
                                <label className="text-neutral-500 font-mono text-[9px] uppercase">Craft Creed Quote</label>
                                <input type="text" value={staff.quote} onChange={e => handleUpdateStaffMember(idx, 'quote', e.target.value)} className="w-full p-2 bg-[#1c1c1c] text-white border text-xs" />
                              </div>
                              <div className="space-y-0.5">
                                <label className="text-neutral-500 font-mono text-[9px] uppercase">Portrait Image link</label>
                                <input type="text" value={staff.image} onChange={e => handleUpdateStaffMember(idx, 'image', e.target.value)} className="w-full p-2 bg-[#1c1c1c] text-white border text-[10px] font-mono" />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-8 border border-[#C5A059]/25 rounded-xl bg-zinc-950 overflow-hidden relative">
                      <div className="px-4 py-2 bg-[#C5A059]/10 border-b border-[#C5A059]/20 flex items-center justify-between text-[10px] font-mono text-[#C5A059] uppercase tracking-wider">
                        <span>💎 Master Artisans personnel cards Live Preview</span>
                        <span className="animate-pulse bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded text-[8px] font-bold">● Live Sync</span>
                      </div>
                      <div className="p-6 bg-[#121212] space-y-3">
                        <span className="text-[9px] font-mono tracking-wider text-[#C5A059] block uppercase text-center">{layout.brandSensePage.tag || 'SINCE 1992'}</span>
                        <h4 className="font-serif text-sm text-neutral-300 font-light text-center">{layout.brandSensePage.staffTitle || 'Atelier Master Artisans'}</h4>
                        <div className="grid grid-cols-2 gap-4 mt-4">
                          {(layout.brandSensePage.staffMembers || []).slice(0, 2).map((staff, sIdx) => (
                            <div key={sIdx} className="bg-zinc-950/80 p-3 rounded border border-neutral-900 flex items-center gap-3">
                              <img src={staff.image} className="w-10 h-10 object-cover rounded-full border border-[#C5A059]/20" alt="" />
                              <div>
                                <h5 className="font-bold text-neutral-100 text-[11px] leading-tight">{staff.name}</h5>
                                <span className="text-[8px] font-mono text-neutral-400 block uppercase tracking-wide">{staff.role}</span>
                                <span className="text-[9px] italic text-[#C5A059] mt-0.5 block truncate max-w-[130px]">"{staff.quote}"</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {selectedPageSection === 'social' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">WhatsApp Direct Chat contact url</label>
                        <input type="text" value={layout.socialLinks?.whatsapp || ''} onChange={e => handleUpdateSocialField('whatsapp', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 font-mono text-[10px]" placeholder="e.g. https://wa.me/923177500221" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Instagram lookbook profile url</label>
                        <input type="text" value={layout.socialLinks?.instagram || ''} onChange={e => handleUpdateSocialField('instagram', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 font-mono text-[10px]" placeholder="https://instagram.com/dulhahouse" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Facebook page url</label>
                        <input type="text" value={layout.socialLinks?.facebook || ''} onChange={e => handleUpdateSocialField('facebook', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 font-mono text-[10px]" placeholder="https://facebook.com/dulhahouse" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">Pinterest board link</label>
                        <input type="text" value={layout.socialLinks?.pinterest || ''} onChange={e => handleUpdateSocialField('pinterest', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 font-mono text-[10px]" placeholder="https://pinterest.com/dulhahouse" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-stone-400 block font-bold font-mono uppercase text-[10px]">YouTube video showroom link</label>
                        <input type="text" value={layout.socialLinks?.youtube || ''} onChange={e => handleUpdateSocialField('youtube', e.target.value)} className="w-full p-2.5 bg-zinc-950/80 text-white rounded border border-neutral-800 font-mono text-[10px]" placeholder="https://youtube.com/... " />
                      </div>
                    </div>

                    <div className="mt-8 border border-[#C5A059]/25 rounded-xl bg-zinc-950 overflow-hidden relative">
                      <div className="px-4 py-2 bg-[#C5A059]/10 border-b border-[#C5A059]/20 flex items-center justify-between text-[10px] font-mono text-[#C5A059] uppercase tracking-wider">
                        <span>💎 Masterfront Footer Connect Live Preview</span>
                        <span className="animate-pulse bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded text-[8px] font-bold">● Live Sync</span>
                      </div>
                      <div className="p-6 bg-[#121212] flex items-center justify-center gap-4">
                        <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest">Connect with our Lahore team:</span>
                        <div className="flex gap-2 text-xs">
                          {layout.socialLinks?.whatsapp && (
                            <span className="px-2.5 py-1.5 bg-[#C5A059]/20 border border-[#C5A059]/40 text-[#C5A059] rounded flex items-center gap-1 font-mono uppercase text-[9px] font-bold">
                              WhatsApp Active
                            </span>
                          )}
                          {layout.socialLinks?.instagram && (
                            <span className="px-2.5 py-1.5 bg-neutral-900 border border-neutral-800 text-neutral-300 rounded font-mono text-[9px] uppercase">
                              Instagram
                            </span>
                          )}
                          {layout.socialLinks?.facebook && (
                            <span className="px-2.5 py-1.5 bg-neutral-900 border border-neutral-800 text-neutral-300 rounded font-mono text-[9px] uppercase">
                              Facebook
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {selectedPageSection === 'gazette' && (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center bg-zinc-950/60 p-4 rounded-xl border border-neutral-800 flex-wrap gap-2">
                      <div>
                        <h4 className="font-serif text-sm font-bold text-neutral-200 uppercase tracking-widest">Atelier Snapshot Gazette Lookbook</h4>
                        <p className="text-[10px] text-neutral-400 mt-0.5">Edit, add or remove high fashion South Asian wedding lookbook cards featured on the Home Gazette section.</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const currentLooks = [...(layout.instagramLooks || [])];
                          currentLooks.push({
                            img: 'https://images.unsplash.com/photo-1597113366853-fc192075a46f?auto=format&fit=crop&q=80&w=600',
                            tag: '#NewHeritage',
                            desc: 'Custom detailed ethnic groom aesthetics.'
                          });
                          updateLayout('instagramLooks', currentLooks);
                        }}
                        className="px-4 py-2 bg-[#C5A059] text-zinc-950 hover:bg-[#C5A059]/90 font-mono text-[10px] uppercase font-bold tracking-wider rounded-lg transition-all duration-300 cursor-pointer"
                      >
                        + Add Custom Look
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {((layout.instagramLooks && layout.instagramLooks.length > 0) ? layout.instagramLooks : [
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
                      ]).map((item, idx) => (
                        <div key={idx} className="p-4 bg-zinc-950/40 border border-neutral-800 rounded-xl space-y-3 relative group">
                          <div className="absolute top-2.5 right-2.5 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              type="button"
                              onClick={() => {
                                if (!window.confirm("Are you sure you want to delete this look?")) return;
                                const originalLooks = (layout.instagramLooks && layout.instagramLooks.length > 0) ? layout.instagramLooks : [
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
                                const updated = originalLooks.filter((_, i) => i !== idx);
                                updateLayout('instagramLooks', updated);
                              }}
                              className="p-1.5 bg-red-950/80 hover:bg-red-900 border border-red-500/30 text-red-400 rounded-md transition-all cursor-pointer"
                              title="Delete Look"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>

                          <div className="flex justify-between items-center">
                            <span className="font-mono text-[9px] text-[#C5A059] uppercase tracking-widest font-bold">
                              Look Card #{idx + 1}
                            </span>
                          </div>

                          <div className="flex gap-4 items-start">
                            <div className="w-16 h-16 rounded-lg bg-neutral-900 overflow-hidden border border-neutral-800 shrink-0">
                              <img
                                src={item.img}
                                alt={item.desc}
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                                onError={(e) => {
                                  e.currentTarget.src = "https://images.unsplash.com/photo-1597113366853-fc192075a46f?auto=format&fit=crop&q=80&w=200";
                                }}
                              />
                            </div>
                            <div className="flex-1 space-y-2">
                              <div className="space-y-1">
                                <label className="text-stone-400 block font-bold font-mono uppercase text-[9px] tracking-wider">Image / Photo URL</label>
                                <input
                                  type="text"
                                  value={item.img}
                                  onChange={e => {
                                    const originalLooks = [...((layout.instagramLooks && layout.instagramLooks.length > 0) ? layout.instagramLooks : [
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
                                    ])];
                                    originalLooks[idx] = { ...originalLooks[idx], img: e.target.value };
                                    updateLayout('instagramLooks', originalLooks);
                                  }}
                                  className="w-full p-2 bg-neutral-900 border border-neutral-800 text-white font-mono text-[10.5px] rounded focus:border-[#C5A059] outline-none"
                                  placeholder="https://images.unsplash.com/photo-..."
                                />
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1.5">
                            <div className="space-y-1">
                              <label className="text-stone-400 block font-bold font-mono uppercase text-[9px] tracking-wider">Hashtag / Brand Tag</label>
                              <input
                                type="text"
                                value={item.tag}
                                onChange={e => {
                                  const originalLooks = [...((layout.instagramLooks && layout.instagramLooks.length > 0) ? layout.instagramLooks : [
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
                                  ])];
                                  originalLooks[idx] = { ...originalLooks[idx], tag: e.target.value };
                                  updateLayout('instagramLooks', originalLooks);
                                }}
                                className="w-full p-2 bg-neutral-900 border border-neutral-800 text-white text-[10.5px] rounded focus:border-[#C5A059] outline-none"
                                placeholder="#SultaniHeritage"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-stone-400 block font-bold font-mono uppercase text-[9px] tracking-wider">Garment Description</label>
                              <input
                                type="text"
                                value={item.desc}
                                onChange={e => {
                                  const originalLooks = [...((layout.instagramLooks && layout.instagramLooks.length > 0) ? layout.instagramLooks : [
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
                                  ])];
                                  originalLooks[idx] = { ...originalLooks[idx], desc: e.target.value };
                                  updateLayout('instagramLooks', originalLooks);
                                }}
                                className="w-full p-2 bg-neutral-900 border border-neutral-800 text-white text-[10.5px] rounded focus:border-[#C5A059] outline-none"
                                placeholder="..."
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 9: LUCKY DRAW WHEEL */}
          {activeTab === 'luckydraw' && (
            <div className="space-y-6 text-left">
              <div className={`p-6 rounded-2xl border ${
                isDarkMode ? 'bg-zinc-900/60 border-zinc-805' : 'bg-white border-neutral-150'
              }`}>
                <h3 className="font-serif text-lg font-bold text-[#C5A059] uppercase tracking-wider mb-6">
                   Loyalty Giveaway Lucky Draw Dashboard
                </h3>
                <LuckyDrawView isSystemAdminTab={true} />
              </div>
            </div>
          )}

          {/* TAB 10: CORE DATABASE PLAYGROUND SANDBOX */}
          {activeTab === 'database' && (
            <div className="space-y-6 text-left" id="database-sandbox-wrapper">
              <div className={`p-6 rounded-2xl border ${
                isDarkMode ? 'bg-zinc-900/60 border-zinc-805' : 'bg-white border-neutral-150'
              }`}>
                <h3 className="font-serif text-lg font-bold text-red-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Database size={18} /> Core Sandbox Database Operations
                </h3>
                <div className="w-12 h-0.5 bg-red-500 mb-6" />

                <p className="text-xs text-neutral-400 leading-relaxed max-w-2xl font-serif font-light mb-6">
                  Save localized copies, download portable exports formats, or trigger rollbacks to recover master Lahore configurations instantly.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                  <div className="p-5 border rounded-xl border-neutral-100/10 bg-black/30 space-y-3.5">
                    <span className="text-[10px] font-mono text-zinc-400 block uppercase font-bold tracking-wider">Save Portable Backup JSON</span>
                    <button onClick={handleBackupDownload} className="px-4 py-2 bg-zinc-90 w-full bg-[#C5A059] hover:bg-[#b08d4b] text-white rounded font-mono uppercase font-bold text-[10px]">
                      Download Backup.json ↗
                    </button>
                  </div>

                  <div className="p-5 border border-red-500/20 rounded-xl bg-red-950/10 space-y-3.5">
                    <span className="text-[10px] font-mono text-red-400 block uppercase font-bold tracking-wider">Wipe database customizations</span>
                    <button onClick={resetDatabase} className="px-4 py-2 bg-red-700 hover:bg-red-800 text-white rounded font-mono uppercase font-bold text-[10px]">
                      Reset to factory defaults ↺
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>

    </div>
  );
};
