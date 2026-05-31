import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, CurrencyType, Product, ClientReview, AppLayout, CustomOrder, Customer, ReferralTransaction, GroomCategory } from '../types';
import { PRODUCTS, CLIENT_REVIEWS, DEFAULT_LAYOUT } from '../data/products';
import { SHERWANI_PRESETS } from '../components/AdminProducts';
import { PakistaniEvent, PAKISTANI_EVENTS_DEFAULT } from '../data/events';
import { db, auth, OperationType, handleFirestoreError } from '../firebase';
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  onSnapshot,
  query,
  where
} from 'firebase/firestore';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged
} from 'firebase/auth';

interface StoreContextProps {
  currency: CurrencyType;
  setCurrency: (c: CurrencyType) => void;
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (productId: string, size: string) => void;
  updateCartQuantity: (productId: string, size: string, qty: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  currentPath: string;
  navigateTo: (path: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  
  // Custom CMS States
  products: Product[];
  reviews: ClientReview[];
  orders: CustomOrder[];
  categories: GroomCategory[];
  layout: AppLayout;
  events: PakistaniEvent[];
  
  // Customer & Loyalty & Referral States
  customers: Customer[];
  loggedInCustomer: Customer | null;
  referralTransactions: ReferralTransaction[];
  commissionRate: number; // default percentage 2 or 5
  
  // Customer Actions
  registerCustomer: (fullName: string, email: string, whatsappNumber: string, password: string, referredByCode?: string) => Promise<{ success: boolean; message: string }>;
  loginCustomer: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  logoutCustomer: () => Promise<void>;
  updateCustomerPoints: (customerId: string, points: number) => Promise<void>;
  setCommissionRate: (rate: number) => Promise<void>;
  
  // Custom CMS Actions
  addOrder: (order: Omit<CustomOrder, 'id' | 'createdAt' | 'status'> & { status?: CustomOrder['status'] }) => Promise<void>;
  updateOrderStatus: (orderId: string, status: CustomOrder['status']) => Promise<void>;
  updateOrderDetails: (orderId: string, updates: Partial<CustomOrder>) => Promise<void>;
  updateOrderNotes: (orderId: string, notes: string) => Promise<void>;
  deleteOrder: (orderId: string) => Promise<void>;
  addProduct: (product: Product) => Promise<void>;
  updateProduct: (product: Product) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  addCategory: (category: GroomCategory) => Promise<void>;
  updateCategory: (category: GroomCategory) => Promise<void>;
  deleteCategory: (categoryId: string) => Promise<void>;
  addReview: (review: ClientReview) => Promise<void>;
  updateReview: (review: ClientReview) => Promise<void>;
  deleteReview: (reviewId: string) => Promise<void>;
  updateLayout: (sectionKey: keyof AppLayout, sectionContent: any) => Promise<void>;
  updateEvent: (event: PakistaniEvent) => Promise<void>;
  setActiveEvent: (eventId: string) => Promise<void>;
  resetDatabase: () => Promise<void>;
}

const StoreContext = createContext<StoreContextProps | undefined>(undefined);

// Helper utility to deep-strip any properties with undefined values before saving to Firestore.
// Firestore throws errors if objects contain undefined properties.
export function cleanUndefinedValues(obj: any): any {
  if (obj === null || obj === undefined) return null;
  if (Array.isArray(obj)) {
    return obj.map(item => cleanUndefinedValues(item));
  }
  if (typeof obj === 'object') {
    const cleanObj: any = {};
    for (const key in obj) {
      if (obj[key] !== undefined && obj[key] !== null) {
        cleanObj[key] = cleanUndefinedValues(obj[key]);
      }
    }
    return cleanObj;
  }
  return obj;
}

export const DEFAULT_CATEGORIES: GroomCategory[] = [
  {
    id: 'sherwani',
    name: 'Sherwani',
    desc: 'Royal Heritage Garments',
    img: 'https://images.unsplash.com/photo-1621184455862-c163dfb30e0f?auto=format&fit=crop&q=80&w=600',
    path: '/sherwani'
  },
  {
    id: 'prince-coat',
    name: 'Prince Coat',
    desc: 'Modern Tailored Silhouettes',
    img: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=600',
    path: '/prince-coat'
  },
  {
    id: 'waistcoat',
    name: 'Waistcoat',
    desc: 'Festive Mehndi Essentials',
    img: 'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&q=80&w=600',
    path: '/waist-coat'
  },
  {
    id: 'kurta-shalwar',
    name: 'Kurta Shalwar',
    desc: 'Classic Silk & Khadi Staples',
    img: 'https://images.unsplash.com/photo-1603252109412-24a052954820?auto=format&fit=crop&q=80&w=600',
    path: '/kurta-shalwar'
  },
  {
    id: 'accessories',
    name: 'Accessories',
    desc: 'Heritage Groom Accessories',
    img: 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&q=80&w=600',
    path: '/accessories'
  },
  {
    id: 'pants',
    name: 'Pants',
    desc: 'Bespoke Matching Pants',
    img: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&q=80&w=600',
    path: '/pants'
  },
  {
    id: 'shoes',
    name: 'Shoes',
    desc: 'Bespoke Embroidered Shoes & Khussas',
    img: 'https://res.cloudinary.com/djethfgry/image/upload/v1777292151/WhatsApp_Image_2025-06-13_at_13.06.37_4118d9c1_dthrta.jpg',
    path: '/shoes'
  }
];

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrencyState] = useState<CurrencyType>(() => {
    const saved = localStorage.getItem('dh_currency');
    return (saved as CurrencyType) || 'PKR';
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('dh_cart');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [currentPath, setCurrentPath] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const productQuery = params.get('product');
      if (productQuery) {
        // Rewrite the browser URL bar to hold the path for high premium aesthetics
        window.history.replaceState(null, '', `/product/${productQuery}`);
        return `/product/${productQuery}`;
      }
      
      const hash = window.location.hash;
      if (hash.startsWith('#/product/')) {
        const hSegment = hash.replace('#/product/', '');
        window.history.replaceState(null, '', `/product/${hSegment}`);
        return `/product/${hSegment}`;
      }
    } catch (e) {
      console.error("Error parsing deep link query param/hash:", e);
    }
    return window.location.pathname;
  });
  const [searchQuery, setSearchQuery] = useState('');

  // Dynamic States reflecting Firestore real-time snapshots
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<GroomCategory[]>([]);
  const [reviews, setReviews] = useState<ClientReview[]>([]);
  const [orders, setOrders] = useState<CustomOrder[]>([]);
  const [layout, setLayout] = useState<AppLayout>(DEFAULT_LAYOUT);
  const [events, setEvents] = useState<PakistaniEvent[]>([]);
  
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loggedInCustomer, setLoggedInCustomer] = useState<Customer | null>(null);
  const [referralTransactions, setReferralTransactions] = useState<ReferralTransaction[]>([]);
  const [commissionRate, setCommissionRateState] = useState<number>(5);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // ----------------------------------------------------
  // Live Firestore Synchronization on Mounting Provider
  // ----------------------------------------------------
  useEffect(() => {
    // 1. Listen to Authentication State
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      setCurrentUser(firebaseUser);
      if (firebaseUser) {
        try {
          const custRef = doc(db, 'customers', firebaseUser.uid);
          const custDoc = await getDoc(custRef);
          
          if (custDoc.exists()) {
            setLoggedInCustomer(custDoc.data() as Customer);
          } else if (firebaseUser.uid === 'LmrFWVXtFpOOEvNDOIsfpOq6DMF3') {
            // Is restricted Admin, provide client-side virtual profile state
            setLoggedInCustomer({
              id: 'LmrFWVXtFpOOEvNDOIsfpOq6DMF3',
              fullName: 'Atelier Master Admin',
              email: firebaseUser.email || 'admin@dulhahouse.com',
              whatsappNumber: '+92 317 7500221',
              points: 777777,
              referralCode: 'ADMIN-MASTER',
              commissionsEarned: 0,
              createdAt: new Date().toISOString()
            });
          } else {
            // Create a custom customer record for the authenticated user
            const baseCode = (firebaseUser.displayName || 'Groom').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 6);
            const customerReferralCode = `${baseCode}${Math.floor(100 + Math.random() * 900)}`;
            const newCust: Customer = {
              id: firebaseUser.uid,
              fullName: firebaseUser.displayName || 'Groom Member',
              email: firebaseUser.email || '',
              whatsappNumber: '',
              points: 0,
              referralCode: customerReferralCode,
              commissionsEarned: 0,
              createdAt: new Date().toISOString()
            };
            await setDoc(custRef, newCust);
            setLoggedInCustomer(newCust);
          }
        } catch (e) {
          console.error("Auth shopper state synchronization error:", e);
        }
      } else {
        setLoggedInCustomer(null);
      }
    });

    // 2. Real-time Collections listeners
    // Products Collection Live Sync & Automatical Seeding (Safe & Permission aware)
    const unsubscribeProducts = onSnapshot(collection(db, 'products'), async (snapshot) => {
      const list: Product[] = [];
      snapshot.forEach(doc => {
        list.push(doc.data() as Product);
      });

      // Load deleted product tracking IDs to prune from interface catalog
      const deletedIds = (() => {
        try {
          const saved = localStorage.getItem('dh_deleted_product_ids');
          return saved ? JSON.parse(saved) : [];
        } catch {
          return [];
        }
      })();
      const deletedSet = new Set(deletedIds);

      // Combine standard items from static catalog (PRODUCTS & SHERWANI_PRESETS) if not already synced in DB
      const combined: Product[] = [...list];
      const existingIds = new Set(list.map(p => p.id));
      const allStaticProducts = [...PRODUCTS, ...SHERWANI_PRESETS];

      for (const staticItem of allStaticProducts) {
        if (!existingIds.has(staticItem.id) && !deletedSet.has(staticItem.id)) {
          combined.push(staticItem);
        }
      }

      // Filter out any deleted products
      const finalProducts = combined.filter(p => !deletedSet.has(p.id));

      if (list.length === 0) {
        const filteredStatic = allStaticProducts.filter(p => !deletedSet.has(p.id));
        setProducts(filteredStatic);
        if (auth.currentUser?.uid === 'LmrFWVXtFpOOEvNDOIsfpOq6DMF3') {
          console.log("Empty catalog: admin seeding default Dulha House products...");
          try {
            for (const p of PRODUCTS) {
              if (!deletedSet.has(p.id)) {
                await setDoc(doc(db, 'products', p.id), p);
              }
            }
          } catch (err) {
            console.error("Exception in seeding products:", err);
          }
        }
      } else {
        setProducts(finalProducts);
      }
    }, (error) => {
      const deletedIds = (() => {
        try {
          const saved = localStorage.getItem('dh_deleted_product_ids');
          return saved ? JSON.parse(saved) : [];
        } catch {
          return [];
        }
      })();
      const deletedSet = new Set(deletedIds);
      // Graceful fallback to default mock products in case of read limits
      const filteredFallback = [...PRODUCTS, ...SHERWANI_PRESETS].filter(p => !deletedSet.has(p.id));
      setProducts(filteredFallback);
      console.error("Error listening products:", error);
    });

    // Categories Sync & Dynamic Seeding
    const unsubscribeCategories = onSnapshot(collection(db, 'categories'), async (snapshot) => {
      const list: GroomCategory[] = [];
      snapshot.forEach(doc => {
        list.push(doc.data() as GroomCategory);
      });

      if (list.length === 0) {
        setCategories(DEFAULT_CATEGORIES);
        if (auth.currentUser?.uid === 'LmrFWVXtFpOOEvNDOIsfpOq6DMF3') {
          console.log("Empty categories collection: admin seeding default Groom categories...");
          try {
            for (const cat of DEFAULT_CATEGORIES) {
              await setDoc(doc(db, 'categories', cat.id), cat);
            }
          } catch (err) {
            console.error("Exception in seeding categories:", err);
          }
        }
      } else {
        setCategories(list);
      }
    }, (error) => {
      setCategories(DEFAULT_CATEGORIES);
      console.error("Error listening categories:", error);
    });

    // Reviews Sync
    const unsubscribeReviews = onSnapshot(collection(db, 'reviews'), async (snapshot) => {
      const list: ClientReview[] = [];
      snapshot.forEach(doc => {
        list.push(doc.data() as ClientReview);
      });

      if (list.length === 0) {
        setReviews(CLIENT_REVIEWS);
        if (auth.currentUser?.uid === 'LmrFWVXtFpOOEvNDOIsfpOq6DMF3') {
          console.log("Empty lookbook: admin seeding default client diaries reviews...");
          try {
            for (const r of CLIENT_REVIEWS) {
              await setDoc(doc(db, 'reviews', r.id), r);
            }
          } catch (err) {
            console.error("Exception in seeding reviews:", err);
          }
        }
      } else {
        setReviews(list);
      }
    }, (error) => {
      setReviews(CLIENT_REVIEWS);
      console.error("Error listening reviews:", error);
    });

    // Events Sync
    const unsubscribeEvents = onSnapshot(collection(db, 'events'), async (snapshot) => {
      const list: PakistaniEvent[] = [];
      snapshot.forEach(doc => {
        list.push(doc.data() as PakistaniEvent);
      });

      if (list.length === 0) {
        setEvents(PAKISTANI_EVENTS_DEFAULT);
        if (auth.currentUser?.uid === 'LmrFWVXtFpOOEvNDOIsfpOq6DMF3') {
          console.log("Empty schedule: admin seeding Pakistani calendar sales events...");
          try {
            for (const ev of PAKISTANI_EVENTS_DEFAULT) {
              await setDoc(doc(db, 'events', ev.id), ev);
            }
          } catch (err) {
            console.error("Exception in seeding events:", err);
          }
        }
      } else {
        setEvents(list);
      }
    }, (error) => {
      setEvents(PAKISTANI_EVENTS_DEFAULT);
      console.error("Error listening events:", error);
    });

    // Homepage Layout Sync
    const unsubscribeLayout = onSnapshot(doc(db, 'layout', 'main'), async (snapshot) => {
      if (!snapshot.exists()) {
        setLayout(DEFAULT_LAYOUT);
        if (auth.currentUser?.uid === 'LmrFWVXtFpOOEvNDOIsfpOq6DMF3') {
          console.log("Empty settings document: admin seeding main layout copy...");
          try {
            await setDoc(doc(db, 'layout', 'main'), DEFAULT_LAYOUT);
          } catch (err) {
            console.error("Exception in seeding layout copy:", err);
          }
        }
      } else {
        setLayout({
          ...DEFAULT_LAYOUT,
          ...(snapshot.data() as AppLayout)
        });
      }
    }, (error) => {
      setLayout(DEFAULT_LAYOUT);
      console.error("Error listening layout document:", error);
    });

    // Master Settings & Commission Sync
    const unsubscribeSettings = onSnapshot(doc(db, 'settings', 'master'), async (snapshot) => {
      if (!snapshot.exists()) {
        setCommissionRateState(5);
        if (auth.currentUser?.uid === 'LmrFWVXtFpOOEvNDOIsfpOq6DMF3') {
          try {
            await setDoc(doc(db, 'settings', 'master'), { commissionRate: 5 });
          } catch (err) {
            console.error("Exception in seeding global settings document:", err);
          }
        }
      } else {
        const d = snapshot.data();
        if (d && typeof d.commissionRate === 'number') {
          setCommissionRateState(d.commissionRate);
        }
      }
    }, (error) => {
      console.error("Error listening settings document:", error);
    });

    return () => {
      unsubscribeAuth();
      unsubscribeProducts();
      unsubscribeCategories();
      unsubscribeReviews();
      unsubscribeEvents();
      unsubscribeLayout();
      unsubscribeSettings();
    };
  }, []);

  // ----------------------------------------------------
  // Dynamic Real-Time Subscriptions for Restricted Collections
  // ----------------------------------------------------
  useEffect(() => {
    let unsubscribeOrders = () => {};
    let unsubscribeReferrals = () => {};
    let unsubscribeCustomers = () => {};

    if (currentUser) {
      const uid = currentUser.uid;
      const isAdmin = uid === 'LmrFWVXtFpOOEvNDOIsfpOq6DMF3';

      if (isAdmin) {
        // Admin listens to ALL orders
        unsubscribeOrders = onSnapshot(collection(db, 'orders'), (snapshot) => {
          const list: CustomOrder[] = [];
          snapshot.forEach(doc => {
            list.push(doc.data() as CustomOrder);
          });
          list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          setOrders(list);
        }, (error) => {
          console.error("Admin order subscription error:", error);
        });

        // Admin listens to ALL referral transactions
        unsubscribeReferrals = onSnapshot(collection(db, 'referralTransactions'), (snapshot) => {
          const list: ReferralTransaction[] = [];
          snapshot.forEach(doc => {
            list.push(doc.data() as ReferralTransaction);
          });
          list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          setReferralTransactions(list);
        }, (error) => {
          console.error("Admin referral logs subscription error:", error);
        });

        // Admin listens to ALL customers
        unsubscribeCustomers = onSnapshot(collection(db, 'customers'), (snapshot) => {
          const list: Customer[] = [];
          snapshot.forEach(doc => {
            list.push(doc.data() as Customer);
          });
          setCustomers(list);
        }, (error) => {
          console.error("Admin customers subscription error:", error);
        });
      } else {
        // Non-admin signed-in user listens ONLY to their own orders
        const ordersQuery = query(collection(db, 'orders'), where('customerId', '==', uid));
        unsubscribeOrders = onSnapshot(ordersQuery, (snapshot) => {
          const list: CustomOrder[] = [];
          snapshot.forEach(doc => {
            list.push(doc.data() as CustomOrder);
          });
          list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          setOrders(list);
        }, (error) => {
          console.error("Customer order subscription error:", error);
        });

        // Non-admin signed-in user listens ONLY to their own referral transactions
        const referralQuery = query(collection(db, 'referralTransactions'), where('referrerId', '==', uid));
        unsubscribeReferrals = onSnapshot(referralQuery, (snapshot) => {
          const list: ReferralTransaction[] = [];
          snapshot.forEach(doc => {
            list.push(doc.data() as ReferralTransaction);
          });
          list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          setReferralTransactions(list);
        }, (error) => {
          console.error("Customer referral query subscription error:", error);
        });

        // Non-admin signed-in user listens ONLY to their own customer doc
        unsubscribeCustomers = onSnapshot(doc(db, 'customers', uid), (snapshot) => {
          if (snapshot.exists()) {
            const customerData = snapshot.data() as Customer;
            setLoggedInCustomer(customerData);
            setCustomers([customerData]);
          }
        }, (error) => {
          console.error("Customer self-doc subscription error:", error);
        });
      }
    } else {
      // Clear all restricted lists when logged out
      setOrders([]);
      setReferralTransactions([]);
      setCustomers([]);
    }

    return () => {
      unsubscribeOrders();
      unsubscribeReferrals();
      unsubscribeCustomers();
    };
  }, [currentUser?.uid]);

  // Sync cart structure with client localStorage
  useEffect(() => {
    localStorage.setItem('dh_cart', JSON.stringify(cart));
  }, [cart]);

  // Handle URL history state change dynamically
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const navigateTo = (path: string) => {
    window.history.pushState(null, '', path);
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setCurrency = (c: CurrencyType) => {
    setCurrencyState(c);
    localStorage.setItem('dh_currency', c);
  };

  const addToCart = (newItem: CartItem) => {
    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex(
        (item) =>
          item.product.id === newItem.product.id &&
          item.selectedSize === newItem.selectedSize &&
          JSON.stringify(item.customMeasurements) === JSON.stringify(newItem.customMeasurements)
      );

      if (existingIndex > -1) {
        const updated = [...prevCart];
        updated[existingIndex].quantity += newItem.quantity;
        return updated;
      }
      return [...prevCart, newItem];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: string, size: string) => {
    setCart((prevCart) =>
      prevCart.filter((item) => !(item.product.id === productId && item.selectedSize === size))
    );
  };

  const updateCartQuantity = (productId: string, size: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId, size);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.product.id === productId && item.selectedSize === size
          ? { ...item, quantity: qty }
          : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  // ----------------------------------------------------
  // Dynamic Customers Registry & Firebase Auth Actions
  // ----------------------------------------------------
  const registerCustomer = async (fullName: string, email: string, whatsappNumber: string, password: string, referredByCode?: string) => {
    const normalizedEmail = email.toLowerCase().trim();
    
    if (customers.some(c => c.email.toLowerCase() === normalizedEmail)) {
      return { success: false, message: 'This email is already registered.' };
    }

    let resolvedReferredByCode = '';
    if (referredByCode) {
      const code = referredByCode.trim().toUpperCase();
      const referrerExists = customers.some(c => c.referralCode === code);
      if (referrerExists) {
        resolvedReferredByCode = code;
      } else {
        return { success: false, message: 'The referral code you entered does not exist.' };
      }
    }

    try {
      // 1. Create real profile on Firebase Authentication
      const credentials = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
      const user = credentials.user;

      // 2. Generate referral string
      const baseCode = fullName.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 6);
      const randNum = Math.floor(100 + Math.random() * 900);
      const customerReferralCode = `${baseCode}${randNum}`;

      const newCustomer: Customer = {
        id: user.uid,
        fullName,
        email: normalizedEmail,
        whatsappNumber,
        points: 0,
        referralCode: customerReferralCode,
        referredByCode: resolvedReferredByCode || undefined,
        commissionsEarned: 0,
        createdAt: new Date().toISOString(),
      };

      // 3. Save matching documents to Firestore customers collection
      await setDoc(doc(db, 'customers', user.uid), cleanUndefinedValues(newCustomer));
      setLoggedInCustomer(newCustomer);
      return { success: true, message: `Welcome to Dulha House, ${fullName}! Your account has been registered.` };
    } catch (error: any) {
      console.error("Firebase auth registration fail:", error);
      return { success: false, message: error.message || 'Error occurred during registration.' };
    }
  };

  const loginCustomer = async (email: string, password: string) => {
    let resolvedEmail = email.trim();

    // Check if the input is a name instead of an email address (doesn't contain '@')
    if (resolvedEmail && !resolvedEmail.includes('@')) {
      try {
        // Attempt match against locally cached customers list (if active)
        const localMatch = customers.find(c => c.fullName.toLowerCase() === resolvedEmail.toLowerCase());
        if (localMatch && localMatch.email) {
          resolvedEmail = localMatch.email;
        } else {
          // Fallback: Query Firestore for exact fullName matching
          const q = query(collection(db, 'customers'), where('fullName', '==', resolvedEmail));
          const querySnapshot = await getDocs(q);
          if (!querySnapshot.empty) {
            const userData = querySnapshot.docs[0].data() as Customer;
            if (userData && userData.email) {
              resolvedEmail = userData.email;
            }
          } else {
            // Try title-cased spelling representation (e.g. "mirza faisal" to "Mirza Faisal")
            const titleCased = resolvedEmail.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
            const qTitle = query(collection(db, 'customers'), where('fullName', '==', titleCased));
            const querySnapshotTitle = await getDocs(qTitle);
            if (!querySnapshotTitle.empty) {
              const userData = querySnapshotTitle.docs[0].data() as Customer;
              if (userData && userData.email) {
                resolvedEmail = userData.email;
              }
            }
          }
        }
      } catch (err) {
        console.error("Failed to dynamically resolve customer fullName to email address:", err);
      }
    }

    const normalizedEmail = resolvedEmail.toLowerCase().trim();
    try {
      // 1. Authenticate via Firebase Authentication
      const credentials = await signInWithEmailAndPassword(auth, normalizedEmail, password);
      const user = credentials.user;

      // 2. Check if admin logging in
      if (user.uid === 'LmrFWVXtFpOOEvNDOIsfpOq6DMF3') {
        setLoggedInCustomer({
          id: 'LmrFWVXtFpOOEvNDOIsfpOq6DMF3',
          fullName: 'Atelier Master Admin',
          email: normalizedEmail,
          whatsappNumber: '+92 317 7500221',
          points: 777777,
          referralCode: 'ADMIN-MASTER',
          commissionsEarned: 0,
          createdAt: new Date().toISOString()
        });
        return { success: true, message: 'Welcome back, Atelier Master Admin!' };
      }

      // 3. Obtain details doc
      const custSnap = await getDoc(doc(db, 'customers', user.uid));
      if (custSnap.exists()) {
        const customerData = custSnap.data() as Customer;
        setLoggedInCustomer(customerData);
        return { success: true, message: `Welcome back, ${customerData.fullName}!` };
      } else {
        // Fallback to auto-generate document if Auth profile exists but doc doesn't
        const baseCode = 'GROOM';
        const customerReferralCode = `${baseCode}${Math.floor(100 + Math.random() * 900)}`;
        const newCustomer: Customer = {
          id: user.uid,
          fullName: user.displayName || 'Groom Member',
          email: normalizedEmail,
          whatsappNumber: '',
          points: 0,
          referralCode: customerReferralCode,
          commissionsEarned: 0,
          createdAt: new Date().toISOString()
        };
        await setDoc(doc(db, 'customers', user.uid), cleanUndefinedValues(newCustomer));
        setLoggedInCustomer(newCustomer);
        return { success: true, message: `Welcome back, ${newCustomer.fullName}!` };
      }
    } catch (error: any) {
      console.error("Firebase auth login failure:", error);
      return { success: false, message: error.message || 'Invalid email address or password.' };
    }
  };

  const logoutCustomer = async () => {
    try {
      await signOut(auth);
      setLoggedInCustomer(null);
    } catch (e) {
      console.error("Firebase signout error:", e);
    }
  };

  const updateCustomerPoints = async (customerId: string, points: number) => {
    try {
      const custRef = doc(db, 'customers', customerId);
      const custSnap = await getDoc(custRef);
      if (custSnap.exists()) {
        const currentData = custSnap.data() as Customer;
        await updateDoc(custRef, cleanUndefinedValues({
          points: Math.max(0, currentData.points + points)
        }));
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `customers/${customerId}`);
    }
  };

  const setCommissionRate = async (rate: number) => {
    try {
      await setDoc(doc(db, 'settings', 'master'), cleanUndefinedValues({ commissionRate: rate }), { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `settings/master`);
    }
  };

  // ----------------------------------------------------
  // Dynamic Order Creation & CRM Sync Natively
  // ----------------------------------------------------
  const addOrder = async (newOrder: Omit<CustomOrder, 'id' | 'createdAt' | 'status'> & { status?: CustomOrder['status'] }) => {
    const orderId = `order_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    
    // Generate order number in sequence starting at DH-2026-1001
    const nextSeq = 1001 + orders.length;
    const orderNum = `DH-2026-${nextSeq}`;
    
    const order: CustomOrder = {
      ...newOrder,
      id: orderId,
      orderNumber: newOrder.orderNumber || orderNum,
      status: newOrder.status || 'New Order',
      createdAt: new Date().toISOString(),
    };

    try {
      if (loggedInCustomer) {
        order.customerId = loggedInCustomer.id;
        
        const ptsRedeemed = newOrder.pointsRedeemed || 0;
        const walletApplied = newOrder.walletRefundApplied || 0;
        const finalPrice = newOrder.finalPriceAfterDiscounts !== undefined ? newOrder.finalPriceAfterDiscounts : Number(newOrder.totalPrice || 0);

        // Spend verification: 1 Point per 100 PKR spent
        const earnedPoints = Math.floor(finalPrice / 100);
        
        // Deduct points/balance atomically in customer profile doc
        const buyerRef = doc(db, 'customers', loggedInCustomer.id);
        const buyerSnap = await getDoc(buyerRef);
        if (buyerSnap.exists()) {
          const buyerData = buyerSnap.data() as Customer;
          await updateDoc(buyerRef, cleanUndefinedValues({
            points: Math.max(0, buyerData.points - ptsRedeemed + earnedPoints),
            commissionsEarned: Math.max(0, buyerData.commissionsEarned - walletApplied)
          }));
        }

        // Apply referrals if buyer has a referredByCode
        if (loggedInCustomer.referredByCode) {
          const referrer = customers.find(c => c.referralCode === loggedInCustomer.referredByCode);
          if (referrer) {
            const commissionAmount = Math.round((finalPrice * commissionRate) / 100);
            
            // Credit Cashback to the referrer doc
            const refRef = doc(db, 'customers', referrer.id);
            const refSnap = await getDoc(refRef);
            if (refSnap.exists()) {
              const refData = refSnap.data() as Customer;
              await updateDoc(refRef, cleanUndefinedValues({
                commissionsEarned: refData.commissionsEarned + commissionAmount
              }));
            }

            // Insert Referral transaction registry logs
            const txn: ReferralTransaction = {
              id: `ref_txn_${Date.now()}`,
              referrerId: referrer.id,
              referredEmail: loggedInCustomer.email,
              orderId: orderId,
              purchaseAmountPkr: finalPrice,
              commissionPkr: commissionAmount,
              commissionPercentage: commissionRate,
              createdAt: new Date().toISOString()
            };
            await setDoc(doc(db, 'referralTransactions', txn.id), cleanUndefinedValues(txn));
          }
        }
      }

      // Add actual custom order doc to Firestore
      await setDoc(doc(db, 'orders', orderId), cleanUndefinedValues(order));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `orders/${orderId}`);
    }
  };

  const updateOrderDetails = async (orderId: string, updates: Partial<CustomOrder>) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), cleanUndefinedValues(updates));
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const updateOrderStatus = async (orderId: string, status: CustomOrder['status']) => {
    try {
      const orderRef = doc(db, 'orders', orderId);
      const orderSnap = await getDoc(orderRef);
      if (orderSnap.exists()) {
        const orderData = orderSnap.data() as CustomOrder;
        const oldStatus = orderData.status;

        // If transitioning to Canceled and it wasn't already Canceled
        if (status === 'Canceled' && oldStatus !== 'Canceled') {
          if (orderData.customerId) {
            const finalPrice = orderData.finalPriceAfterDiscounts !== undefined 
              ? orderData.finalPriceAfterDiscounts 
              : Number(orderData.totalPrice || 0);
            const generatedPoints = Math.floor(finalPrice / 100);

            if (generatedPoints > 0) {
              const customerRef = doc(db, 'customers', orderData.customerId);
              const customerSnap = await getDoc(customerRef);
              if (customerSnap.exists()) {
                const customerData = customerSnap.data() as Customer;
                await updateDoc(customerRef, cleanUndefinedValues({
                  points: Math.max(0, customerData.points - generatedPoints)
                }));
              }
            }
          }
        }
        // If transitioning AWAY from Canceled back to active (recovery)
        else if (oldStatus === 'Canceled' && status !== 'Canceled') {
          if (orderData.customerId) {
            const finalPrice = orderData.finalPriceAfterDiscounts !== undefined 
              ? orderData.finalPriceAfterDiscounts 
              : Number(orderData.totalPrice || 0);
            const generatedPoints = Math.floor(finalPrice / 100);

            if (generatedPoints > 0) {
              const customerRef = doc(db, 'customers', orderData.customerId);
              const customerSnap = await getDoc(customerRef);
              if (customerSnap.exists()) {
                const customerData = customerSnap.data() as Customer;
                await updateDoc(customerRef, cleanUndefinedValues({
                  points: customerData.points + generatedPoints
                }));
              }
            }
          }
        }
      }

      await updateDoc(doc(db, 'orders', orderId), cleanUndefinedValues({ status }));
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const updateOrderNotes = async (orderId: string, notes: string) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), cleanUndefinedValues({ notes }));
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const deleteOrder = async (orderId: string) => {
    try {
      await deleteDoc(doc(db, 'orders', orderId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `orders/${orderId}`);
    }
  };

  const addProduct = async (product: Product) => {
    try {
      const saved = localStorage.getItem('dh_deleted_product_ids');
      if (saved) {
        const deletedIds = JSON.parse(saved);
        const updatedDeleted = deletedIds.filter((id: string) => id !== product.id);
        localStorage.setItem('dh_deleted_product_ids', JSON.stringify(updatedDeleted));
      }
      await setDoc(doc(db, 'products', product.id), cleanUndefinedValues(product));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `products/${product.id}`);
    }
  };

  const updateProduct = async (updated: Product) => {
    try {
      const saved = localStorage.getItem('dh_deleted_product_ids');
      if (saved) {
        const deletedIds = JSON.parse(saved);
        const updatedDeleted = deletedIds.filter((id: string) => id !== updated.id);
        localStorage.setItem('dh_deleted_product_ids', JSON.stringify(updatedDeleted));
      }
      await setDoc(doc(db, 'products', updated.id), cleanUndefinedValues(updated));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `products/${updated.id}`);
    }
  };

  const deleteProduct = async (productId: string) => {
    try {
      const currentDeleted = (() => {
        try {
          const saved = localStorage.getItem('dh_deleted_product_ids');
          return saved ? JSON.parse(saved) : [];
        } catch {
          return [];
        }
      })();
      if (!currentDeleted.includes(productId)) {
        currentDeleted.push(productId);
        localStorage.setItem('dh_deleted_product_ids', JSON.stringify(currentDeleted));
      }
      setProducts(prev => prev.filter(p => p.id !== productId));
      await deleteDoc(doc(db, 'products', productId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
    }
  };

  const addCategory = async (category: GroomCategory) => {
    try {
      await setDoc(doc(db, 'categories', category.id), cleanUndefinedValues(category));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `categories/${category.id}`);
    }
  };

  const updateCategory = async (category: GroomCategory) => {
    try {
      await setDoc(doc(db, 'categories', category.id), cleanUndefinedValues(category));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `categories/${category.id}`);
    }
  };

  const deleteCategory = async (categoryId: string) => {
    try {
      await deleteDoc(doc(db, 'categories', categoryId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `categories/${categoryId}`);
    }
  };

  const addReview = async (review: ClientReview) => {
    try {
      await setDoc(doc(db, 'reviews', review.id), cleanUndefinedValues(review));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `reviews/${review.id}`);
    }
  };

  const updateReview = async (updated: ClientReview) => {
    try {
      await setDoc(doc(db, 'reviews', updated.id), cleanUndefinedValues(updated));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `reviews/${updated.id}`);
    }
  };

  const deleteReview = async (reviewId: string) => {
    try {
      await deleteDoc(doc(db, 'reviews', reviewId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `reviews/${reviewId}`);
    }
  };

  const updateLayout = async (sectionKey: keyof AppLayout, sectionContent: any) => {
    try {
      await updateDoc(doc(db, 'layout', 'main'), cleanUndefinedValues({
        [sectionKey]: sectionContent
      }));
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `layout/main`);
    }
  };

  const updateEvent = async (updated: PakistaniEvent) => {
    try {
      await setDoc(doc(db, 'events', updated.id), cleanUndefinedValues(updated));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `events/${updated.id}`);
    }
  };

  const setActiveEvent = async (eventId: string) => {
    try {
      const batchPromises = events.map(async (ev) => {
        await updateDoc(doc(db, 'events', ev.id), cleanUndefinedValues({
          isActive: ev.id === eventId
        }));
      });
      await Promise.all(batchPromises);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `events`);
    }
  };

  const resetDatabase = async () => {
    try {
      localStorage.removeItem('dh_deleted_product_ids');
      const productSnaps = await getDocs(collection(db, 'products'));
      for (const item of productSnaps.docs) {
        await deleteDoc(doc(db, 'products', item.id));
      }

      const reviewSnaps = await getDocs(collection(db, 'reviews'));
      for (const item of reviewSnaps.docs) {
        await deleteDoc(doc(db, 'reviews', item.id));
      }

      const eventSnaps = await getDocs(collection(db, 'events'));
      for (const item of eventSnaps.docs) {
        await deleteDoc(doc(db, 'events', item.id));
      }

      const catSnaps = await getDocs(collection(db, 'categories'));
      for (const item of catSnaps.docs) {
        await deleteDoc(doc(db, 'categories', item.id));
      }
      for (const item of DEFAULT_CATEGORIES) {
        await setDoc(doc(db, 'categories', item.id), item);
      }

      await setDoc(doc(db, 'layout', 'main'), cleanUndefinedValues(DEFAULT_LAYOUT));
      await setDoc(doc(db, 'settings', 'master'), cleanUndefinedValues({ commissionRate: 5 }));

      alert('Boutique database synchronized and reset successfully to Lahore Sultani Arcade factory settings.');
    } catch (err: any) {
      alert('Error resetting database: ' + err.message);
    }
  };

  return (
    <StoreContext.Provider
      value={{
        currency,
        setCurrency,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        currentPath,
        navigateTo,
        searchQuery,
        setSearchQuery,
        
        products,
        categories,
        reviews,
        orders,
        layout,
        events,

        customers,
        loggedInCustomer,
        referralTransactions,
        commissionRate,
        registerCustomer,
        loginCustomer,
        logoutCustomer,
        updateCustomerPoints,
        setCommissionRate,
        
        addOrder,
        updateOrderStatus,
        updateOrderDetails,
        updateOrderNotes,
        deleteOrder,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        updateCategory,
        deleteCategory,
        addReview,
        updateReview,
        deleteReview,
        updateLayout,
        updateEvent,
        setActiveEvent,
        resetDatabase,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
