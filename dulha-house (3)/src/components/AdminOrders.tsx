import React, { useState } from 'react';
import { CustomOrder } from '../types';
import { useStore } from '../context/StoreContext';
import { 
  Scissors, Trash2, CheckCircle, Search, Filter, Phone, 
  MapPin, Clock, ExternalLink, Image, ShieldCheck, Mail, Truck, ChevronRight,
  ShoppingBag, X
} from 'lucide-react';

interface AdminOrdersProps {
  orders: CustomOrder[];
  updateOrderStatus: (id: string, status: any) => void;
  updateOrderNotes: (id: string, notes: string) => void;
  deleteOrder: (id: string) => void;
  isDarkMode: boolean;
}

export const AdminOrders: React.FC<AdminOrdersProps> = ({
  orders,
  updateOrderStatus,
  updateOrderNotes,
  deleteOrder,
  isDarkMode
}) => {
  const { updateOrderDetails, products } = useStore();

  const getOrderStatusAlertUrl = (order: CustomOrder) => {
    const customerName = order.clientName;
    const orderNum = order.orderNumber || 'your Dulha House order';
    const currentStatus = order.status;
    const trackingUrl = `${window.location.origin}/track?id=${order.id}`;
    
    let text = `*DULHA HOUSE ATELIER ALERT* 🤵‍♂️💍\n`;
    text += `Assalam-o-Alaikum ${customerName},\n\n`;
    text += `We have updated your Groom Outfit Order *${orderNum}* status to:\n`;
    text += `👉 *${currentStatus}*\n\n`;

    if (order.cartItems && order.cartItems.length > 0) {
      text += `*Selected Outfits / Products:*\n`;
      order.cartItems.forEach((item) => {
        const prod = products?.find(p => p.id === item.productId);
        const slug = prod?.slug || item.productId;
        const prodUrl = `${window.location.origin}/product/${slug}`;
        text += `  - ${item.productTitle} (${item.selectedSize}): ${prodUrl}\n`;
      });
      text += `\n`;
    } else if (order.categoryInterest) {
      text += `*Interested Outfit Category:* ${order.categoryInterest}\n\n`;
    }

    if (order.courierName && order.trackingNumber) {
      text += `*Shipping Logistics:*\n`;
      text += `  - Courier: ${order.courierName}\n`;
      text += `  - Tracking Waybill ID: ${order.trackingNumber}\n`;
      if (order.dispatchDate) text += `  - Date Shipped: ${order.dispatchDate}\n`;
      text += `\n`;
    }
    text += `You can review your active body alignment specs, fitting guides, and milestones live on your tracking dashboard here:\n`;
    text += `🔗 ${trackingUrl}\n\n`;
    text += `Please consult Dawood Bhai / Bilal if you have any questions. High precision sherwanis 2026.`;
    
    return `https://wa.me/${order.whatsappNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(text)}`;
  };
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedScreenshotUrl, setSelectedScreenshotUrl] = useState<string | null>(null);

  // Unified list of statuses (new and old for compatibility)
  const statuses = [
    { value: 'all', label: 'All Sizing' },
    { value: 'New Order', label: 'New Order' },
    { value: 'Payment Verified', label: 'Payment Verified' },
    { value: 'Measurement Review', label: 'Measurement Review' },
    { value: 'Tailoring Started', label: 'Tailoring In Progress' },
    { value: 'Quality Check', label: 'Quality Check' },
    { value: 'Ready For Dispatch', label: 'Ready for Dispatch' },
    { value: 'Shipped', label: 'Shipped' },
    { value: 'Delivered', label: 'Delivered' },
    { value: 'Pending', label: 'Old Pending' },
    { value: 'Consulting', label: 'Old Consulting' },
    { value: 'Pattern Drafted', label: 'Old Pattern Drafted' },
    { value: 'Handcrafted', label: 'Old Handcrafted' },
    { value: 'Completed', label: 'Old Completed' },
    { value: 'Canceled', label: 'Canceled' }
  ];

  // Filter orders based on name, city, phone, type, tracking number, or id
  const filteredOrders = orders.filter(o => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = 
      o.clientName.toLowerCase().includes(term) ||
      o.country.toLowerCase().includes(term) ||
      (o.city || '').toLowerCase().includes(term) ||
      (o.orderNumber || '').toLowerCase().includes(term) ||
      (o.whatsappNumber || '').includes(term) ||
      (o.trackingNumber || '').toLowerCase().includes(term);
    
    const matchesFilter = statusFilter === 'all' || o.status === statusFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      {/* Search and Filters bar */}
      <div className={`p-4 rounded-2xl border flex flex-col md:flex-row gap-4 items-center justify-between ${
        isDarkMode ? 'bg-zinc-900/60 border-zinc-800' : 'bg-white border-neutral-150'
      }`}>
        <div className="relative w-full md:max-w-md">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400">
            <Search size={16} />
          </span>
          <input
            type="text"
            placeholder="Search by name, order ID, city, or carrier tracking..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full py-2.5 pl-10 pr-4 text-xs rounded-xl border focus:outline-none focus:ring-1 focus:ring-[#C5A059] ${
              isDarkMode 
                ? 'bg-zinc-950 border-zinc-800 focus:bg-zinc-900 text-stone-200' 
                : 'bg-neutral-50 border-neutral-200 text-stone-900'
            }`}
          />
        </div>

        <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-1.5 md:pb-0 whitespace-nowrap scrollbar-thin">
          {statuses.slice(0, 9).map((item) => (
            <button
              key={item.value}
              onClick={() => setStatusFilter(item.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono tracking-wide transition-all cursor-pointer ${
                statusFilter === item.value
                  ? 'bg-[#C5A059] text-white font-bold'
                  : isDarkMode
                    ? 'bg-zinc-950 hover:bg-zinc-850 text-neutral-400 border border-zinc-800'
                    : 'bg-neutral-55 hover:bg-neutral-100 text-neutral-600 border border-neutral-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Orders List Container */}
      {filteredOrders.length === 0 ? (
        <div className={`p-12 text-center rounded-2xl border ${
          isDarkMode ? 'bg-zinc-900/40 border-zinc-200/5 text-neutral-500' : 'bg-white border-neutral-150 text-neutral-400'
        }`}>
          <ShoppingBag size={32} className="mx-auto mb-3 opacity-40 text-[#C5A059]" />
          <p className="text-xs font-mono">No groom orders match the chosen filters.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredOrders.map((o) => {
            const dateStr = new Date(o.createdAt).toLocaleDateString('en-US', {
              month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
            });

            // Production stages index calculations
            const stages = ['New Order', 'Payment Verified', 'Measurement Review', 'Tailoring Started', 'Quality Check', 'Ready For Dispatch', 'Shipped', 'Delivered'];
            let activeIdx = stages.indexOf(o.status);
            
            // Backwards compatibility mapper for old stages list
            if (activeIdx === -1) {
              const oldStagesMap: { [key: string]: string } = {
                'Pending': 'New Order',
                'Consulting': 'Measurement Review',
                'Pattern Drafted': 'Tailoring Started',
                'Handcrafted': 'Quality Check',
                'Shipped': 'Shipped',
                'Completed': 'Delivered'
              };
              const mapped = oldStagesMap[o.status];
              activeIdx = mapped ? stages.indexOf(mapped) : 0;
            }

            return (
              <div 
                key={o.id} 
                className={`p-6 rounded-2xl border transition-all duration-300 hover:shadow-md ${
                  isDarkMode 
                    ? 'bg-zinc-900/40 border-zinc-200/5 hover:border-[#C5A059]/40' 
                    : 'bg-white border-neutral-150 hover:border-[#C5A059]/30'
                }`}
              >
                {/* Order Top Section */}
                <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-4 pb-4 border-b border-dashed border-neutral-200/20 mb-4 font-sans">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h4 className="font-serif text-base font-bold text-[#C5A059] uppercase tracking-wide">
                        {o.clientName}
                      </h4>
                      {o.orderNumber && (
                        <span className="text-[11px] font-mono font-black text-[#C5A059] bg-[#C5A059]/10 px-2 py-0.5 rounded border border-[#C5A059]/20">
                          {o.orderNumber}
                        </span>
                      )}
                      <span className="text-[10px] font-mono py-0.5 px-2.5 rounded bg-zinc-800/10 dark:bg-zinc-800 text-neutral-400 font-bold uppercase flex items-center gap-1">
                        <MapPin size={10} /> {o.city ? `${o.city}, ` : ''}{o.country}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-[10px] text-neutral-400 font-mono">
                      <span className="flex items-center gap-1"><Clock size={11} /> {dateStr}</span>
                      {o.email && <span className="flex items-center gap-1"><Mail size={11} /> {o.email}</span>}
                    </div>
                  </div>

                  {/* Operational status and deletes */}
                  <div className="flex items-center gap-2.5 shrink-0 self-start lg:self-auto font-mono">
                    <span className="text-[10px] text-neutral-400 uppercase font-bold">Progress:</span>
                    <select
                      value={o.status}
                      onChange={(e) => updateOrderStatus(o.id, e.target.value as any)}
                      className={`text-[11px] font-mono py-1 px-2 border rounded-lg focus:outline-none focus:border-[#C5A059] ${
                        isDarkMode ? 'bg-zinc-950 border-zinc-800 text-stone-200' : 'bg-white border-neutral-200 text-stone-850'
                      }`}
                    >
                      <option value="New Order">1. New Order</option>
                      <option value="Payment Verified">2. Payment Verified</option>
                      <option value="Measurement Review">3. Measurement Review</option>
                      <option value="Tailoring Started">4. Tailoring In Progress</option>
                      <option value="Quality Check">5. Quality Check</option>
                      <option value="Ready For Dispatch">6. Ready for Dispatch</option>
                      <option value="Shipped">7. Shipped</option>
                      <option value="Delivered">8. Delivered</option>
                      <option value="Canceled">Canceled</option>
                    </select>

                    <button
                      onClick={() => {
                        if (confirm(`Confirm permanent deletion on ${o.clientName}'s sizing record?`)) deleteOrder(o.id);
                      }}
                      className="p-1 px-2.5 text-neutral-400 hover:text-red-500 rounded-lg hover:bg-neutral-105 border border-transparent hover:border-red-500/20 transition-all cursor-pointer"
                      title="Wipe Sizing Inquiry"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                {/* Main Content Grid splits left specifications & right logs */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                  
                  {/* Left Column: Garments & Sizing Details */}
                  <div className={`p-4 rounded-xl border flex flex-col justify-between ${
                    isDarkMode ? 'bg-zinc-950/60 border-zinc-800' : 'bg-stone-50/50 border-neutral-150'
                  }`}>
                    <div>
                      <h5 className="text-[10px] font-mono uppercase text-[#C5A059] tracking-widest font-bold pb-2 border-b border-dashed border-neutral-200/10 mb-3">
                        Groom Outfit Selections
                      </h5>
                      {o.cartItems && o.cartItems.length > 0 ? (
                        <div className="space-y-3 font-serif">
                          {o.cartItems.map((item, idx) => (
                            <div key={idx} className="space-y-2 pb-2 last:pb-0 border-b border-dashed border-neutral-200/10 last:border-0 text-xs">
                              <div className="flex justify-between font-serif font-bold">
                                <span className={isDarkMode ? 'text-neutral-100' : 'text-neutral-900'}>{item.productTitle} × {item.quantity}</span>
                                <span className="font-mono text-[#C5A059]">{item.price.toLocaleString()} PKR Each</span>
                              </div>
                              <p className="text-[10.5px] text-neutral-400 font-sans">
                                Selection sizing option: <strong className="text-neutral-200 bg-neutral-800 px-1.5 py-0.5 rounded text-[9.5px] font-mono">{item.selectedSize}</strong>
                              </p>
                              
                              {/* Pattern measurement drafting calibrations */}
                              {item.customMeasurements && (
                                <div className="p-3 bg-zinc-950 border border-[#C5A059]/20 rounded-lg text-[#C5A059] font-mono text-[10.5px] shadow">
                                  <div className="flex items-center gap-1.5 border-b border-neutral-800 pb-1.5 mb-2">
                                    <Scissors size={11} className="animate-pulse" />
                                    <span className="uppercase text-[9.5px] font-bold tracking-wider">Atelier Pattern Calibrations (Inches)</span>
                                  </div>
                                  <div className="grid grid-cols-5 gap-1.5 text-center text-[10px] font-bold">
                                    <div className="bg-neutral-900 border border-neutral-800 p-1.5 rounded-md">
                                      <span className="text-[8px] text-neutral-500 block">Chest</span>
                                      {item.customMeasurements.chest}"
                                    </div>
                                    <div className="bg-neutral-900 border border-neutral-800 p-1.5 rounded-md">
                                      <span className="text-[8px] text-neutral-500 block">Shoulder</span>
                                      {item.customMeasurements.shoulders}"
                                    </div>
                                    <div className="bg-neutral-900 border border-neutral-800 p-1.5 rounded-md">
                                      <span className="text-[8px] text-neutral-500 block">Waist</span>
                                      {item.customMeasurements.waist}"
                                    </div>
                                    <div className="bg-neutral-900 border border-neutral-800 p-1.5 rounded-md">
                                      <span className="text-[8px] text-neutral-500 block">Length</span>
                                      {item.customMeasurements.length}"
                                    </div>
                                    <div className="bg-neutral-900 border border-neutral-800 p-1.5 rounded-md">
                                      <span className="text-[8px] text-neutral-500 block">Sleeves</span>
                                      {item.customMeasurements.sleeves}"
                                    </div>
                                  </div>
                                  {item.customMeasurements.additional_notes && (
                                    <div className="mt-2 text-[9.5px] text-neutral-400 font-sans italic pt-1 border-t border-neutral-800">
                                      " {item.customMeasurements.additional_notes} "
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-xs space-y-2 leading-relaxed">
                          <p className="font-serif">
                            Fabric category interest: <strong className="text-[#C5A059] font-bold font-sans uppercase font-mono text-[10px] bg-[#C5A059]/10 px-2 py-0.5 rounded">{o.categoryInterest || 'Sherwani'}</strong>
                          </p>
                          <p className="text-neutral-400 font-sans italic text-[11px]">
                            " {o.message || 'No checkout items loaded. Sizing consultation required.'} "
                          </p>
                        </div>
                      )}

                      {/* Display address details */}
                      {o.fullAddress && (
                        <div className="mt-4 pt-3 border-t border-dashed border-neutral-200/10 text-[10px] font-mono space-y-1">
                          <span className="text-neutral-400 font-bold block">SHIPPING DESTINATION:</span>
                          <p className={`${isDarkMode ? 'text-zinc-300' : 'text-neutral-800'} font-sans text-xs italic`}>{o.fullAddress}</p>
                          {o.phoneNumber && <p className="text-neutral-500">Phone: {o.phoneNumber}</p>}
                        </div>
                      )}
                      
                      {/* Financial breakdown */}
                      <div className="mt-4 pt-3 border-t border-dashed border-[#C5A059]/20 flex flex-wrap gap-2 justify-between items-center text-[10px] font-mono bg-neutral-900/10 dark:bg-neutral-900/30 p-2 rounded-lg">
                        <div>
                          <span className="text-neutral-400">Total Price: </span>
                          <strong className="text-[#C5A059] font-serif text-[11px] block">{o.totalPrice.toLocaleString()} PKR</strong>
                        </div>
                        {o.finalPriceAfterDiscounts !== undefined && o.finalPriceAfterDiscounts !== o.totalPrice && (
                          <div className="text-right">
                            <span className="text-neutral-400">Discounted Net: </span>
                            <strong className="text-emerald-500 text-[11px] block">{o.finalPriceAfterDiscounts.toLocaleString()} PKR</strong>
                          </div>
                        )}
                        <div className="flex gap-2">
                          {o.pointsRedeemed ? (
                            <span className="bg-rose-500/10 text-rose-500 text-[9px] px-1.5 py-0.5 rounded font-bold">
                              -{o.pointsRedeemed} PTS
                            </span>
                          ) : null}
                          {o.walletRefundApplied ? (
                            <span className="bg-emerald-500/10 text-emerald-500 text-[9px] px-1.5 py-0.5 rounded font-bold">
                              -₨ {o.walletRefundApplied} Wallet
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    {/* Chat communication action buttons */}
                    {o.whatsappNumber && (
                      <div className="pt-4 border-t border-neutral-200/10 flex flex-col gap-2 mt-3 font-mono">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-neutral-400">Direct Chatway Pipe</span>
                          <span className="text-[9px] bg-emerald-500/10 text-emerald-600 px-1.5 py-0.5 rounded font-black uppercase">Live</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <a
                            href={`https://wa.me/${o.whatsappNumber.replace(/[^0-9]/g, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            className="bg-zinc-800 hover:bg-zinc-700 text-stone-200 text-[10px] font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-neutral-700/20 text-center"
                          >
                            <Phone size={11} /> Chat Client
                          </a>
                          <a
                            href={getOrderStatusAlertUrl(o)}
                            target="_blank"
                            rel="noreferrer"
                            className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer text-center"
                          >
                            <ExternalLink size={11} /> Send Status Alert
                          </a>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Column: Interactive Admin notes, logistics panel & payments receipt */}
                  <div className="flex flex-col gap-4">
                    
                    {/* Panel 1: Sizing Details, Payment Status & Screenshots */}
                    <div className={`p-4 rounded-xl border flex-1 flex flex-col justify-between ${
                      isDarkMode ? 'bg-zinc-950/60 border-zinc-800' : 'bg-stone-50/50 border-neutral-150'
                    }`}>
                      <div className="space-y-3 font-mono">
                        <h5 className="text-[10px] uppercase text-[#C5A059] tracking-widest font-bold pb-2 border-b border-neutral-800 flex items-center justify-between">
                          <span>Financial Status & screenshot Gateway</span>
                          <span className="text-[9px] text-[#C5A059]">{o.paymentMethod || 'Gateway'}</span>
                        </h5>

                        <div className="grid grid-cols-2 gap-3 text-[10px]">
                          {/* Payment status dropdown */}
                          <div className="space-y-1">
                            <label className="text-neutral-400 uppercase text-[9px] font-bold block">Payment Status:</label>
                            <select
                              value={o.paymentStatus || 'Pending COD'}
                              onChange={(e) => updateOrderDetails(o.id, { paymentStatus: e.target.value as any })}
                              className={`w-full text-xs font-mono py-1.5 px-2 border rounded focus:outline-none focus:ring-1 focus:ring-[#C5A059] ${
                                isDarkMode ? 'bg-zinc-900 border-zinc-800 text-stone-200' : 'bg-white border-neutral-200 text-stone-900'
                              }`}
                            >
                              <option value="Pending COD">Pending COD</option>
                              <option value="Payment Submitted">Payment Submitted</option>
                              <option value="Payment Verified">Payment Verified</option>
                              <option value="Payment Rejected">Payment Rejected</option>
                            </select>
                          </div>

                          {/* Transaction Log fields if available */}
                          {o.transactionId && (
                            <div className="space-y-1 bg-neutral-900/20 p-1.5 rounded-md">
                              <span className="text-neutral-400 block text-[8px] uppercase">Transaction ID:</span>
                              <strong className="text-[#C5A059] text-xs break-all select-all font-mono leading-none">{o.transactionId}</strong>
                            </div>
                          )}
                        </div>

                        {/* Interactive Payment Receipt screenshot modal trigger */}
                        {o.paymentScreenshot ? (
                          <div className="space-y-1.5">
                            <span className="text-[9px] text-neutral-400 block uppercase">Client Uploaded Receipt Screenshot:</span>
                            <div className="relative group overflow-hidden border border-neutral-200/20 rounded bg-black/40 h-16 flex items-center justify-center cursor-pointer max-w-xs">
                              <img 
                                src={o.paymentScreenshot} 
                                alt="Payment Receipt" 
                                className="h-full object-contain transition-transform group-hover:scale-105"
                              />
                              <div 
                                className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-[10px] font-bold"
                                onClick={() => setSelectedScreenshotUrl(o.paymentScreenshot || null)}
                              >
                                <ExternalLink size={12} className="mr-1.5 text-[#C5A059]" /> View Screenshot
                              </div>
                            </div>
                          </div>
                        ) : o.paymentMethod && o.paymentMethod !== 'Cash on Delivery' ? (
                          <p className="text-[10px] italic text-amber-500 bg-amber-500/5 p-2 rounded border border-amber-500/10">
                            ⚠ No screenshot receipt uploaded yet by customer for their transaction.
                          </p>
                        ) : null}
                      </div>

                      <div className="flex items-center gap-1 text-[10px] font-mono border-t border-neutral-800 pt-2 mt-3 text-neutral-400">
                        <Clock size={11} className="text-[#C5A059]" /> Log payment date: {o.paymentDate || 'current'}
                      </div>
                    </div>

                    {/* Panel 2: Logistics / Courier Carrier Control */}
                    <div className={`p-4 rounded-xl border flex-1 flex flex-col justify-between ${
                      isDarkMode ? 'bg-zinc-950/60 border-zinc-800' : 'bg-stone-50/50 border-neutral-150'
                    }`}>
                      <div className="space-y-3 font-mono">
                        <h5 className="text-[10px] uppercase text-[#C5A059] tracking-widest font-bold pb-2 border-b border-neutral-800 flex items-center justify-between">
                          <span>Dispatch & Logistics tracking</span>
                          <span className="text-[9px] text-emerald-500">Shipped</span>
                        </h5>

                        <div className="grid grid-cols-3 gap-2 text-[10px]">
                          <div className="space-y-1">
                            <label className="text-neutral-400 text-[8.5px] block uppercase">Courier:</label>
                            <input 
                              type="text"
                              value={o.courierName || ''}
                              placeholder="e.g. DHL Express"
                              onChange={(e) => updateOrderDetails(o.id, { courierName: e.target.value })}
                              className={`w-full text-xs font-mono p-1 rounded-md border focus:outline-none focus:ring-1 focus:ring-[#C5A059] ${
                                isDarkMode ? 'bg-zinc-900 border-zinc-800 text-stone-200' : 'bg-white border-neutral-200 text-stone-900'
                              }`}
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-neutral-400 text-[8.5px] block uppercase">Waybill Id:</label>
                            <input 
                              type="text"
                              value={o.trackingNumber || ''}
                              placeholder="e.g. 99104A"
                              onChange={(e) => updateOrderDetails(o.id, { trackingNumber: e.target.value })}
                              className={`w-full text-xs font-mono p-1 rounded-md border focus:outline-none focus:ring-1 focus:ring-[#C5A059] ${
                                isDarkMode ? 'bg-zinc-900 border-zinc-800 text-stone-200' : 'bg-white border-neutral-200 text-stone-900'
                              }`}
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-neutral-400 text-[8.5px] block uppercase">Dispatch Date:</label>
                            <input 
                              type="text"
                              value={o.dispatchDate || ''}
                              placeholder="e.g. today"
                              onChange={(e) => updateOrderDetails(o.id, { dispatchDate: e.target.value })}
                              className={`w-full text-xs font-sans p-1 rounded-md border focus:outline-none focus:ring-1 focus:ring-[#C5A059] ${
                                isDarkMode ? 'bg-zinc-900 border-zinc-800 text-stone-200' : 'bg-white border-neutral-200 text-stone-900'
                              }`}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 text-[10.5px] font-mono border-t border-neutral-800 pt-2 mt-3 text-neutral-400">
                        <Truck size={11} className="text-[#C5A059]" /> Courier details sync back instantly
                      </div>
                    </div>

                    {/* Panel 3: Internal Atelier Sewing Notes */}
                    <div className={`p-4 rounded-xl border ${
                      isDarkMode ? 'bg-zinc-950/60 border-zinc-800' : 'bg-stone-50/50 border-neutral-150'
                    }`}>
                      <h5 className="text-[10px] font-mono uppercase text-[#C5A059] tracking-widest font-bold pb-2 border-b border-neutral-800 mb-3">
                        Internal Workshop Sewing Notes
                      </h5>
                      <textarea
                        value={o.notes || ''}
                        onChange={(e) => updateOrderNotes(o.id, e.target.value)}
                        className={`w-full text-xs font-sans p-2 rounded-md border h-16 focus:outline-none focus:ring-1 focus:ring-[#C5A059] leading-relaxed resize-none ${
                          isDarkMode 
                            ? 'bg-zinc-900 border-zinc-800 text-stone-200' 
                            : 'bg-white border-neutral-200 text-stone-900'
                        }`}
                        placeholder="Assign master cutter, log thread codes..."
                      />
                    </div>
                  </div>

                </div>

                {/* Horizontal Progress Map Timeline rendering */}
                <div className="mt-6 pt-5 border-t border-neutral-200/10">
                  <div className="flex items-center justify-between text-[9px] font-mono font-bold tracking-wider text-neutral-400 uppercase mb-3">
                    <span>SEWING MILLSTONE PROGRESS MAP</span>
                    <span className="text-[#C5A059]">Active: {o.status}</span>
                  </div>
                  
                  {/* Milestones horizontal lines track */}
                  <div className="relative flex justify-between items-center w-full px-2">
                    <div className="absolute left-0 right-0 h-1 z-0 rounded-full bg-neutral-200 dark:bg-neutral-800">
                      <div 
                        className="bg-[#C5A059] h-full transition-all duration-500 rounded-full" 
                        style={{ width: `${(Math.max(0, activeIdx) / (stages.length - 1)) * 100}%` }}
                      />
                    </div>

                    {/* Stage nodes loops */}
                    {stages.map((stG, sIdx) => {
                      const completed = sIdx <= activeIdx;
                      const active = sIdx === activeIdx;

                      return (
                        <div key={stG} className="flex flex-col items-center z-10 w-12 text-center select-none font-mono">
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center border font-mono text-[9px] font-bold transition-all ${
                            active
                              ? 'bg-[#C5A059] border-[#C5A059] text-white scale-125 shadow-lg'
                              : completed
                                ? 'bg-zinc-950 dark:bg-zinc-100 dark:text-zinc-950 text-white border-zinc-950 dark:border-zinc-100'
                                : isDarkMode
                                  ? 'bg-zinc-900 border-zinc-800 text-neutral-500'
                                  : 'bg-neutral-100 border-neutral-250 text-neutral-400'
                          }`}>
                            {completed ? '✓' : sIdx + 1}
                          </div>
                          <span className="text-[7.5px] uppercase tracking-wider text-neutral-400 mt-2 line-clamp-1 w-14 font-semibold">
                            {stG}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* LIGHTBOX POPUP SPECIFIC MODAL SHOWING SCREENSHOT PREVIEW COHESIVELY */}
      {selectedScreenshotUrl && (
        <div 
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in cursor-zoom-out"
          onClick={() => setSelectedScreenshotUrl(null)}
        >
          <div className="relative max-w-2xl max-h-[85vh] overflow-hidden bg-zinc-950 rounded-xl p-2 border border-[#C5A059]">
            <button 
              className="absolute top-4 right-4 bg-black/60 text-white rounded-full p-1.5 hover:bg-black/90 cursor-pointer"
              onClick={() => setSelectedScreenshotUrl(null)}
            >
              <X size={20} />
            </button>
            <img 
              src={selectedScreenshotUrl} 
              alt="Receipt zoom view" 
              className="max-w-full max-h-[80vh] object-contain rounded"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      )}

    </div>
  );
};
