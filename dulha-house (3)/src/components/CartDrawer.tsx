import React from 'react';
import { useStore } from '../context/StoreContext';
import { CURRENCY_MAP } from '../data/products';
import { 
  X, Trash2, ShoppingBag, ArrowRight, Smartphone, Coins, Truck, Check, 
  CreditCard, QrCode, UploadCloud, CheckCircle2, ShieldCheck, Mail, 
  ArrowLeft, Phone, MapPin, Building, Calendar 
} from 'lucide-react';
import { CustomMeasurements } from '../types';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    currency,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    loggedInCustomer,
    addOrder,
    navigateTo,
    orders
  } = useStore();

  const currentCurrency = CURRENCY_MAP[currency];

  // Loyalty Points & Wallet Balance Redemption States for logged in Customer
  const [redeemPoints, setRedeemPoints] = React.useState<number>(0);
  const [redeemWallet, setRedeemWallet] = React.useState<number>(0);

  // Checkout Multi-Step Wizard:
  // 1: Review Drawer, 2: Select Payment Method, 3: Customer Information, 4: Order Success
  const [checkoutStep, setCheckoutStep] = React.useState<number>(1);
  const [paymentGateway, setPaymentGateway] = React.useState<'easypaisa' | 'jazzcash' | 'cod' | 'bank_transfer'>('cod');

  // STEP 5: Payment details & screenshot upload
  const [screenshotFile, setScreenshotFile] = React.useState<string>('');
  const [transactionId, setTransactionId] = React.useState<string>('');
  const [paymentDate, setPaymentDate] = React.useState<string>('');

  // STEP 6: Customer Information fields
  const [clientFullName, setClientFullName] = React.useState<string>('');
  const [clientPhone, setClientPhone] = React.useState<string>('');
  const [clientWhatsApp, setClientWhatsApp] = React.useState<string>('');
  const [clientEmail, setClientEmail] = React.useState<string>('');
  const [clientCity, setClientCity] = React.useState<string>('');
  const [clientAddress, setClientAddress] = React.useState<string>('');

  // STEP 7: Order confirmation
  const [placedOrderNumber, setPlacedOrderNumber] = React.useState<string>('');
  const [isEmailViewOpen, setIsEmailViewOpen] = React.useState<boolean>(false);

  // Auto pre-populate fields if customer profile is signed in
  React.useEffect(() => {
    if (loggedInCustomer) {
      setClientFullName(loggedInCustomer.fullName || '');
      setClientWhatsApp(loggedInCustomer.whatsappNumber || '');
      setClientPhone(loggedInCustomer.whatsappNumber || '');
      setClientEmail(loggedInCustomer.email || '');
    }
  }, [loggedInCustomer]);

  // Reset inputs when drawer state, login state or cart changes
  React.useEffect(() => {
    if (!isCartOpen) {
      // Keep order summary but reset steps if empty
      if (cart.length === 0) {
        setCheckoutStep(1);
      }
    }
  }, [isCartOpen, cart.length]);

  // Computations
  const totalPkr = cart.reduce((total, item) => {
    const price = item.product.discount_price_pkr || item.product.base_price_pkr;
    return total + price * item.quantity;
  }, 0);

  // Dynamic VIP Discounts
  const pointsDiscount = loggedInCustomer ? Math.min(loggedInCustomer.points, redeemPoints, totalPkr) : 0;
  const walletDiscount = loggedInCustomer ? Math.min(loggedInCustomer.commissionsEarned, redeemWallet, totalPkr - pointsDiscount) : 0;
  const finalPrice = Math.max(0, totalPkr - pointsDiscount - walletDiscount);

  // Handle local screenshot file preview
  const handleScreenshotInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setScreenshotFile(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Process checkout and submit order
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    if (!clientFullName.trim() || !clientPhone.trim() || !clientWhatsApp.trim() || !clientEmail.trim() || !clientCity.trim() || !clientAddress.trim()) {
      alert("Please fill out all the fields in the Customer Information Form.");
      return;
    }

    // Pre-calculate sequential luxury order number: e.g. DH-2026-1004
    const nextSeq = 1001 + orders.length;
    const generatedNum = `DH-2026-${nextSeq}`;
    setPlacedOrderNumber(generatedNum);

    // Determine target statuses according to selection
    const gatewayLabel = 
      paymentGateway === 'easypaisa' ? 'Easypaisa' : 
      paymentGateway === 'jazzcash' ? 'JazzCash' : 
      paymentGateway === 'bank_transfer' ? 'Bank Transfer' : 'Cash on Delivery';

    const orderPaymentStatus = paymentGateway === 'cod' ? 'Pending COD' : 'Payment Submitted';
    const initOrderStatus = 'New Order';

    // Save to Firestore Database dynamically
    await addOrder({
      type: 'cart_order',
      clientName: clientFullName.trim(),
      whatsappNumber: clientWhatsApp.trim(),
      phoneNumber: clientPhone.trim(),
      email: clientEmail.trim(),
      city: clientCity.trim(),
      fullAddress: clientAddress.trim(),
      country: 'Pakistan',
      orderNumber: generatedNum,
      paymentMethod: gatewayLabel,
      paymentStatus: orderPaymentStatus,
      status: initOrderStatus,
      paymentScreenshot: screenshotFile || undefined,
      transactionId: transactionId || undefined,
      paymentDate: paymentDate || new Date().toLocaleDateString(),
      cartItems: cart.map(item => ({
        productId: item.product.id,
        productTitle: item.product.title,
        category: item.product.category,
        selectedSize: item.selectedSize,
        quantity: item.quantity,
        price: item.product.discount_price_pkr || item.product.base_price_pkr,
        customMeasurements: item.customMeasurements,
      })),
      totalPrice: totalPkr,
      pointsRedeemed: pointsDiscount,
      walletRefundApplied: walletDiscount,
      finalPriceAfterDiscounts: finalPrice,
      currency: 'PKR',
    });

    // Advance to confirmation screen
    setCheckoutStep(4);
  };

  // Launch pre-populated WhatsApp message
  const triggerWhatsAppMessage = () => {
    const gatewayLabel = 
      paymentGateway === 'easypaisa' ? 'Easypaisa' : 
      paymentGateway === 'jazzcash' ? 'JazzCash' : 
      paymentGateway === 'bank_transfer' ? 'Bank Transfer' : 'Cash on Delivery';

    let msg = `*NEW GROOM OUTFIT ORDER - DULHA HOUSE* 🤵‍♂️💍\n`;
    msg += `===================================\n`;
    msg += `*Order Reference:* ${placedOrderNumber}\n`;
    msg += `*Buyer Name:* ${clientFullName}\n`;
    msg += `*WhatsApp/Call:* ${clientWhatsApp}\n`;
    msg += `*Destination City:* ${clientCity}\n`;
    msg += `*Address:* ${clientAddress}\n`;
    msg += `*Payment Gateway:* ${gatewayLabel}\n`;
    msg += `*Payment Status:* ${paymentGateway === 'cod' ? 'Pending COD' : 'Payment Submitted'}\n`;
    
    if (transactionId) msg += `*Transaction ID:* ${transactionId}\n`;
    if (paymentGateway !== 'cod' && screenshotFile) {
      msg += `*Screenshot:* Submitted via Portal\n`;
    }
    msg += `===================================\n\n`;

    cart.forEach((item, index) => {
      const price = item.product.discount_price_pkr || item.product.base_price_pkr;
      const productSlug = item.product.slug || item.product.id;
      const productUrl = `${window.location.origin}/product/${productSlug}`;
      msg += `*${index + 1}. ${item.product.title}*\n`;
      msg += `   Color: ${item.product.color} | Size: *${item.selectedSize}*\n`;
      msg += `   Qty: ${item.quantity} | Total: ${currentCurrency.format(price * item.quantity)}\n`;
      msg += `   View Outfit: ${productUrl}\n`;
      if (item.selectedSize === 'Custom Made' && item.customMeasurements) {
        msg += `   📐 Chest:${item.customMeasurements.chest}" Shoulder:${item.customMeasurements.shoulders}" Waist:${item.customMeasurements.waist}" Length:${item.customMeasurements.length}" Sleeves:${item.customMeasurements.sleeves}"\n`;
      }
      msg += `\n`;
    });

    msg += `*SUBTOTAL:* ${currentCurrency.format(totalPkr)}\n`;
    if (pointsDiscount > 0 || walletDiscount > 0) {
      msg += `*LOYLATY DISCOUNTS:* -₨ ${(pointsDiscount + walletDiscount).toLocaleString()}\n`;
    }
    msg += `*SHIPPING:* Free Worldwide\n`;
    msg += `*FINAL AMOUNT:* ${currentCurrency.format(finalPrice)}\n\n`;
    msg += `Assalam-o-Alaikum, I have submitted my outfit orders on the portal. Please verify my screenshot, assign Bilal for custom review, and schedule the video fit alignment meeting!`;

    const encodedText = encodeURIComponent(msg);
    window.open(`https://wa.me/923177500221?text=${encodedText}`, '_blank');
  };

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden font-sans" id="cart-drawer-overlay">
      {/* Black Drop Background */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
        onClick={() => setIsCartOpen(false)}
      ></div>

      <div className="absolute inset-y-0 right-0 max-w-full flex">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between h-full">
          
          {/* Header */}
          <div className="p-4 border-b border-neutral-100 flex items-center justify-between bg-neutral-50 shrink-0">
            <div className="flex items-center gap-2">
              <ShoppingBag size={20} className="text-[#C5A059]" />
              <h2 className="text-xs font-serif font-semibold text-neutral-800 tracking-wider uppercase">
                {checkoutStep === 4 ? "Order Confirmed!" : "CURATOR'S OUTFIT DRAWER"}
              </h2>
              {checkoutStep < 4 && (
                <span className="bg-[#C5A059]/10 text-[#C5A059] text-[10px] font-mono font-bold px-2 py-0.5 rounded-full">
                  {cart.reduce((sum, item) => sum + item.quantity, 0)} Items
                </span>
              )}
            </div>
            <button 
              onClick={() => setIsCartOpen(false)}
              className="p-2 text-neutral-400 hover:text-neutral-800 cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          {/* Stepper Wizard Indicator */}
          {checkoutStep < 4 && (
            <div className="bg-neutral-100/80 px-4 py-2 border-b border-neutral-200/50 flex justify-between gap-1 text-[10px] font-mono shrink-0">
              <div className={`flex items-center gap-1 ${checkoutStep === 1 ? 'text-[#C5A059] font-bold' : 'text-neutral-400'}`}>
                <span>1. Review</span>
              </div>
              <span className="text-neutral-300">/</span>
              <div className={`flex items-center gap-1 ${checkoutStep === 2 ? 'text-[#C5A059] font-bold' : 'text-neutral-400'}`}>
                <span>2. Payment</span>
              </div>
              <span className="text-neutral-300">/</span>
              <div className={`flex items-center gap-1 ${checkoutStep === 3 ? 'text-[#C5A059] font-bold' : 'text-neutral-400'}`}>
                <span>3. Details</span>
              </div>
            </div>
          )}

          {/* Core Body Container based on Steps */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            
            {/* STEP 1: ITEM REVIEW & VIP POINTS APPLICATION */}
            {checkoutStep === 1 && (
              <>
                {cart.length === 0 ? (
                  <div className="h-full py-16 flex flex-col items-center justify-center text-center space-y-4">
                    <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-400">
                      <ShoppingBag size={28} />
                    </div>
                    <div>
                      <h3 className="font-serif text-sm font-bold text-neutral-700 uppercase tracking-wider">Your drawer is empty</h3>
                      <p className="text-xs text-neutral-400 max-w-[250px] mx-auto mt-1 leading-relaxed">
                        Select beautiful Kurtas, Sherwanis, shoes, or turbans to add to your Outfit Drawer.
                      </p>
                    </div>
                    <button
                      onClick={() => setIsCartOpen(false)}
                      className="bg-[#222222] text-white hover:bg-[#C5A059] text-[10px] font-mono tracking-widest uppercase py-3 px-6 transition-colors rounded-sm cursor-pointer"
                    >
                      Return to Boutique
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <span className="text-[9.5px] font-mono tracking-widest font-extrabold text-[#C5A059] uppercase block border-b border-neutral-100 pb-1">
                      📋 Outfits Curated in Drawer
                    </span>
                    
                    {cart.map((item) => {
                      const itemPrice = item.product.discount_price_pkr || item.product.base_price_pkr;
                      return (
                        <div 
                          key={`${item.product.id}-${item.selectedSize}`}
                          className="flex gap-3 pb-3 border-b border-neutral-150 text-left relative animate-fade-in"
                        >
                          <img 
                            src={item.product.images[0]} 
                            alt={item.product.title}
                            referrerPolicy="no-referrer"
                            className="w-14 h-18 object-cover rounded bg-neutral-100 border border-neutral-200"
                          />

                          <div className="flex-1 flex flex-col justify-between">
                            <div>
                              <div className="flex justify-between items-start gap-1">
                                <h4 className="text-xs uppercase font-extrabold tracking-tight text-neutral-800 line-clamp-1">
                                  {item.product.title}
                                </h4>
                                <button
                                  onClick={() => removeFromCart(item.product.id, item.selectedSize)}
                                  className="text-neutral-400 hover:text-red-500 cursor-pointer p-0.5"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                              <div className="flex flex-wrap items-center gap-x-2 text-[10px] font-mono mt-0.5 text-neutral-500">
                                <span>Color: <strong className="text-neutral-800">{item.product.color}</strong></span>
                                <span className="text-neutral-300">|</span>
                                <span>Fit Size: <strong className="text-[#C5A059]">{item.selectedSize}</strong></span>
                              </div>

                              {item.selectedSize === 'Custom Made' && item.customMeasurements && (
                                <div className="mt-1 bg-amber-50/50 p-1 rounded text-[8.5px] border border-amber-500/10 text-neutral-600 font-mono grid grid-cols-5 gap-0.5">
                                  <div>C: {item.customMeasurements.chest}"</div>
                                  <div>S: {item.customMeasurements.shoulders}"</div>
                                  <div>W: {item.customMeasurements.waist}"</div>
                                  <div>L: {item.customMeasurements.length}"</div>
                                  <div>Sl: {item.customMeasurements.sleeves}"</div>
                                </div>
                              )}
                            </div>

                            <div className="flex justify-between items-center mt-1.5 pt-1 border-t border-dashed border-neutral-100">
                              <div className="flex items-center border border-neutral-200 rounded overflow-hidden h-5 text-[10px] bg-white">
                                <button
                                  onClick={() => updateCartQuantity(item.product.id, item.selectedSize, item.quantity - 1)}
                                  className="px-1 text-neutral-500 hover:bg-neutral-50 h-full flex items-center justify-center cursor-pointer font-bold"
                                >
                                  -
                                </button>
                                <span className="px-1.5 font-bold text-neutral-800 min-w-4 text-center font-mono">
                                  {item.quantity}
                                </span>
                                <button
                                  onClick={() => updateCartQuantity(item.product.id, item.selectedSize, item.quantity + 1)}
                                  className="px-1 text-neutral-500 hover:bg-neutral-50 h-full flex items-center justify-center cursor-pointer font-bold"
                                >
                                  +
                                </button>
                              </div>

                              <div className="text-[10px] font-mono text-neutral-700">
                                <span className="text-[9px] text-neutral-400 block text-right font-normal">
                                  Unit: {currentCurrency.format(itemPrice)}
                                </span>
                                <strong className="text-neutral-800 block">
                                  Total: {currentCurrency.format(itemPrice * item.quantity)}
                                </strong>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {/* Customer dynamic Loyalty/Wallet section */}
                    {loggedInCustomer ? (
                      <div className="bg-neutral-50 border border-neutral-200 p-3 rounded-sm space-y-2.5 text-left text-xs font-mono">
                        <div className="flex items-center justify-between border-b pb-1 dark:border-neutral-200">
                          <span className="text-[9.5px] font-extrabold text-[#C5A059] uppercase tracking-wider flex items-center gap-1">
                            ♛ Royal VIP Wallet Check
                          </span>
                          <span className="text-[8px] bg-[#C5A059]/10 px-1 py-0.5 text-[#C5A059] font-bold uppercase rounded">Active Code</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="bg-white p-2 rounded border border-neutral-200/60 leading-tight">
                            <span className="text-[8.5px] text-neutral-400 block uppercase">Your Points</span>
                            <strong className="text-neutral-800 text-xs font-serif">{loggedInCustomer.points} PTS</strong>
                          </div>
                          <div className="bg-white p-2 rounded border border-neutral-200/60 leading-tight">
                            <span className="text-[8.5px] text-neutral-400 block uppercase">Cashback Balance</span>
                            <strong className="text-emerald-700 text-xs font-serif">₨ {loggedInCustomer.commissionsEarned.toLocaleString()}</strong>
                          </div>
                        </div>

                        {loggedInCustomer.points > 0 && (
                          <div className="space-y-1">
                            <div className="flex justify-between items-center text-[9px] font-bold text-neutral-600">
                              <label htmlFor="points-claim-input">APPLY LOYALTY POINTS (1 PTS = 1 PKR):</label>
                              <button
                                type="button"
                                onClick={() => setRedeemPoints(Math.min(loggedInCustomer.points, totalPkr))}
                                className="text-[#C5A059] hover:underline uppercase text-[8.5px]"
                              >
                                Max
                              </button>
                            </div>
                            <input
                              id="points-claim-input"
                              type="number"
                              min="0"
                              max={loggedInCustomer.points}
                              value={redeemPoints || ''}
                              onChange={(e) => setRedeemPoints(Math.max(0, Math.min(loggedInCustomer.points, Number(e.target.value) || 0)))}
                              className="w-full text-xs font-mono font-bold px-2 py-1 border border-neutral-300 rounded focus:outline-none bg-white text-neutral-800"
                              placeholder="Claim point amount..."
                            />
                          </div>
                        )}

                        {loggedInCustomer.commissionsEarned > 0 && (
                          <div className="space-y-1">
                            <div className="flex justify-between items-center text-[9px] font-bold text-neutral-600">
                              <label htmlFor="wallet-claim-input">APPLY CASHBACK WALLET (PKR):</label>
                              <button
                                type="button"
                                onClick={() => setRedeemWallet(Math.min(loggedInCustomer.commissionsEarned, totalPkr - pointsDiscount))}
                                className="text-[#C5A059] hover:underline uppercase text-[8.5px]"
                              >
                                Max
                              </button>
                            </div>
                            <input
                              id="wallet-claim-input"
                              type="number"
                              min="0"
                              max={loggedInCustomer.commissionsEarned}
                              value={redeemWallet || ''}
                              onChange={(e) => setRedeemWallet(Math.max(0, Math.min(loggedInCustomer.commissionsEarned, Number(e.target.value) || 0)))}
                              className="w-full text-xs font-mono font-bold px-2 py-1 border border-neutral-300 rounded focus:outline-none bg-white text-neutral-800"
                              placeholder="Claim wallet amount..."
                            />
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="bg-stone-50 border border-stone-200 p-2.5 rounded text-left text-[11px] font-serif leading-relaxed text-neutral-600">
                        🔑 <strong className="text-stone-800">VIP Sizing & Points Tracking:</strong> Log in as a VIP customer on your next step or checkout as guest to redeem loyalty points, store bespoke sizes, and access tracked referral commissions.
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            {/* STEP 2: PAYMENT METHOD SELECTION */}
            {checkoutStep === 2 && (
              <div className="space-y-4 animate-fade-in text-left">
                <span className="text-[10px] font-mono tracking-widest font-extrabold text-[#C5A059] uppercase block border-b border-neutral-100 pb-1">
                  ⚙ Select Payment Gateway
                </span>

                <div className="grid grid-cols-2 gap-2">
                  {/* Cod */}
                  <button
                    type="button"
                    onClick={() => setPaymentGateway('cod')}
                    className={`p-3 rounded border flex flex-col items-center justify-center text-center transition-all cursor-pointer relative ${
                      paymentGateway === 'cod'
                        ? 'border-[#C5A059]/80 bg-[#C5A059]/5 text-neutral-900'
                        : 'border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-500'
                    }`}
                  >
                    <Truck size={18} className={paymentGateway === 'cod' ? 'text-[#C5A059]' : 'text-neutral-400'} />
                    <span className="text-[11px] font-bold font-sans mt-1">Cash on Delivery</span>
                    {paymentGateway === 'cod' && (
                      <span className="absolute top-1 right-1 bg-[#C5A059] text-white rounded-full p-0.5">
                        <Check size={8} />
                      </span>
                    )}
                  </button>

                  {/* Easypaisa */}
                  <button
                    type="button"
                    onClick={() => setPaymentGateway('easypaisa')}
                    className={`p-3 rounded border flex flex-col items-center justify-center text-center transition-all cursor-pointer relative ${
                      paymentGateway === 'easypaisa'
                        ? 'border-[#C5A059]/80 bg-[#C5A059]/5 text-neutral-900'
                        : 'border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-500'
                    }`}
                  >
                    <Smartphone size={18} className={paymentGateway === 'easypaisa' ? 'text-[#C5A059]' : 'text-neutral-400'} />
                    <span className="text-[11px] font-bold font-sans mt-1">Easypaisa</span>
                    {paymentGateway === 'easypaisa' && (
                      <span className="absolute top-1 right-1 bg-[#C5A059] text-white rounded-full p-0.5">
                        <Check size={8} />
                      </span>
                    )}
                  </button>

                  {/* JazzCash */}
                  <button
                    type="button"
                    onClick={() => setPaymentGateway('jazzcash')}
                    className={`p-3 rounded border flex flex-col items-center justify-center text-center transition-all cursor-pointer relative ${
                      paymentGateway === 'jazzcash'
                        ? 'border-[#C5A059]/80 bg-[#C5A059]/5 text-neutral-900'
                        : 'border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-500'
                    }`}
                  >
                    <Coins size={18} className={paymentGateway === 'jazzcash' ? 'text-[#C5A059]' : 'text-neutral-400'} />
                    <span className="text-[11px] font-bold font-sans mt-1">JazzCash</span>
                    {paymentGateway === 'jazzcash' && (
                      <span className="absolute top-1 right-1 bg-[#C5A059] text-white rounded-full p-0.5">
                        <Check size={8} />
                      </span>
                    )}
                  </button>

                  {/* Bank Transfer */}
                  <button
                    type="button"
                    onClick={() => setPaymentGateway('bank_transfer')}
                    className={`p-3 rounded border flex flex-col items-center justify-center text-center transition-all cursor-pointer relative ${
                      paymentGateway === 'bank_transfer'
                        ? 'border-[#C5A059]/80 bg-[#C5A059]/5 text-neutral-900'
                        : 'border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-500'
                    }`}
                  >
                    <Building size={18} className={paymentGateway === 'bank_transfer' ? 'text-[#C5A059]' : 'text-neutral-400'} />
                    <span className="text-[11px] font-bold font-sans mt-1">Bank Transfer</span>
                    {paymentGateway === 'bank_transfer' && (
                      <span className="absolute top-1 right-1 bg-[#C5A059] text-white rounded-full p-0.5">
                        <Check size={8} />
                      </span>
                    )}
                  </button>
                </div>

                {/* Gateway Specific Displays (Screenshots info & account titles) */}
                <div className="bg-[#fcfaf6] border border-[#C5A059]/25 p-3.5 rounded font-mono text-[11px] text-neutral-700 space-y-3 leading-relaxed">
                  
                  {/* COD info */}
                  {paymentGateway === 'cod' && (
                    <div className="space-y-1">
                      <div className="text-emerald-700 font-extrabold uppercase text-[10px] flex items-center gap-1 tracking-wide font-sans">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-ping"></span>
                        Cash on Delivery Selected
                      </div>
                      <p className="font-sans text-neutral-600 text-xs mt-1">
                        Paying upon delivery does not require any online transaction screens. Simply verify address in the next step and press place order. Your status starts as <strong className="text-neutral-900">Pending COD</strong>.
                      </p>
                    </div>
                  )}

                  {/* Easypaisa details */}
                  {paymentGateway === 'easypaisa' && (
                    <div className="space-y-2.5">
                      <div className="text-[#C5A059] font-extrabold uppercase text-[10px] flex items-center gap-1.5 tracking-wide font-sans">
                        <Smartphone size={14} className="text-[#C5A059]" />
                        Easypaisa Mobile Wallet Transfer
                      </div>
                      <div className="bg-white p-2 border rounded border-stone-200 space-y-1">
                        <p className="text-neutral-500">Account Title: <strong className="text-neutral-900 font-sans">Dawood Bhai (Dulha House Clerk)</strong></p>
                        <p className="text-neutral-500">Easypaisa Number:</p>
                        <strong className="text-xs font-bold font-mono tracking-wider text-[#C5A059] bg-orange-50 px-2 py-1 rounded block select-all border border-orange-200/20 text-center">
                          03434447403
                        </strong>
                      </div>

                      {/* Simulated QR Code rendering */}
                      <div className="border border-dashed border-[#C5A059]/30 rounded p-2 bg-gradient-to-br from-white to-stone-50 flex items-center justify-center gap-3">
                        <div className="relative w-12 h-12 bg-neutral-900 rounded p-1 flex flex-wrap content-start overflow-hidden shadow-inner cursor-pointer" title="Scan to Pay">
                          <div className="w-3 h-3 bg-white m-0.5 border-2 border-black rounded-xs"></div>
                          <div className="w-3 h-3 bg-white m-0.5 border-2 border-black rounded-xs"></div>
                          <div className="w-2 h-2 bg-stone-100 m-0.5"></div>
                          <div className="w-5 h-2 bg-stone-100 m-0.5"></div>
                          <div className="w-2 h-5 bg-stone-100 m-0.5"></div>
                          <div className="w-3 h-3 bg-white m-0.5 border-2 border-black rounded-xs"></div>
                          <div className="absolute inset-0 bg-neutral-950/20 flex items-center justify-center font-bold text-[8px] text-[#C5A059]">QR</div>
                        </div>
                        <div className="text-[9px] text-neutral-400 leading-normal font-sans">
                          <strong className="text-neutral-700 block mb-0.5 font-mono uppercase">Direct QR Transfer option</strong>
                          Align camera scanner at checkout to pay instantly or copy account number manually.
                        </div>
                      </div>
                    </div>
                  )}

                  {/* JazzCash details */}
                  {paymentGateway === 'jazzcash' && (
                    <div className="space-y-2.5">
                      <div className="text-[#C5A059] font-extrabold uppercase text-[10px] flex items-center gap-1.5 tracking-wide font-sans">
                        <Coins size={14} className="text-[#C5A059]" />
                        JazzCash Mobile Wallet Transfer
                      </div>
                      <div className="bg-white p-2 border rounded border-stone-200 space-y-1">
                        <p className="text-neutral-500">Account Title: <strong className="text-neutral-900 font-sans">Mr. Faizan Dulha House</strong></p>
                        <p className="text-neutral-500">JazzCash Number:</p>
                        <strong className="text-xs font-bold font-mono tracking-wider text-[#C5A059] bg-orange-50 px-2 py-1 rounded block select-all border border-orange-200/20 text-center">
                          03177500221
                        </strong>
                      </div>

                      {/* Simulated QR Code rendering */}
                      <div className="border border-dashed border-[#C5A059]/30 rounded p-2 bg-gradient-to-br from-white to-stone-50 flex items-center justify-center gap-3">
                        <div className="relative w-12 h-12 bg-neutral-950 rounded p-1 flex flex-wrap content-start overflow-hidden shadow-inner cursor-pointer" title="Scan to Pay">
                          <div className="w-3 h-3 bg-white m-0.5 border-2 border-black rounded-xs"></div>
                          <div className="w-3 h-3 bg-white m-0.5 border-2 border-black rounded-xs"></div>
                          <div className="w-2 h-2 bg-stone-100 m-0.5"></div>
                          <div className="w-5 h-2 bg-stone-100 m-0.5"></div>
                          <div className="w-2 h-5 bg-stone-100 m-0.5"></div>
                          <div className="w-3 h-3 bg-white m-0.5 border-2 border-black rounded-xs"></div>
                          <div className="absolute inset-0 bg-neutral-950/20 flex items-center justify-center font-bold text-[8px] text-[#C5A059]">QR</div>
                        </div>
                        <div className="text-[9px] text-neutral-400 leading-normal font-sans">
                          <strong className="text-neutral-700 block mb-0.5 font-mono uppercase">Direct QR Transfer option</strong>
                          Align mobile app scanner at checkout block to transfer funds instantly.
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Bank Transfer Details */}
                  {paymentGateway === 'bank_transfer' && (
                    <div className="space-y-2.5">
                      <div className="text-[#C5A059] font-extrabold uppercase text-[10px] flex items-center gap-1.5 tracking-wide font-sans">
                        <Building size={14} className="text-[#C5A059]" />
                        Official Corporate Bank Transfer (PK)
                      </div>
                      <div className="bg-white p-2.5 border rounded border-stone-200 text-[10px] space-y-1 leading-normal font-mono">
                        <p className="text-neutral-500">Bank Name: <strong className="text-neutral-800">Meezan Bank Ltd</strong></p>
                        <p className="text-neutral-500">Account Title: <strong className="text-neutral-800">Dulha House International</strong></p>
                        <p className="text-neutral-500 text-[9px]">Account Number:</p>
                        <strong className="font-bold text-neutral-900 bg-neutral-100/80 px-2 py-0.5 block select-all rounded mb-1 font-mono text-center">9912034940201</strong>
                        <p className="text-neutral-500 text-[9px]">International IBAN Code:</p>
                        <strong className="font-bold text-neutral-900 bg-neutral-100/80 px-2 py-0.5 block select-all rounded font-mono text-[9px] text-center">PK49MEZN009912034940201</strong>
                      </div>
                    </div>
                  )}

                  {/* SCREENSHOT FILE UPLOAD COMPONENT FOR ONLINE TRANSFERS */}
                  {paymentGateway !== 'cod' && (
                    <div className="space-y-2 pt-2 border-t border-neutral-200">
                      <span className="text-[9px] font-sans font-bold text-neutral-500 block uppercase">
                        📸 Upload Receipt Screenshot Required
                      </span>
                      
                      <div className="flex items-center gap-2">
                        <label 
                          htmlFor="screenshot-upload" 
                          className="flex flex-col items-center justify-center border border-dashed border-[#C5A059] hover:bg-[#C5A059]/5 bg-white p-2 rounded cursor-pointer transition-colors w-full h-14"
                        >
                          <UploadCloud size={16} className="text-[#C5A059]" />
                          <span className="text-[10px] font-sans text-neutral-500 mt-1">Upload Payment Screenshot</span>
                          <input 
                            id="screenshot-upload"
                            type="file" 
                            accept="image/*"
                            onChange={handleScreenshotInputChange}
                            className="hidden"
                          />
                        </label>
                      </div>

                      {screenshotFile ? (
                        <div className="flex items-center gap-1.5 p-1 px-2 border border-emerald-500/20 bg-emerald-50 text-emerald-800 rounded font-serif text-[10px]">
                          <Check size={12} />
                          <span>Screenshot uploaded successfully!</span>
                          <img 
                            src={screenshotFile} 
                            alt="Preview" 
                            className="w-4 h-5 object-cover ml-auto border rounded bg-white" 
                          />
                        </div>
                      ) : (
                        <p className="text-[9px] text-amber-600 font-sans italic bg-amber-500/10 p-1.5 px-2 rounded-sm leading-normal">
                          * Please do not forget to capture and upload a receipt screenshot so Dawood Bhai can verify payment quickly!
                        </p>
                      )}

                      {/* Transaction details manual fields */}
                      <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[10px]">
                        <div className="space-y-0.5">
                          <label htmlFor="tx-id-input" className="text-neutral-500 text-[9px] font-bold block">TRANSACTION ID:</label>
                          <input 
                            id="tx-id-input"
                            type="text"
                            value={transactionId}
                            onChange={(e) => setTransactionId(e.target.value)}
                            placeholder="e.g. TXN-9941A"
                            className="w-full text-xs font-mono font-bold px-1.5 py-1 border border-neutral-300 rounded focus:outline-none bg-white text-neutral-850"
                          />
                        </div>
                        <div className="space-y-0.5">
                          <label htmlFor="tx-date-input" className="text-neutral-500 text-[9px] font-bold block">PAYMENT DATE/TIME:</label>
                          <input 
                            id="tx-date-input"
                            type="text"
                            value={paymentDate}
                            onChange={(e) => setPaymentDate(e.target.value)}
                            placeholder="e.g. today"
                            className="w-full text-xs font-sans px-1.5 py-1 border border-neutral-300 rounded focus:outline-none bg-white text-neutral-850 placeholder:font-mono"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              </div>
            )}

            {/* STEP 3: CUSTOMER INFORMATION FORM */}
            {checkoutStep === 3 && (
              <form onSubmit={handlePlaceOrder} className="space-y-3.5 text-left animate-fade-in block">
                <span className="text-[10px] font-mono tracking-widest font-extrabold text-[#C5A059] uppercase block border-b border-neutral-100 pb-1">
                  🤵‍♂️ Billing & Fitting Destination Address
                </span>

                <div className="space-y-2 text-xs">
                  {/* Full Name */}
                  <div className="space-y-0.5">
                    <label htmlFor="checkout-name" className="text-[10px] font-bold text-neutral-500 uppercase font-mono block">Full Name:</label>
                    <input 
                      id="checkout-name"
                      type="text"
                      required
                      value={clientFullName}
                      onChange={(e) => setClientFullName(e.target.value)}
                      placeholder="e.g. Ali Khan"
                      className="w-full text-xs font-sans font-medium text-neutral-800 border border-neutral-300 rounded p-1.5 focus:outline-none focus:ring-1 focus:ring-[#C5A059] bg-white h-8"
                    />
                  </div>

                  {/* Grid for Phones and WhatsApps */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-0.5">
                      <label htmlFor="checkout-phone" className="text-[10px] font-bold text-neutral-500 uppercase font-mono block">Primary Phone Number:</label>
                      <input 
                        id="checkout-phone"
                        type="tel"
                        required
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                        placeholder="e.g. +92 300 1234567"
                        className="w-full text-xs font-sans text-neutral-800 border border-neutral-300 rounded p-1.5 focus:outline-none bg-white h-8"
                      />
                    </div>
                    <div className="space-y-0.5">
                      <label htmlFor="checkout-whatsapp" className="text-[10px] font-bold text-neutral-500 uppercase font-mono block">WhatsApp Number:</label>
                      <input 
                        id="checkout-whatsapp"
                        type="tel"
                        required
                        value={clientWhatsApp}
                        onChange={(e) => setClientWhatsApp(e.target.value)}
                        placeholder="e.g. +92 317 7500221"
                        className="w-full text-xs font-sans text-neutral-800 border border-neutral-300 rounded p-1.5 focus:outline-none bg-white h-8"
                      />
                    </div>
                  </div>

                  {/* Email & City */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-0.5">
                      <label htmlFor="checkout-email" className="text-[10px] font-bold text-neutral-500 uppercase font-mono block">Email Address:</label>
                      <input 
                        id="checkout-email"
                        type="email"
                        required
                        value={clientEmail}
                        onChange={(e) => setClientEmail(e.target.value)}
                        placeholder="groom@gmail.com"
                        className="w-full text-xs font-sans text-neutral-800 border border-neutral-300 rounded p-1.5 focus:outline-none bg-white h-8"
                      />
                    </div>
                    <div className="space-y-0.5">
                      <label htmlFor="checkout-city" className="text-[10px] font-bold text-neutral-500 uppercase font-mono block">Destination City:</label>
                      <input 
                        id="checkout-city"
                        type="text"
                        required
                        value={clientCity}
                        onChange={(e) => setClientCity(e.target.value)}
                        placeholder="e.g. Lahore / Karachi"
                        className="w-full text-xs font-sans text-neutral-800 border border-neutral-300 rounded p-1.5 focus:outline-none bg-white h-8"
                      />
                    </div>
                  </div>

                  {/* Full Address */}
                  <div className="space-y-0.5">
                    <label htmlFor="checkout-address" className="text-[10px] font-bold text-neutral-500 uppercase font-mono block">Full Address:</label>
                    <textarea 
                      id="checkout-address"
                      required
                      value={clientAddress}
                      onChange={(e) => setClientAddress(e.target.value)}
                      placeholder="e.g. House No. 12, Main Boulevard, DHA Phase 5"
                      rows={2}
                      className="w-full text-xs font-sans text-neutral-800 border border-neutral-300 rounded p-1.5 focus:outline-none bg-white font-mono"
                    />
                  </div>
                </div>

                <p className="text-[10px] leading-relaxed italic text-stone-500 font-sans">
                  * By selecting order checkout, you acknowledge Bilal or Dawood will contact you over video call to audit collar specs and sleeve length alignment.
                </p>

                {/* Invisible form submission bridge */}
                <button type="submit" id="hidden-place-order-submit-btn" className="hidden" />
              </form>
            )}

            {/* STEP 4: CELEBRATORY ORDER CONFIRMATION IN BOX */}
            {checkoutStep === 4 && (
              <div className="py-6 text-center space-y-4 animate-scale-up">
                <div className="w-14 h-14 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-600 mx-auto animate-bounce shadow">
                  <CheckCircle2 size={32} />
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-serif text-lg font-black text-neutral-800 uppercase tracking-wide">
                    Outfit Order Received!
                  </h3>
                  <p className="text-xs text-neutral-500 max-w-xs mx-auto leading-relaxed">
                    Assalam-o-Alaikum, <strong className="text-neutral-800 font-sans">{clientFullName}</strong>. Your groom wedding design patterns are drafted successfully.
                  </p>
                </div>

                {/* Generated Order Details Frame */}
                <div className="bg-[#fcfbf9] border border-stone-200/80 rounded p-3 text-xs font-mono text-left space-y-2 divide-y divide-stone-100/60 leading-normal max-w-sm mx-auto">
                  <div className="flex justify-between items-center pb-2">
                    <span className="text-neutral-400 text-[10px]">ORDER ID:</span>
                    <strong className="text-[#C5A059] text-[13px] font-black">{placedOrderNumber}</strong>
                  </div>
                  <div className="flex justify-between items-center py-2 text-[10px]">
                    <span className="text-neutral-400">Total Price:</span>
                    <strong className="text-stone-800">{currentCurrency.format(finalPrice)}</strong>
                  </div>
                  <div className="flex justify-between items-center py-2 text-[10px]">
                    <span className="text-neutral-400">Payment Gateway:</span>
                    <span className="text-[#C5A059] uppercase font-bold">{paymentGateway === 'cod' ? 'COD' : paymentGateway === 'easypaisa' ? 'Easypaisa' : paymentGateway === 'jazzcash' ? 'JazzCash' : 'Bank Transfer'}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 text-[10px]">
                    <span className="text-neutral-400">Production Status:</span>
                    <span className="bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded text-[9px] uppercase">
                      New Order
                    </span>
                  </div>
                </div>

                {/* Integration channels & interactive simulation buttons */}
                <div className="space-y-2 px-1 max-w-xs mx-auto">
                  <button
                    onClick={triggerWhatsAppMessage}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 px-4 text-xs font-mono tracking-wider uppercase font-bold flex items-center justify-center gap-2 rounded-sm shadow-md transition-all cursor-pointer border border-emerald-500"
                  >
                    <Smartphone size={16} />
                    <span>Send WhatsApp Alert</span>
                  </button>

                  <button
                    onClick={() => setIsEmailViewOpen(prev => !prev)}
                    className="w-full bg-slate-900 hover:bg-stone-800 text-[#C5A059] py-2.5 px-4 text-xs font-mono tracking-wider uppercase font-bold flex items-center justify-center gap-2 rounded-sm shadow-md transition-all cursor-pointer border border-[#C5A059]/40"
                  >
                    <Mail size={16} />
                    <span>{isEmailViewOpen ? "Hide Email Confirmation" : "View Email Invoice"}</span>
                  </button>
                </div>

                {/* Beautiful CSS Popout for simulated Email Confirmation */}
                {isEmailViewOpen && (
                  <div className="bg-stone-50 border border-stone-200 p-3 rounded text-left text-[10px] space-y-2 leading-relaxed animate-fade-in font-mono text-neutral-600 max-w-sm mx-auto">
                    <p className="border-b pb-1 font-bold text-neutral-800 flex items-center gap-1 uppercase font-sans tracking-wide">
                      <Mail size={12} className="text-[#C5A059]" /> Automated Email Confirmation
                    </p>
                    <p>To: <span className="text-neutral-800 font-semibold">{clientEmail}</span></p>
                    <p>Subject: <span className="text-neutral-800 font-semibold">Groom Order Receipt {placedOrderNumber} — Dulha House Atelier</span></p>
                    <hr />
                    <p className="font-serif">Dear {clientFullName},</p>
                    <p className="font-serif">Thank you for curating your outfit list at Dulha House. Your order has been placed into Bilal’s custom review stack. Below is your detailed receipt summary for order <strong className="text-stone-900">{placedOrderNumber}</strong>:</p>
                    <ul className="list-disc list-inside space-y-0.5 pl-1 font-sans text-[9px]">
                      {cart.map(item => (
                        <li key={item.product.id}>{item.product.title} (Qty: {item.quantity}) - {item.selectedSize}</li>
                      ))}
                    </ul>
                    <p className="font-serif">Treasurer has been flagged for payment clearance. Once verified, we will contact you on WhatsApp to book the body alignment session.</p>
                    <p className="text-center italic text-[#C5A059]" style={{ fontFamily: 'Cinzel, Georgia, serif' }}>~ Royal Groom Service Care ~</p>
                  </div>
                )}
              </div>
            )}

          </div>

          {/* Footer calculation breakdown & wizard action control row */}
          {cart.length > 0 && checkoutStep < 4 && (
            <div className="p-4 border-t border-neutral-100 bg-neutral-50 space-y-3 shadow-inner shrink-0 text-left">
              
              {/* STEP 4: Dynamic summary calculation displayed on Steps 1,2,3 */}
              <div className="bg-white p-3 rounded border border-neutral-200/80 space-y-1.5 text-xs text-stone-500 font-mono">
                <div className="flex justify-between items-center text-[10px] uppercase tracking-wider">
                  <span>Subtotal:</span>
                  <strong className="text-stone-800">{currentCurrency.format(totalPkr)}</strong>
                </div>

                <div className="flex justify-between items-center text-[10px] uppercase tracking-wider">
                  <span>Shipping & fitting insurance:</span>
                  <strong className="text-emerald-700">₨ 0 (Free)</strong>
                </div>

                {(pointsDiscount > 0 || walletDiscount > 0) && (
                  <div className="flex justify-between items-center text-[10px] text-rose-600 font-sans font-bold">
                    <span>VIP Rewards Applied:</span>
                    <span>-₨ {(pointsDiscount + walletDiscount).toLocaleString()} PKR</span>
                  </div>
                )}

                <div className="flex justify-between items-center text-[10px] uppercase tracking-wider">
                  <span>Loyalty Points:</span>
                  <span className="text-[#C5A059] font-bold">+{Math.floor(finalPrice / 100)} PTS Earned</span>
                </div>

                <div className="border-t border-dashed border-stone-200 my-1 pt-1.5 flex justify-between items-center text-stone-800">
                  <span className="font-serif text-xs font-black uppercase tracking-wider">Final Amount</span>
                  <strong className="text-neutral-900 text-sm font-extrabold">{currentCurrency.format(finalPrice)}</strong>
                </div>
              </div>

              {/* Step Direction Controls button */}
              <div className="flex gap-2">
                {checkoutStep > 1 && (
                  <button
                    type="button"
                    onClick={() => setCheckoutStep(prev => prev - 1)}
                    className="p-2.5 rounded border border-stone-300 text-stone-700 hover:bg-neutral-100 cursor-pointer flex items-center justify-center transition-colors"
                    title="Previous Step"
                  >
                    <ArrowLeft size={14} />
                  </button>
                )}

                {checkoutStep === 1 && (
                  <button
                    type="button"
                    onClick={() => setCheckoutStep(2)}
                    className="w-full bg-neutral-900 hover:bg-[#C5A059] text-white py-3 px-4 text-xs font-mono tracking-widest uppercase font-extrabold flex items-center justify-center gap-1.5 shadow-md rounded-sm transition-colors cursor-pointer border border-[#C5A059]/10"
                  >
                    <span>Proceed to Gateway</span>
                    <ArrowRight size={14} />
                  </button>
                )}

                {checkoutStep === 2 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (paymentGateway !== 'cod' && !screenshotFile) {
                        alert("Please upload your transfer screenshot to proceed so the treasurer can process verification.");
                        return;
                      }
                      setCheckoutStep(3);
                    }}
                    className="w-full bg-neutral-900 hover:bg-[#C5A059] text-white py-3 px-4 text-xs font-mono tracking-widest uppercase font-extrabold flex items-center justify-center gap-1.5 shadow-md rounded-sm transition-colors cursor-pointer border border-[#C5A059]/10"
                  >
                    <span>Proceed with Sizing Address</span>
                    <ArrowRight size={14} />
                  </button>
                )}

                {checkoutStep === 3 && (
                  <button
                    type="button"
                    onClick={() => {
                      // Trigger click on hidden actual form submit button
                      const trigger = document.getElementById('hidden-place-order-submit-btn');
                      if (trigger) trigger.click();
                    }}
                    className="w-full bg-[#C5A059] hover:bg-neutral-950 text-white py-3 px-4 text-xs font-mono tracking-widest uppercase font-extrabold flex items-center justify-center gap-1.5 shadow-lg rounded-sm transition-colors cursor-pointer border border-white/20"
                  >
                    <span>Confirm & Place Order</span>
                    <CheckCircle2 size={14} />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Empty cart close details */}
          {checkoutStep === 4 && (
            <div className="p-4 border-t border-stone-100 bg-neutral-50 shrink-0">
              <button
                type="button"
                onClick={() => {
                  clearCart();
                  setCheckoutStep(1);
                  setScreenshotFile('');
                  setTransactionId('');
                  setPaymentDate('');
                  setIsCartOpen(false);
                  navigateTo('/account'); // Navigate to profile to let them look at orders!
                }}
                className="w-full bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-mono tracking-wider py-3 px-4 rounded-sm transition-colors cursor-pointer text-center font-extrabold uppercase"
              >
                Return to Royal Account Dashboard
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
