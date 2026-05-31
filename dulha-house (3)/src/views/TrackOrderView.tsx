import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { db, auth } from '../firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { CustomOrder } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, Package, Scissors, Truck, CheckCircle2, AlertCircle, 
  ArrowRight, ShieldCheck, Clock, User, MessageSquare, ExternalLink, 
  ChevronRight, Sparkles, RefreshCw, Star, Trash2
} from 'lucide-react';

export const TrackOrderView: React.FC = () => {
  const { 
    orders, 
    loggedInCustomer, 
    updateOrderStatus, 
    updateOrderNotes, 
    deleteOrder,
    currency 
  } = useStore();

  const [searchId, setSearchId] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<CustomOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [adminNoteInput, setAdminNoteInput] = useState('');
  const [updateSuccess, setUpdateSuccess] = useState('');

  // Check if current user is the administrator
  const isAdmin = auth.currentUser?.uid === 'LmrFWVXtFpOOEvNDOIsfpOq6DMF3';

  // Extract order reference from URL query parameter on load if present
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const queryId = params.get('id');
    if (queryId) {
      setSearchId(queryId);
      handleTrackOrder(queryId);
    }
  }, []);

  // Set local note input when tracked order changes
  useEffect(() => {
    if (trackedOrder) {
      setAdminNoteInput(trackedOrder.notes || '');
    } else {
      setAdminNoteInput('');
    }
    setUpdateSuccess('');
  }, [trackedOrder]);

  const handleTrackOrder = async (targetId?: string) => {
    const idToSearch = (targetId || searchId).trim();
    if (!idToSearch) {
      setErrorText('Please enter a valid Reference ID.');
      return;
    }

    setLoading(true);
    setErrorText('');
    setTrackedOrder(null);

    // Standardize IDs: Support entering 'DH-XXXX' instead of 'order_XXXX' for aesthetic parity with admin labels
    let docId = idToSearch;
    if (docId.toUpperCase().startsWith('DH-')) {
      docId = docId.toUpperCase().replace('DH-', 'order_');
    }

    try {
      const docRef = doc(db, 'orders', docId);
      const snapshot = await getDoc(docRef);
      if (snapshot.exists()) {
        const data = snapshot.data() as CustomOrder;
        setTrackedOrder({ id: snapshot.id, ...data });
      } else {
        // Fallback: search in local context state in case of slow replication
        const locallyFound = orders.find(o => o.id === docId || o.id.replace('order_', 'DH-').toLowerCase() === idToSearch.toLowerCase());
        if (locallyFound) {
          setTrackedOrder(locallyFound);
        } else {
          setErrorText('No custom order found matching that reference. Please check your spelling or contact support.');
        }
      }
    } catch (err: any) {
      console.error("Error fetching single order:", err);
      setErrorText('Failed to pull order statistics from secure nodes. Verify that your connection is stable.');
    } finally {
      setLoading(false);
    }
  };

  // Fast shortcut buttons for demo evaluation & review
  const handleSelectLocalOrder = (order: CustomOrder) => {
    setTrackedOrder(order);
    setSearchId(order.id.replace('order_', 'DH-'));
    setErrorText('');
  };

  // Admin handles changing the status instantly
  const handleAdminStatusChange = async (newStatus: CustomOrder['status']) => {
    if (!trackedOrder) return;
    try {
      setLoading(true);
      await updateOrderStatus(trackedOrder.id, newStatus);
      
      // Update local state dynamically
      setTrackedOrder(prev => prev ? { ...prev, status: newStatus } : null);
      setUpdateSuccess(`Order status successfully transitioned to "${newStatus}"!`);
      setTimeout(() => setUpdateSuccess(''), 4000);
    } catch (err) {
      console.error("Failed to update status:", err);
      setErrorText('Error modifying status in secure datastore.');
    } finally {
      setLoading(false);
    }
  };

  // Admin shortcut to directly complete and deliver the outfit
  const handleMarkAsDelivered = async () => {
    if (!trackedOrder) return;
    try {
      setLoading(true);
      // Mark as completed
      await updateOrderStatus(trackedOrder.id, 'Completed');
      const deliveryNote = trackingStepDetails['Completed'].title + ": Handed over and tested fit.";
      await updateOrderNotes(trackedOrder.id, adminNoteInput ? `${adminNoteInput}\n[Delivered via Admin Controller]` : deliveryNote);
      
      // Update local state is crucial
      setTrackedOrder(prev => prev ? { ...prev, status: 'Completed', notes: adminNoteInput || deliveryNote } : null);
      setUpdateSuccess('Outfit marked as Completed & Delivered! Loyalty ledger points updated.');
      setTimeout(() => setUpdateSuccess(''), 5000);
    } catch (err) {
      console.error("Delivery error:", err);
      setErrorText('Failed to execute direct handcraft delivery protocol.');
    } finally {
      setLoading(false);
    }
  };

  // Admin saves sewing notes
  const handleSaveNotes = async () => {
    if (!trackedOrder) return;
    try {
      setLoading(true);
      await updateOrderNotes(trackedOrder.id, adminNoteInput);
      setTrackedOrder(prev => prev ? { ...prev, notes: adminNoteInput } : null);
      setUpdateSuccess('Internal sewing logs and master artisan notes saved successfully.');
      setTimeout(() => setUpdateSuccess(''), 4000);
    } catch (err) {
      console.error(err);
      setErrorText('Error saving atelier logs.');
    } finally {
      setLoading(false);
    }
  };

  // Define chronological status step flow for visual tracking stepper
  const trackingSteps: CustomOrder['status'][] = [
    'Pending',
    'Consulting',
    'Pattern Drafted',
    'Handcrafted',
    'Shipped',
    'Completed'
  ];

  const trackingStepDetails: Record<CustomOrder['status'], { title: string; subtitle: string; icon: React.ReactNode; colorClass: string }> = {
    'Pending': {
      title: 'Order Registered in Queue',
      subtitle: 'Dress configuration received. Awaiting administrative review and master cutter Bilal assignment.',
      icon: <Clock size={18} />,
      colorClass: 'text-stone-500 bg-stone-100 border-stone-200'
    },
    'Consulting': {
      title: 'Video consultation active',
      subtitle: 'Finalizing custom measurements, sleeve fits, and coordinating exact thread tones with the client over WhatsApp.',
      icon: <User size={18} />,
      colorClass: 'text-amber-600 bg-amber-50 border-amber-200'
    },
    'Pattern Drafted': {
      title: 'Blueprint Layout Cut',
      subtitle: 'Stitch drafts, collar contours, and custom templates drafted on premium sizing cards.',
      icon: <Scissors size={18} />,
      colorClass: 'text-blue-600 bg-blue-50 border-blue-200'
    },
    'Handcrafted': {
      title: 'Workshop Crafting & Sewing',
      subtitle: 'Artisans executing bespoke embroidery, manual needlework, and luxury button attachment on Lahore looms.',
      icon: <Sparkles size={18} />,
      colorClass: 'text-purple-600 bg-purple-50 border-purple-200'
    },
    'Shipped': {
      title: 'Dispatched via DHL Carrier',
      subtitle: 'Groom garment pressed, securely boxed, and handed over to DHL Express with international priority routing.',
      icon: <Truck size={18} />,
      colorClass: 'text-cyan-600 bg-cyan-50 border-cyan-200'
    },
    'Completed': {
      title: 'Royal Fitting Complete',
      subtitle: 'Garments delivered. Verified correct luxury fitting, and accredited premium loyalty buyer points.',
      icon: <CheckCircle2 size={18} />,
      colorClass: 'text-emerald-600 bg-emerald-50 border-emerald-200'
    },
    'Canceled': {
      title: 'Inquiry Discontinued',
      subtitle: 'Order record flagged as canceled. Please consult atelier coordinators if this was in error.',
      icon: <AlertCircle size={18} />,
      colorClass: 'text-red-600 bg-red-50 border-red-200'
    },
    'New Order': {
      title: 'New Order Received',
      subtitle: 'Your groom outfit has been registered. Awaiting manual screenshot or payment receipt clearance.',
      icon: <Clock size={18} />,
      colorClass: 'text-stone-500 bg-stone-100 border-stone-200'
    },
    'Payment Verified': {
      title: 'Payment Verified',
      subtitle: 'Treasurer has approved your payment screenshot. Preparing design patterns.',
      icon: <ShieldCheck size={18} />,
      colorClass: 'text-emerald-600 bg-emerald-50 border-emerald-200'
    },
    'Measurement Review': {
      title: 'Measurement Review',
      subtitle: 'Master tailors are auditing sleeves, shoulder widths, and collar specs for absolute fit precision.',
      icon: <Search size={18} />,
      colorClass: 'text-amber-600 bg-amber-50 border-amber-200'
    },
    'Tailoring Started': {
      title: 'Tailoring In Progress',
      subtitle: 'Your fabric has been cut. Expert artisans are joining cuts using signature gold thread stitch lines.',
      icon: <Scissors size={18} />,
      colorClass: 'text-blue-600 bg-blue-50 border-blue-200'
    },
    'Quality Check': {
      title: 'Luxury Quality Audit',
      subtitle: 'Subjecting your royal outfit to light inspection and symmetrical fit audits under our quality crew.',
      icon: <Sparkles size={18} />,
      colorClass: 'text-purple-600 bg-purple-50 border-purple-200'
    },
    'Ready For Dispatch': {
      title: 'Ready For Dispatch',
      subtitle: 'Press finished, perfumed, and wrapped in dust-proof boutique zip-suit hangers.',
      icon: <Package size={18} />,
      colorClass: 'text-cyan-600 bg-cyan-50 border-cyan-200'
    },
    'Delivered': {
      title: 'Arrived & Handed Over',
      subtitle: 'Courier logistics confirm safe doorstep delivery. Blessed wedding celebrations!',
      icon: <CheckCircle2 size={18} />,
      colorClass: 'text-emerald-600 bg-emerald-50 bg-emerald-50'
    }
  };

  // Find index of current step to colour chronological progress line
  const currentStepIndex = trackingSteps.indexOf(trackedOrder?.status || 'Pending');

  // Filter orders for quick triage lists (Admins and customers)
  const clientViewableOrders = loggedInCustomer 
    ? orders.filter(o => o.customerId === loggedInCustomer.id)
    : [];

  const pendingOrdersList = orders.filter(o => o.status === 'Pending');
  const activeTailoringList = orders.filter(o => ['Consulting', 'Pattern Drafted', 'Handcrafted'].includes(o.status));

  return (
    <div className="bg-neutral-50/50 min-h-screen py-10 px-4 sm:px-6 lg:px-8 font-serif" id="dh-track-order-panel">
      <div className="max-w-4xl mx-auto space-y-10">

        {/* ================= HEADER SECTION ================= */}
        <div className="text-center space-y-3">
          <span className="text-[10px] font-mono tracking-[0.25em] uppercase text-[#C5A059] font-bold">
            Live Tailoring Registry
          </span>
          <h2 className="text-3xl sm:text-4xl font-semibold text-neutral-800 tracking-tight leading-none">
            ATELIER TRACKING PORTAL
          </h2>
          <div className="w-16 h-0.5 bg-[#C5A059] mx-auto" />
          <p className="max-w-md mx-auto text-xs font-sans text-neutral-500 leading-relaxed italic">
            Monitor the exact real-time cutting, sewing, and dispatch stages of your bespoke Pakistani Sherwanis & Prince Coats from Naqi Arcade.
          </p>
        </div>

        {/* ================= SEARCH PORT DECK ================= */}
        <div className="bg-white border border-neutral-200 rounded-2xl shadow-sm p-6 sm:p-8 space-y-6">
          <div className="space-y-2 text-left">
            <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-800">
              Input Order Reference
            </h3>
            <p className="text-xs font-sans text-neutral-400">
              Check your WhatsApp invoice or account dashboard to locate your DH-XXXX coordinate key.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400">
                <Package size={17} />
              </span>
              <input
                type="text"
                required
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                placeholder="e.g. DH-SULTAN 또는 order_1716382"
                onKeyDown={(e) => e.key === 'Enter' && handleTrackOrder()}
                className="w-full bg-neutral-50 border border-neutral-200 focus:border-[#C5A059] focus:outline-none pl-11 pr-4 py-3.5 text-xs text-neutral-800 font-mono tracking-wider rounded-lg"
              />
            </div>
            <button
              onClick={() => handleTrackOrder()}
              disabled={loading}
              className="bg-[#222222] hover:bg-[#C5A059] text-white py-3.5 px-7 text-xs font-serif tracking-widest uppercase font-semibold transition-all duration-300 rounded-lg shadow flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <RefreshCw size={13} className="animate-spin" /> Retrieving...
                </>
              ) : (
                <>
                  Verify Tracking <ArrowRight size={13} />
                </>
              )}
            </button>
          </div>

          {errorText && (
            <div className="bg-red-50 text-red-900 border border-red-150 p-4 rounded-xl flex items-start gap-2.5 text-xs font-sans text-left">
              <AlertCircle size={16} className="text-red-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Unable to locate records</p>
                <p className="text-red-700/80 mt-0.5">{errorText}</p>
              </div>
            </div>
          )}

          {updateSuccess && (
            <div className="bg-emerald-50 text-emerald-900 border border-emerald-150 p-4 rounded-xl flex items-start gap-2.5 text-xs font-sans text-left animate-fade-in font-bold">
              <CheckCircle2 size={16} className="text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <p>{updateSuccess}</p>
              </div>
            </div>
          )}
        </div>

        {/* ================= QUICK SELECTION DIRECTORIES ================= */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* USER MY ORDERS QUICK LINK */}
          <div className="bg-white border border-neutral-150 rounded-2xl p-5 text-left shadow-sm space-y-4">
            <h4 className="text-xs uppercase font-mono tracking-wider font-extrabold text-neutral-700 flex items-center gap-1.5 pb-2.5 border-b border-neutral-100">
              <User size={14} className="text-[#C5A059]" /> Customer Sizing Queue
            </h4>
            
            {!loggedInCustomer ? (
              <div className="py-6 text-center text-neutral-400 text-xs font-sans space-y-2">
                <p>Sign in to view orders on your profile instantly.</p>
                <a href="#desktop-account-btn" onClick={() => (window.location.hash = '#desktop-account-btn')} className="text-[#C5A059] underline font-bold">
                  Identify Customer Profile →
                </a>
              </div>
            ) : clientViewableOrders.length === 0 ? (
              <div className="py-6 text-center text-neutral-400 text-xs font-sans">
                No orders compiled against account {loggedInCustomer.email}.
              </div>
            ) : (
              <div className="space-y-2 text-xs max-h-52 overflow-y-auto pr-1">
                {clientViewableOrders.map((o) => (
                  <button
                    key={o.id}
                    onClick={() => handleSelectLocalOrder(o)}
                    className="w-full text-left p-3 rounded-lg border border-neutral-100 hover:border-[#C5A059]/40 hover:bg-neutral-50/50 transition-all flex justify-between items-center cursor-pointer"
                  >
                    <div className="space-y-1 font-serif">
                      <p className="font-bold text-neutral-800">{o.id.replace('order_', 'DH-')}</p>
                      <p className="font-sans text-[10px] text-neutral-450">{o.cartItems?.length || 0} Apparel Items • {new Date(o.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className={`text-[9px] font-mono px-2 py-0.5 font-bold rounded uppercase ${
                      o.status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {o.status}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ADMIN PENDING ORDERS TRIAGE */}
          <div className="bg-white border border-neutral-150 rounded-2xl p-5 text-left shadow-sm space-y-4">
            <h4 className="text-xs uppercase font-mono tracking-wider font-extrabold text-[#C5A059] flex items-center gap-1.5 pb-2.5 border-b border-neutral-100">
              <ShieldCheck size={14} /> Atelier Manager Triage
            </h4>

            {!isAdmin ? (
              <div className="py-6 text-center text-neutral-400 text-xs font-sans space-y-1.5">
                <p>Only the verified shop UID has administrative access to triage.</p>
                <p className="text-[10px] text-stone-405">Sign in as master administrator to review pending queues.</p>
              </div>
            ) : (
              <div className="space-y-4">
                
                {/* Pending triage status */}
                <div className="space-y-2">
                  <span className="text-[10px] font-mono font-bold text-neutral-450 uppercase tracking-widest block">
                    Pending Consultation ({pendingOrdersList.length})
                  </span>
                  
                  {pendingOrdersList.length === 0 ? (
                    <p className="text-xs font-sans text-neutral-450 italic pl-1">All incoming requests reviewed!</p>
                  ) : (
                    <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                      {pendingOrdersList.map((o) => (
                        <button
                          key={o.id}
                          onClick={() => handleSelectLocalOrder(o)}
                          className="w-full text-left p-2 rounded border border-amber-100 bg-amber-50/20 hover:bg-amber-50/70 transition-all flex justify-between items-center text-[11px] cursor-pointer"
                        >
                          <span className="font-mono font-bold text-neutral-700">{o.clientName} (Review)</span>
                          <span className="text-[10px] text-amber-800 font-mono">Verify fitting →</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Active tailoring queue */}
                <div className="space-y-2 border-t border-neutral-100 pt-2.5">
                  <span className="text-[10px] font-mono font-bold text-[#C5A059] uppercase tracking-widest block">
                    Garments In Sewing Workshop ({activeTailoringList.length})
                  </span>
                  {activeTailoringList.length === 0 ? (
                    <p className="text-xs font-sans text-neutral-450 italic pl-1">No garments cut today.</p>
                  ) : (
                    <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                      {activeTailoringList.map((o) => (
                        <button
                          key={o.id}
                          onClick={() => handleSelectLocalOrder(o)}
                          className="w-full text-left p-2 rounded border border-neutral-100 hover:bg-neutral-50 transition-all flex justify-between items-center text-[11px] cursor-pointer"
                        >
                          <span className="font-sans font-bold text-neutral-700">{o.clientName} ({o.id.replace('order_', 'DH-')})</span>
                          <span className="font-mono text-[9px] uppercase bg-stone-100 p-0.5 text-stone-600 rounded font-bold">{o.status}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            )}
          </div>

        </div>

        {/* ================= DYNAMIC TRACKED RESULTS ================= */}
        <AnimatePresence mode="wait">
          {trackedOrder && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-8 text-left"
            >
              {/* Main tracking statistics card */}
              <div className="bg-white border border-neutral-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
                
                {/* Header overview */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-150 pb-5">
                  <div className="space-y-1 font-serif">
                    <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#C5A059] font-bold">
                      Verified Genuine Order
                    </span>
                    <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-neutral-800">
                      ORDER {trackedOrder.id.replace('order_', 'DH-')}
                    </h3>
                    <p className="text-xs text-neutral-400 font-sans">
                      Client name: <strong className="text-neutral-700">{trackedOrder.clientName}</strong> • Logged in registry on: {new Date(trackedOrder.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-mono font-bold bg-neutral-100 py-1.5 px-3 rounded text-neutral-700 border border-neutral-200">
                      Destination: {trackedOrder.country || 'PKR'}
                    </span>
                    <span className={`px-3 py-1.5 rounded-lg text-xs font-mono font-extrabold uppercase ${
                      trackedOrder.status === 'Completed' ? 'bg-green-100 text-green-800 border border-green-200' :
                      trackedOrder.status === 'Canceled' ? 'bg-red-100 text-red-800 border border-red-200' :
                      trackedOrder.status === 'Shipped' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                      'bg-amber-100 text-amber-800 border border-amber-200 animate-pulse'
                    }`}>
                      ● {trackedOrder.status}
                    </span>
                  </div>
                </div>

                {/* TIMELINE TRACKER STEPPER */}
                <div className="py-6 space-y-8">
                  {trackedOrder.status === 'Canceled' ? (
                    <div className="bg-red-50 text-red-900 px-5 py-4 rounded-xl border border-red-150 flex gap-3 text-xs font-sans">
                      <AlertCircle size={18} className="text-red-700 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold">Inquiry Record Terminated</p>
                        <p className="text-red-700/80 mt-1">This checkout record (ID: {trackedOrder.id}) has been archived or canceled by the system. Standard tracking timeline is suspended.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="relative">
                      {/* Vertical line helper */}
                      <div className="absolute left-[20px] top-[15px] bottom-[15px] w-0.5 bg-neutral-200" />
                      
                      {/* Chronological completed line overlay */}
                      {currentStepIndex > 0 && (
                        <div 
                          className="absolute left-[20px] top-[15px] w-0.5 bg-neutral-800 transition-all duration-700"
                          style={{ height: `${(currentStepIndex / (trackingSteps.length - 1)) * 94}%` }}
                        />
                      )}

                      {/* Step items */}
                      <div className="space-y-6 relative">
                        {trackingSteps.map((step, idx) => {
                          const details = trackingStepDetails[step];
                          const isCompleted = idx < currentStepIndex;
                          const isActive = idx === currentStepIndex;
                          const isFuture = idx > currentStepIndex;

                          return (
                            <div key={idx} className="flex gap-4 items-start pl-0.5">
                              {/* Step icon bead */}
                              <div className={`relative z-10 w-9 h-9 rounded-full flex items-center justify-center shrink-0 border-2 transition-all ${
                                isCompleted ? 'bg-neutral-900 border-neutral-900 text-white' :
                                isActive ? 'bg-neutral-50 border-[#C5A059] text-[#C5A059] shadow-md scale-105' :
                                'bg-white border-neutral-200 text-neutral-300'
                              }`}>
                                {isCompleted ? <CheckCircle2 size={16} /> : details.icon}
                              </div>

                              {/* Step details */}
                              <div className="space-y-1 pt-1.5 flex-1">
                                <h4 className={`text-xs uppercase tracking-wider font-extrabold ${
                                  isActive ? 'text-[#C5A059]' :
                                  isCompleted ? 'text-neutral-800 font-bold' :
                                  'text-neutral-400 font-medium'
                                }`}>
                                  {details.title} {isActive && <span className="text-[9px] bg-amber-100 text-amber-900 font-mono px-2 py-0.5 rounded-sm ml-2 font-bold animate-pulse">Your Status</span>}
                                </h4>
                                <p className={`text-xs leading-relaxed font-sans ${isFuture ? 'text-neutral-300' : 'text-neutral-500'}`}>
                                  {details.subtitle}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* GARMENT DETAILS SUB-GRID */}
                <div className="border-t border-neutral-150 pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Purchase specifications */}
                  <div className="space-y-3 bg-neutral-50 p-4 border border-neutral-200 rounded-2xl">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#C5A059] font-bold block">
                      Ordered Couture Pieces
                    </span>
                    
                    {trackedOrder.cartItems && trackedOrder.cartItems.length > 0 ? (
                      <div className="space-y-3">
                        {trackedOrder.cartItems.map((item, id) => (
                          <div key={id} className="text-xs border-b border-neutral-150/50 pb-2 last:border-b-0 last:pb-0 space-y-1">
                            <div className="flex justify-between font-bold text-neutral-800">
                              <span>{item.productTitle} × {item.quantity}</span>
                              <span className="font-mono text-neutral-700">{item.price.toLocaleString()} PKR</span>
                            </div>
                            <p className="text-[11px] text-neutral-400 font-sans">
                              Base Reference: <strong className="text-neutral-600">{item.selectedSize}</strong> • Style: <strong className="text-neutral-600">{item.category}</strong>
                            </p>

                            {/* Measured specifics */}
                            {item.customMeasurements && (
                              <div className="bg-white border border-neutral-150 rounded-lg p-2.5 mt-1.5 text-[10.5px] font-mono leading-normal space-y-0.5 text-neutral-700">
                                <p className="font-bold border-b border-neutral-100 pb-1 mb-1 text-[#C5A059] uppercase tracking-wider flex items-center gap-1">
                                  <Scissors size={10} /> Pattern Fitting calibrations:
                                </p>
                                <div className="grid grid-cols-5 gap-1 text-center font-bold">
                                  <div className="bg-neutral-50 border border-neutral-100 py-0.5 rounded">Chest: {item.customMeasurements.chest}"</div>
                                  <div className="bg-neutral-50 border border-neutral-100 py-0.5 rounded">Shoulders: {item.customMeasurements.shoulders}"</div>
                                  <div className="bg-neutral-50 border border-neutral-100 py-0.5 rounded">Waist: {item.customMeasurements.waist}"</div>
                                  <div className="bg-neutral-50 border border-neutral-100 py-0.5 rounded">Length: {item.customMeasurements.length}"</div>
                                  <div className="bg-neutral-50 border border-neutral-100 py-0.5 rounded">Sleeves: {item.customMeasurements.sleeves}"</div>
                                </div>
                                {item.customMeasurements.additional_notes && (
                                  <p className="font-sans text-[10px] text-neutral-450 italic mt-1.5">
                                    "{item.customMeasurements.additional_notes}"
                                  </p>
                                )}
                              </div>
                            )}

                          </div>
                        ))}
                        
                        <div className="flex justify-between text-xs font-mono font-bold text-neutral-800 pt-1.5 border-t border-neutral-200">
                          <span>Grand Sum Total:</span>
                          <span className="text-neutral-900 border-b border-[#C5A059] pb-0.5">{trackedOrder.totalPrice?.toLocaleString()} PKR</span>
                        </div>
                      </div>
                    ) : (
                      <div className="text-xs text-neutral-500 font-sans leading-normal">
                        <p>Fabric of Interest: <strong className="text-[#C5A059]">{trackedOrder.categoryInterest}</strong></p>
                        <p className="italic text-neutral-400 mt-2">"{trackedOrder.message || 'Needs full custom fabric selection over WhatsApp.'}"</p>
                      </div>
                    )}
                  </div>

                  {/* Atelier notes logged */}
                  <div className="space-y-3 bg-neutral-50 p-4 border border-neutral-200 rounded-2xl flex flex-col justify-between">
                    <div className="space-y-2">
                      <span className="text-[10px] font-mono uppercase tracking-widest text-[#C5A059] font-bold block">
                        Official Atelier Sewing Logs
                      </span>
                      <p className="text-xs text-neutral-500 font-sans leading-relaxed">
                        Direct updates reported from the chief tailor workshop at Naqi Arcade. Keep track of specific notes written regarding thread counts, embellishments, or courier logs:
                      </p>
                      
                      <div className="p-3 bg-white border border-neutral-150 rounded-xl min-h-24 font-sans text-xs text-neutral-700 italic leading-relaxed">
                        {trackedOrder.notes ? (
                          <p>"{trackedOrder.notes}"</p>
                        ) : (
                          <span className="text-neutral-400">No custom notes recorded for this garment reference yet. Updates will appear immediately here upon administrative entry.</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 text-[10px] font-mono text-neutral-400 mt-3 pt-2.5 border-t border-neutral-100">
                      <MessageSquare size={12} className="text-green-600" />
                      <span>WhatsApp support available via float icon button.</span>
                    </div>
                  </div>

                </div>

              </div>

              {/* ================= ATELIER ADMIN CONTROL ACTIONS ================= */}
              {isAdmin && (
                <div className="bg-gradient-to-br from-[#121212] to-neutral-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-[#C5A059]/40 space-y-6">
                  <div className="flex justify-between items-center border-b border-neutral-800 pb-4">
                    <div className="space-y-1">
                      <h4 className="text-sm font-mono font-bold tracking-widest text-[#C5A059] uppercase flex items-center gap-1.5">
                        <ShieldCheck size={16} /> ADMINISTRATOR ACTION DECK
                      </h4>
                      <p className="text-[11px] font-sans text-neutral-400">
                        Authorize delivery, mark pendings, save custom sewing notes, and alter statuses instantly.
                      </p>
                    </div>
                    <span className="bg-[#C5A059]/10 text-[#C5A059] text-[9px] font-mono uppercase font-bold py-1 px-2.5 rounded border border-[#C5A059]/35">
                      Master Auth Secure
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* Status selection and quick buttons */}
                    <div className="space-y-4">
                      <div className="space-y-1 text-left">
                        <label className="text-[10px] font-mono uppercase text-neutral-400 font-bold block">
                          Transition Sizing State (Status)
                        </label>
                        <select
                          value={trackedOrder.status}
                          onChange={(e) => handleAdminStatusChange(e.target.value as any)}
                          className="w-full bg-neutral-800 border border-neutral-700 rounded-lg font-sans text-xs py-3 px-4 outline-none focus:border-[#C5A059] text-white cursor-pointer uppercase font-bold tracking-wide"
                        >
                          <option value="Pending">Pending Review In Queue</option>
                          <option value="Consulting">Consulting Over Video</option>
                          <option value="Pattern Drafted">Pattern Blueprint Cut</option>
                          <option value="Handcrafted">Workshop Handcrafting</option>
                          <option value="Shipped">Shipped via DHL Carrier</option>
                          <option value="Completed">Completed & Delivered</option>
                          <option value="Canceled">Discard & Cancel Inquiry</option>
                        </select>
                      </div>

                      {/* Direct deliver button */}
                      {trackedOrder.status !== 'Completed' && (
                        <div className="pt-2">
                          <button
                            onClick={handleMarkAsDelivered}
                            className="w-full bg-gold-gradient bg-[#C5A059] hover:bg-[#b08d4b] text-neutral-900 py-3 px-4 text-xs font-mono tracking-widest uppercase font-extrabold transition-all duration-300 rounded-lg shadow-md flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <Truck size={15} /> Complete & Deliver Outfit Package 📦
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Quick Sewing note updates */}
                    <div className="space-y-3">
                      <div className="space-y-1 text-left">
                        <label className="text-[10px] font-mono uppercase text-neutral-400 font-bold block">
                          Internal Sewing Notes / DHL Dispatch slip
                        </label>
                        <textarea
                          value={adminNoteInput}
                          onChange={(e) => setAdminNoteInput(e.target.value)}
                          placeholder="e.g. Fabric sourced and velvet stitched. Boxed on Friday, shipped via DHL with slip #98216315."
                          className="w-full bg-neutral-800 border border-neutral-700 focus:border-[#C5A059] focus:outline-none p-3 text-xs font-sans h-28 text-white rounded-lg resize-none"
                        />
                      </div>

                      <button
                        onClick={handleSaveNotes}
                        className="w-full bg-white/5 border border-neutral-700 hover:bg-neutral-800 hover:border-neutral-600 py-2.5 px-4 text-xs font-mono text-zinc-200 tracking-wider uppercase transition-all duration-300 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <MessageSquare size={13} className="text-[#C5A059]" /> Save Atelier Sewing Logs
                      </button>
                    </div>

                  </div>
                </div>
              )}

            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
};
