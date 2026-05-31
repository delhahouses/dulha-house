import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { 
  User, Mail, Phone, Lock, Gift, Users, Award, ShieldCheck, 
  Copy, Check, Clipboard, Calendar, ArrowRight, LogOut, Code, AlertCircle,
  Ticket, Clock, ExternalLink, Image as ImageIcon
} from 'lucide-react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

export const AccountView: React.FC = () => {
  const { 
    loggedInCustomer, loginCustomer, registerCustomer, logoutCustomer, 
    orders, referralTransactions, currency, navigateTo
  } = useStore();

  // Auth Forms Toggle State
  const [isRegistering, setIsRegistering] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Register Fields
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regWhatsApp, setRegWhatsApp] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regReferral, setRegReferral] = useState('');

  // Save Credentials Option Checkbox
  const [saveCredentialsOption, setSaveCredentialsOption] = useState(true);
  const [hasSavedCredentials, setHasSavedCredentials] = useState(false);

  // Login Fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');

  const [copiedId, setCopiedId] = useState(false);

  // Lucky Draw Tickets Subscription States
  const [luckyTickets, setLuckyTickets] = useState<any[]>([]);
  const [loadingLuckyTickets, setLoadingLuckyTickets] = useState(false);
  const [zoomLuckyScreenshot, setZoomLuckyScreenshot] = useState<string | null>(null);

  // Sync tickets for currently logged-in customer's email from Firestore
  React.useEffect(() => {
    if (!loggedInCustomer || !loggedInCustomer.email) {
      setLuckyTickets([]);
      return;
    }

    setLoadingLuckyTickets(true);
    const q = query(
      collection(db, 'luckyDrawEntries'),
      where('email', '==', loggedInCustomer.email.trim().toLowerCase())
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: any[] = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() });
      });
      // Sort in descending order of creation time
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setLuckyTickets(list);
      setLoadingLuckyTickets(false);
    }, (error) => {
      console.warn("Could not load lucky tickets for user profile:", error);
      setLoadingLuckyTickets(false);
    });

    return () => unsubscribe();
  }, [loggedInCustomer?.email]);

  // Check URL parameters for potential referral query, e.g. /account?ref=XYZ & load saved credentials on render
  React.useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const refCode = urlParams.get('ref');
    if (refCode) {
      setRegReferral(refCode.toUpperCase());
      setIsRegistering(true);
    }

    // Load saved credentials presence check
    const savedEmail = localStorage.getItem('dh_remembered_email');
    const savedPass = localStorage.getItem('dh_remembered_password');
    if (savedEmail && savedPass) {
      setHasSavedCredentials(true);
    }
  }, []);

  const handleAutofillCredentials = () => {
    const savedEmail = localStorage.getItem('dh_remembered_email');
    const savedPass = localStorage.getItem('dh_remembered_password');
    if (savedEmail && savedPass) {
      setLoginEmail(savedEmail);
      setLoginPass(savedPass);
      setSuccessMsg('⚡ Key generated! Saved credentials loaded automatically.');
      setTimeout(() => setSuccessMsg(''), 3500);
    } else {
      setErrorMsg('No cached credentials found. Fill registration first and check "Save Email & Password"!');
      setTimeout(() => setErrorMsg(''), 3500);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    
    // Prepare ambient audio track synchronously under user click gesture to bypass autoplay restrictions safely
    window.dispatchEvent(new CustomEvent('dh-prepare-welcome-celebration'));
    
    try {
      const res = await loginCustomer(loginEmail, loginPass);
      if (res.success) {
        setSuccessMsg(res.message);
        if (saveCredentialsOption) {
          localStorage.setItem('dh_remembered_email', loginEmail);
          localStorage.setItem('dh_remembered_password', loginPass);
          setHasSavedCredentials(true);
        }
        // Trigger the luxury/confetti anniversary audio celebration
        window.dispatchEvent(new CustomEvent('dh-trigger-welcome-celebration'));
        setLoginEmail('');
        setLoginPass('');
      } else {
        window.dispatchEvent(new CustomEvent('dh-cancel-welcome-celebration'));
        setErrorMsg(res.message);
      }
    } catch (err: any) {
      window.dispatchEvent(new CustomEvent('dh-cancel-welcome-celebration'));
      setErrorMsg(err.message || 'Error executing login.');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!regName || !regEmail || !regWhatsApp || !regPassword) {
      setErrorMsg('Please complete all required fields.');
      return;
    }

    // Prepare ambient audio track synchronously under user click gesture to bypass autoplay restrictions safely
    window.dispatchEvent(new CustomEvent('dh-prepare-welcome-celebration'));

    try {
      const res = await registerCustomer(
        regName,
        regEmail,
        regWhatsApp,
        regPassword,
        regReferral ? regReferral.trim() : undefined
      );

      if (res.success) {
        setSuccessMsg(res.message);
        if (saveCredentialsOption) {
          localStorage.setItem('dh_remembered_email', regEmail);
          localStorage.setItem('dh_remembered_password', regPassword);
          setHasSavedCredentials(true);
        }
        // Trigger the luxury/confetti anniversary audio celebration
        window.dispatchEvent(new CustomEvent('dh-trigger-welcome-celebration'));
        // reset form
         setRegName('');
        setRegEmail('');
        setRegWhatsApp('');
        setRegPassword('');
        setRegReferral('');
      } else {
        window.dispatchEvent(new CustomEvent('dh-cancel-welcome-celebration'));
        setErrorMsg(res.message);
      }
    } catch (err: any) {
      window.dispatchEvent(new CustomEvent('dh-cancel-welcome-celebration'));
      setErrorMsg(err.message || 'Error executing registration.');
    }
  };

  const handleCopyReferral = (code: string) => {
    // Generate a web link, e.g., https://website.com/account?ref=CODE
    const inviteLink = `${window.location.origin}/account?ref=${code}`;
    navigator.clipboard.writeText(inviteLink);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2200);
  };

  // Filter orders made by this logged in client
  const clientOrders = loggedInCustomer 
    ? orders.filter(o => o.customerId === loggedInCustomer.id)
    : [];

  // Filter referral transactions where this customer is the referrer
  const clientReferrals = loggedInCustomer
    ? referralTransactions.filter(r => r.referrerId === loggedInCustomer.id)
    : [];

  return (
    <div className="bg-neutral-50 min-h-screen py-10 px-4 sm:px-6 lg:px-8 font-sans animate-fade-in" id="royal-account-portal">
      <div className="max-w-6xl mx-auto space-y-10">
        
        {/* HEADER */}
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 bg-[#C5A059]/15 text-[#C5A059] px-3.5 py-1 rounded-full text-[10px] font-mono tracking-widest uppercase font-bold">
            <ShieldCheck size={12} /> Lahore Royal Atelier Database
          </div>
          <h1 className="font-serif text-3xl font-extrabold text-[#222222] tracking-tight uppercase">
            {loggedInCustomer ? 'My Royal Atelier Account' : 'Royal Atelier Portal'}
          </h1>
          <p className="text-xs text-neutral-500 font-serif tracking-wide leading-relaxed">
            {loggedInCustomer 
              ? 'Complete command center for custom-crafted sherwanis, bespoke measurements, royal point redemptions, and referral commissions.'
              : 'Sign in to schedule live tailor matching consultations, earn premium loyalty points, and invite friends to receive 5% cash commissions.'
            }
          </p>
          <div className="w-16 h-0.5 bg-[#C5A059] mx-auto mt-2" />
        </div>

        {/* NOT LOGGED IN FLOW */}
        {!loggedInCustomer ? (
          <div className="max-w-md mx-auto bg-white border border-neutral-200 shadow-xl rounded-2xl overflow-hidden p-6 md:p-8 space-y-6">
            
            {/* Tab selection */}
            <div className="flex border-b border-neutral-150">
              <button
                onClick={() => {
                  setIsRegistering(false);
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className={`flex-1 pb-3 text-xs font-mono uppercase tracking-wider font-bold border-b-2 text-center transition-colors cursor-pointer ${
                  !isRegistering ? 'border-[#C5A059] text-neutral-900' : 'border-transparent text-neutral-450 hover:text-neutral-700'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => {
                  setIsRegistering(true);
                  setErrorMsg('');
                  setSuccessMsg('');
                }}
                className={`flex-1 pb-3 text-xs font-mono uppercase tracking-wider font-bold border-b-2 text-center transition-colors cursor-pointer ${
                  isRegistering ? 'border-[#C5A059] text-neutral-900' : 'border-transparent text-neutral-450 hover:text-neutral-700'
                }`}
              >
                Register Account
              </button>
            </div>

            {/* Error and Success Banners */}
            {errorMsg && (
              <div className="bg-red-50 border border-red-200 text-red-900 text-xs p-3 rounded font-mono font-bold flex items-center gap-1.5 text-left">
                <AlertCircle size={14} className="text-red-700 shrink-0" /> {errorMsg}
              </div>
            )}
            {successMsg && (
              <div className="bg-green-50 border border-green-200 text-green-900 text-xs p-3 rounded font-mono font-bold flex items-center gap-1.5 text-left">
                <Check size={14} className="text-green-700 shrink-0 animate-bounce" /> {successMsg}
              </div>
            )}

            {/* LOGIN FORM */}
            {!isRegistering ? (
              <form onSubmit={handleLogin} className="space-y-4 text-left">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 font-bold block" htmlFor="login-username">
                    Email Address / Full Name
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
                      <Mail size={14} />
                    </span>
                    <input
                      type="text"
                      required
                      name="email"
                      id="login-username"
                      autoComplete="username"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="mirza@email.com or Mirza Faisal Baig"
                      className="w-full bg-neutral-50 border border-neutral-200 pl-10 pr-4 py-2.5 rounded-lg text-xs font-medium focus:outline-none focus:border-[#C5A059] text-neutral-800"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 font-bold block" htmlFor="login-password">
                    Security Password
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
                      <Lock size={14} />
                    </span>
                    <input
                      type="password"
                      required
                      name="password"
                      id="login-password"
                      autoComplete="current-password"
                      value={loginPass}
                      onChange={(e) => setLoginPass(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-neutral-50 border border-neutral-200 pl-10 pr-4 py-2.5 rounded-lg text-xs font-medium focus:outline-none focus:border-[#C5A059] text-neutral-800"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 pt-1">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="save-login-credentials"
                      checked={saveCredentialsOption}
                      onChange={(e) => setSaveCredentialsOption(e.target.checked)}
                      className="w-3.5 h-3.5 rounded border-neutral-300 text-[#C5A059] focus:ring-[#C5A059] accent-[#C5A059] cursor-pointer"
                    />
                    <label htmlFor="save-login-credentials" className="text-[11px] text-neutral-650 font-serif cursor-pointer select-none">
                      Remember me on this device
                    </label>
                  </div>

                  {hasSavedCredentials && (
                    <button
                      type="button"
                      onClick={handleAutofillCredentials}
                      id="load-saved-credentials-action"
                      className="w-full bg-[#C5A059]/15 hover:bg-[#C5A059]/35 border border-[#C5A059]/40 text-neutral-800 hover:text-neutral-900 py-2 px-3 rounded-lg text-[10px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      🔑 Generate Saved Email & Password from Device Key
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full bg-neutral-900 hover:bg-neutral-950 text-[#C5A059] py-3 rounded-lg text-xs font-mono font-bold uppercase tracking-widest cursor-pointer transition-all shadow-sm border border-[#C5A059]/30 mt-1"
                >
                  Enter Account Portal
                </button>
              </form>
            ) : (
              /* REGISTRATION FORM */
              <form onSubmit={handleRegister} className="space-y-4 text-left">
                
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 font-bold block" htmlFor="reg-name">
                    Full Name
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
                      <User size={14} />
                    </span>
                    <input
                      type="text"
                      required
                      name="name"
                      id="reg-name"
                      autoComplete="name"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="Mirza Faisal Baig"
                      className="w-full bg-neutral-50 border border-neutral-200 pl-10 pr-4 py-2.5 rounded-lg text-xs font-medium focus:outline-none focus:border-[#C5A059] text-neutral-800"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 font-bold block" htmlFor="reg-email">
                    Email Address
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
                      <Mail size={14} />
                    </span>
                    <input
                      type="email"
                      required
                      name="email"
                      id="reg-email"
                      autoComplete="username"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="mirza@email.com"
                      className="w-full bg-neutral-50 border border-neutral-200 pl-10 pr-4 py-2.5 rounded-lg text-xs font-medium focus:outline-none focus:border-[#C5A059] text-neutral-800"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 font-bold block" htmlFor="reg-tel">
                    WhatsApp Contact (for tailoring coordination)
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
                      <Phone size={14} />
                    </span>
                    <input
                      type="tel"
                      required
                      name="tel"
                      id="reg-tel"
                      autoComplete="tel"
                      value={regWhatsApp}
                      onChange={(e) => setRegWhatsApp(e.target.value)}
                      placeholder="+92 300 1234567"
                      className="w-full bg-neutral-50 border border-neutral-200 pl-10 pr-4 py-2.5 rounded-lg text-xs font-medium focus:outline-none focus:border-[#C5A059] text-neutral-800"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-neutral-400 font-bold block" htmlFor="reg-password">
                    Password
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-neutral-400">
                      <Lock size={14} />
                    </span>
                    <input
                      type="password"
                      required
                      name="password"
                      id="reg-password"
                      autoComplete="new-password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-neutral-50 border border-neutral-200 pl-10 pr-4 py-2.5 rounded-lg text-xs font-medium focus:outline-none focus:border-[#C5A059] text-neutral-800"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1 pb-1">
                  <input
                    type="checkbox"
                    id="save-reg-credentials"
                    checked={saveCredentialsOption}
                    onChange={(e) => setSaveCredentialsOption(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-neutral-300 text-[#C5A059] focus:ring-[#C5A059] accent-[#C5A059] cursor-pointer"
                  />
                  <label htmlFor="save-reg-credentials" className="text-[11px] text-neutral-600 font-serif cursor-pointer select-none">
                    Save my email & password on this device for fast 1-click login
                  </label>
                </div>

                <div className="space-y-1 bg-amber-50/50 p-3 rounded-lg border border-[#C5A059]/20">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-[#C5A059] font-bold block mb-1">
                    Friend's Referral Code (Optional)
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#C5A059]/75">
                      <Code size={14} />
                    </span>
                    <input
                      type="text"
                      value={regReferral}
                      onChange={(e) => setRegReferral(e.target.value)}
                      placeholder="E.g., FAISA856"
                      className="w-full bg-white border border-neutral-250 pl-10 pr-4 py-2 text-xs font-mono font-bold uppercase focus:outline-none focus:border-[#C5A059] text-neutral-800"
                    />
                  </div>
                  <span className="text-[8.5px] text-neutral-400 block mt-1 font-serif leading-tight">
                    * If referred by a friend, your friend will receive custom commissions on your future purchases!
                  </span>
                </div>

                <button
                  type="submit"
                  className="w-full bg-neutral-900 hover:bg-neutral-950 text-[#C5A059] py-3 rounded-lg text-xs font-mono font-bold uppercase tracking-widest cursor-pointer transition-all shadow-sm border border-[#C5A059]/30 mt-2"
                >
                  Create & Account Login
                </button>
              </form>
            )}

            {/* Note */}
            <p className="text-[10px] text-neutral-400 text-center font-serif italic">
              "Every bespoke suit or Prince Coat is logged with strict measurement confidentiality."
            </p>

          </div>
        ) : (
          /* LOGGED IN ACCOUNT HOME VIEW */
          <div className="space-y-8 text-left">
            
            {/* ADMIN QUICK CONTROL BAR */}
            {loggedInCustomer.id === 'LmrFWVXtFpOOEvNDOIsfpOq6DMF3' && (
              <div className="bg-amber-50 border-2 border-[#C5A059] rounded-2xl p-6 shadow-md text-neutral-800 space-y-4 mb-2">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="bg-[#C5A059] text-neutral-950 font-mono text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                        🛡️ Creator & Owner Access
                      </span>
                      <span className="text-neutral-500 text-xs font-mono font-bold">UID: {loggedInCustomer.id}</span>
                    </div>
                    <h2 className="font-serif text-lg font-extrabold text-[#222222]">Welcome back, Atelier Master Admin!</h2>
                    <p className="text-xs text-neutral-600 font-serif leading-relaxed max-w-2xl">
                      You are authenticated as the chief administrator. Use the dedicated control center to configure hero slider carousels, update catalogue gowns, verify measured wedding orders, manage cash referrals, and maintain complete system configurations.
                    </p>
                  </div>
                  <button
                    onClick={() => navigateTo('/admin')}
                    className="bg-neutral-900 hover:bg-neutral-950 text-[#C5A059] font-mono text-xs font-bold uppercase tracking-widest py-3 px-6 rounded-lg transition-all duration-300 border border-[#C5A059]/40 hover:scale-[1.03] shadow-lg shrink-0 flex items-center justify-center gap-2 cursor-pointer w-full md:w-auto"
                  >
                    <span>🛡️ ENTER SERVICES & STORE ADMIN PANEL</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            )}

            {/* USER REWARDS BENTO DASHBOARD */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-neutral-805">
              
              {/* Card 1: Loyalty Points Tracker */}
              <div className="bg-gradient-to-br from-[#222222] to-neutral-900 rounded-2xl p-6 text-white border border-[#C5A059]/30 relative overflow-hidden flex flex-col justify-between shadow-lg">
                <div className="absolute right-[-20px] top-[-20px] opacity-10 text-[#C5A059]">
                  <Award size={150} />
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono tracking-widest text-[#C5A059] uppercase font-bold">
                      Royal Groom points
                    </span>
                    <Gift size={20} className="text-[#C5A059]" />
                  </div>
                  <div className="space-y-0.5">
                    <h3 className="text-4xl font-mono font-extrabold text-[#f4efe6]">
                      {loggedInCustomer.points.toLocaleString()}
                    </h3>
                    <p className="text-[10px] font-serif text-neutral-400">
                      Active Redeemable Boutique Points
                    </p>
                  </div>
                </div>
                <div className="pt-4 border-t border-neutral-800/80 mt-4 text-[11px] text-neutral-300 font-serif leading-relaxed italic">
                  * 1 Loyalty Point is automatic per 100 PKR spent. Redeemable during upcoming tailoring or video matching consultations.
                </div>
              </div>

              {/* Card 2: Exclusive Referral Code Provision */}
              <div className="bg-white border border-neutral-200 rounded-2xl p-6 flex flex-col justify-between shadow-sm relative">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono tracking-widest text-[#C5A059] uppercase font-bold">
                      Your Ambassador Code
                    </span>
                    <Users size={20} className="text-neutral-400" />
                  </div>
                  
                  <div className="bg-neutral-50 border border-neutral-150 p-3.5 rounded-xl flex items-center justify-between gap-3">
                    <span className="font-mono text-lg font-extrabold text-neutral-800 tracking-wider">
                      {loggedInCustomer.referralCode}
                    </span>
                    <button
                      onClick={() => handleCopyReferral(loggedInCustomer.referralCode)}
                      className="bg-neutral-900 hover:bg-[#C5A059] hover:text-white text-[#C5A059] p-2 rounded-lg transition-colors cursor-pointer"
                      title="Copy referral invitation link"
                    >
                      {copiedId ? <Check size={14} className="text-white" /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2 mt-4">
                  <span className="text-[9px] font-semibold text-neutral-400 uppercase tracking-wider block">
                    {copiedId ? '✓ Referral Link Copied to Clipboard!' : 'Share Referral Link with Friends'}
                  </span>
                  <p className="text-[11px] font-serif text-neutral-500 leading-snug">
                    Copy and send your custom invite link. When friends registers with this code and makes a checkout purchase, you instantly earn <strong className="text-neutral-800">5% cash commission</strong> directly in your balances!
                  </p>
                </div>
              </div>

              {/* Card 3: Commissions Ledger */}
              <div className="bg-white border border-neutral-200 rounded-2xl p-6 flex flex-col justify-between shadow-sm">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono tracking-widest text-[#C5A059] uppercase font-bold">
                      Payout Balance Earned
                    </span>
                    <Award size={20} className="text-yellow-600" />
                  </div>
                  <div className="space-y-0.5">
                    <h3 className="text-3xl font-mono font-extrabold text-neutral-800">
                      {loggedInCustomer.commissionsEarned.toLocaleString()} PKR
                    </h3>
                    <p className="text-[10px] font-serif text-neutral-400">
                      Approved Cash commission available
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-neutral-100 mt-4 flex items-center justify-between">
                  <span className="text-[10px] uppercase font-mono tracking-wider font-semibold text-neutral-450">
                    Friends Referred
                  </span>
                  <span className="bg-neutral-100 text-neutral-800 font-mono font-bold py-0.5 px-2.5 rounded text-xs">
                    {clientReferrals.length} {clientReferrals.length === 1 ? 'Person' : 'People'}
                  </span>
                </div>
              </div>

            </div>

            {/* MAIN PORTAL AREA */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* LEFT SIDE: ORDER TRACKING & APPLIED LUCKY DRAW ENTRIES */}
              <div className="lg:col-span-8 space-y-8">
                
                {/* TIMELINE QUEUE */}
                <div className="bg-white border border-neutral-200 rounded-2xl p-6 space-y-6 shadow-sm">
                  <div className="border-b border-neutral-100 pb-3 flex justify-between items-center">
                    <div>
                      <h3 className="font-serif font-bold text-base text-neutral-800 uppercase tracking-wider">
                        Bespoke Tailoring & Order Construction Queue
                      </h3>
                      <p className="text-[11px] text-neutral-400">
                        Track the direct real-time status of your garments cut and tailored in Naqi Arcade.
                      </p>
                    </div>
                    <span className="bg-amber-50 text-[#C5A059] text-[10px] font-mono tracking-wider px-2 py-0.5 font-bold uppercase rounded border border-[#C5A059]/20">
                      Live
                    </span>
                  </div>

                  {clientOrders.length === 0 ? (
                    <div className="py-12 text-center text-neutral-400 space-y-3 font-serif italic">
                      <AlertCircle className="mx-auto text-neutral-300 w-8 h-8" />
                      <p className="text-xs">No active construction orders found on your profile.</p>
                      <button
                        onClick={() => navigateTo('/new-in')}
                        className="bg-neutral-900 leading-none text-white px-4 py-2 text-[10px] font-mono font-bold uppercase rounded inline-flex items-center gap-1.5 cursor-pointer mt-2"
                      >
                        Browse Atelier Catalog <ArrowRight size={11} />
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {clientOrders.map((ord) => (
                        <div key={ord.id} className="border border-neutral-150 rounded-xl p-4 space-y-3 text-xs">
                          
                          {/* Order info header */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-100 pb-2.5">
                            <div className="space-y-0.5">
                              <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest block">
                                Order Reference ID
                              </span>
                              <span className="font-mono font-bold text-neutral-700 uppercase">
                                {ord.id.replace('order_', 'DH-')}
                              </span>
                            </div>

                            <div className="flex gap-2 items-center">
                              <span className="p-1 bg-neutral-100 uppercase font-mono text-[9px] text-neutral-500 rounded">
                                {new Date(ord.createdAt).toLocaleDateString()}
                              </span>
                              
                              {/* Color status label */}
                              <span className={`px-2.5 py-0.5 rounded font-mono font-bold uppercase text-[9px] ${
                                ord.status === 'Completed' ? 'bg-green-100 text-green-800' :
                                ord.status === 'Canceled' ? 'bg-red-100 text-red-800' :
                                ord.status === 'Shipped' ? 'bg-blue-100 text-blue-800' :
                                'bg-amber-100 text-amber-800 animate-pulse'
                              }`}>
                                ● {ord.status}
                              </span>
                            </div>
                          </div>

                          {/* Order items parsed */}
                          {ord.cartItems && (
                            <div className="divide-y divide-neutral-100">
                              {ord.cartItems.map((item, i) => (
                                <div key={i} className="py-2 flex items-center justify-between gap-4">
                                  <div className="space-y-0.5">
                                    <h4 className="font-serif font-bold text-neutral-800 uppercase text-[11px] tracking-wide">
                                      {item.productTitle} × {item.quantity}
                                    </h4>
                                    <p className="text-[10px] text-neutral-400 font-sans">
                                      Selection Size: <strong className="text-neutral-600">{item.selectedSize}</strong> • Style: <strong className="text-neutral-600">{item.category}</strong>
                                    </p>
                                  </div>
                                  <span className="font-mono text-[11px] font-bold text-neutral-700">
                                    {item.price.toLocaleString()} PKR
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Order Summary & Tailor details */}
                          <div className="pt-2 border-t border-neutral-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                            <div className="space-y-0.5">
                              <span className="text-[9px] text-neutral-400 font-mono uppercase block">Total Cost Paid</span>
                              <span className="text-xs font-mono font-bold text-[#C5A059]">
                                {ord.totalPrice?.toLocaleString()} {ord.currency || 'PKR'}
                              </span>
                            </div>

                            {ord.notes ? (
                              <div className="bg-[#C5A059]/5 border border-[#C5A059]/10 rounded-sm p-2 text-[10px] text-neutral-600 font-serif leading-snug max-w-md italic text-left">
                                <strong>Atelier Instruction:</strong> {ord.notes}
                              </div>
                            ) : (
                              <span className="text-[9.5px] italic text-neutral-400 font-serif">
                                "Tailor assignment: Pattern drafted on standard heritage block."
                              </span>
                            )}
                          </div>

                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* MUGHAL ROYAL LUCKY DRAW ENTRIES CARD */}
                <div className="bg-white border border-neutral-200 rounded-2xl p-6 space-y-6 shadow-sm text-left">
                  <div className="border-b border-neutral-100 pb-3 flex justify-between items-center">
                    <div>
                      <h3 className="font-serif font-bold text-base text-[#C5A059] uppercase tracking-wider flex items-center gap-1.5 align-middle">
                        <Ticket size={18} className="text-[#C5A059] inline" />
                        Your Lucky Draw Tickets
                      </h3>
                      <p className="text-[11px] text-neutral-400">
                        Real-time verification parameters of your submitted lottery entries.
                      </p>
                    </div>
                    <button
                      onClick={() => navigateTo('luckydraw')}
                      className="text-[10px] font-mono text-[#C5A059] hover:underline flex items-center gap-1 uppercase font-bold"
                    >
                      Lucky Draw Page <ExternalLink size={10} />
                    </button>
                  </div>

                  {loadingLuckyTickets ? (
                    <div className="py-8 text-center bg-[#fefdfa] border border-dashed border-neutral-200 rounded-lg p-6">
                      <div className="animate-spin inline-block w-6 h-6 border-2 border-[#C5A059] border-t-transparent rounded-full mb-2" />
                      <p className="text-[10px] text-neutral-400 font-mono">Syncing verified entries collection...</p>
                    </div>
                  ) : luckyTickets.length === 0 ? (
                    <div className="py-12 text-center bg-neutral-50/50 border border-dashed border-neutral-200 rounded-xl px-4 space-y-4">
                      <Ticket className="mx-auto text-neutral-300" size={32} />
                      <p className="text-xs font-serif font-bold text-neutral-700">No lucky tickets bound to this account</p>
                      <p className="text-[10.5px] text-neutral-450 max-w-sm mx-auto leading-relaxed">
                        Participate in the lucky draw for exactly **Rs. 100** via Easypaisa or JazzCash on the Lucky Draw page to enter Naqi Arcade's luxury fashion giveaways!
                      </p>
                      <button 
                        onClick={() => navigateTo('luckydraw')} 
                        className="bg-[#C5A059] text-white hover:bg-[#AA8039] font-serif uppercase tracking-wider px-4 py-2 text-[9.5px] rounded font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                      >
                        Enter Lucky Draw <ArrowRight size={12} />
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[450px] overflow-y-auto pr-1">
                      {luckyTickets.map((ticket) => {
                        const entryDate = new Date(ticket.createdAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric'
                        });

                        return (
                          <div 
                            key={ticket.id}
                            className={`border rounded-xl p-4 text-left space-y-3 relative bg-white transition-all shadow-xs ${
                              ticket.drawStatus === 'Winner'
                                ? 'bg-amber-500/5 border-amber-300 ring-1 ring-amber-300'
                                : 'border-neutral-200 hover:border-neutral-300'
                            }`}
                          >
                            {/* Ticket Header */}
                            <div className="flex justify-between items-center bg-neutral-900 text-[#C5A059] px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold">
                              <span className="truncate">🎟️ Ticket ID: {ticket.ticketId}</span>
                              <span className="text-[8.5px] opacity-80 shrink-0">{entryDate}</span>
                            </div>

                            {/* Details */}
                            <div className="space-y-1 text-xs text-neutral-700">
                              <p className="font-serif">
                                <strong className="text-neutral-400 uppercase font-mono text-[8px] block">Contestant Name</strong>
                                <span className="text-neutral-900 font-bold">{ticket.fullName}</span>
                              </p>
                              <p className="font-mono text-[10px] text-neutral-500">Gateway: <strong className="text-neutral-850 font-sans">{ticket.paymentMethod}</strong></p>
                              
                              <div className="flex justify-between items-center pt-2 mt-2 border-t border-dashed border-neutral-100">
                                <span className="text-[9px] font-mono text-neutral-400 uppercase">Audit Status</span>
                                {ticket.paymentStatus === 'Approved' ? (
                                  <span className="text-[9px] font-mono font-bold uppercase text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 inline-flex items-center gap-1">
                                    ✓ Approved
                                  </span>
                                ) : ticket.paymentStatus === 'Rejected' ? (
                                  <span className="text-[9px] font-mono font-bold uppercase text-red-800 bg-red-50 px-2 py-0.5 rounded-full border border-red-200 inline-flex items-center gap-1">
                                    Rejected
                                  </span>
                                ) : (
                                  <span className="text-[9px] font-mono font-bold uppercase text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-250 inline-flex items-center gap-1">
                                    🕒 Pending
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Screenshot thumbnail proof */}
                            {ticket.screenshot && (
                              <div className="flex gap-2.5 items-center bg-neutral-50 p-2 rounded-lg border border-neutral-200/60 mt-2">
                                <div 
                                  onClick={() => setZoomLuckyScreenshot(ticket.screenshot)}
                                  className="w-10 h-10 rounded overflow-hidden border border-neutral-300 shrink-0 cursor-pointer relative group"
                                  title="Click to view full screenshot proof receipt"
                                >
                                  <img src={ticket.screenshot} alt="Receipt proof" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                                  <div className="absolute inset-0 bg-black/45 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <span className="text-white text-[7px] font-mono">ZOOM</span>
                                  </div>
                                </div>
                                <span className="text-[9px] text-neutral-500 font-serif leading-tight">
                                  Click thumbnail to view screenshot proof
                                </span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

              </div>

              {/* RIGHT SIDE: REFERRER PAYOUT LOGS & DETAILS */}
              <div className="lg:col-span-4 space-y-6">
                
                {/* Profile detail card */}
                <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-4">
                  <div className="flex items-center gap-3 border-b border-neutral-100 pb-3">
                    <div className="w-10 h-10 rounded-full bg-[#C5A059]/15 text-[#C5A059] flex items-center justify-center font-bold text-sm">
                      {loggedInCustomer.fullName.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-serif font-bold text-[#222222] uppercase tracking-normal">
                        {loggedInCustomer.fullName}
                      </h4>
                      <p className="text-[10px] text-neutral-400 font-mono tracking-tight lowercase">
                        {loggedInCustomer.email}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 text-[11px] font-mono text-neutral-500">
                    <div className="flex justify-between">
                      <span>WhatsApp Line:</span>
                      <strong className="text-neutral-700">{loggedInCustomer.whatsappNumber}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Registered:</span>
                      <strong className="text-neutral-700">{new Date(loggedInCustomer.createdAt).toLocaleDateString()}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Invited By Code:</span>
                      <strong className="text-neutral-700">{loggedInCustomer.referredByCode || 'Direct Sign-up'}</strong>
                    </div>
                  </div>

                  <button
                    onClick={logoutCustomer}
                    className="w-full bg-neutral-100 hover:bg-red-50 hover:text-red-700 text-neutral-600 font-mono text-[10px] font-bold uppercase py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogOut size={12} /> Log Out of Profile
                  </button>
                </div>

                {/* Ledger of commission details */}
                <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-4">
                  <h4 className="font-serif font-bold text-neutral-800 text-xs uppercase tracking-wide border-b border-neutral-100 pb-2">
                    Referral Commission Ledger
                  </h4>

                  {clientReferrals.length === 0 ? (
                    <p className="text-[10px] font-serif text-neutral-400 italic py-4">
                      No referral pay-offs recorded yet. Share your ambassador link to initiate passive commissions.
                    </p>
                  ) : (
                    <div className="space-y-3 divide-y divide-neutral-100">
                      {clientReferrals.map((txn, key) => (
                        <div key={txn.id} className="pt-2 flex justify-between items-start gap-4 text-[11px] font-mono text-left">
                          <div className="space-y-0.5 pr-2">
                            <span className="text-[9px] font-bold text-neutral-600 block leading-tight lowercase">
                              Friend: {txn.referredEmail.slice(0, 3)}***@***
                            </span>
                            <span className="text-[8px] text-neutral-400 block">
                              Order {txn.orderId.replace('order_', 'DH-')}
                            </span>
                            <span className="text-[8px] text-neutral-400 block">
                              Spent {txn.purchaseAmountPkr.toLocaleString()} PKR ({txn.commissionPercentage}% Rate)
                            </span>
                          </div>
                          
                          <div className="text-right shrink-0">
                            <span className="text-green-600 font-bold font-mono">
                              +{txn.commissionPkr.toLocaleString()} PKR
                            </span>
                            <span className="text-[8px] text-neutral-400 block uppercase font-mono font-bold text-green-700/85">
                              Approved
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
              
            </div>

          </div>
        )}

        {/* Zoom Lucky Screenshot Receipt Modal */}
        {zoomLuckyScreenshot && (
          <div 
            className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4 cursor-pointer"
            onClick={() => setZoomLuckyScreenshot(null)}
          >
            <div 
              className="max-w-md w-full bg-[#111] border-2 border-[#C5A059] rounded-2xl p-2.5 text-right relative shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <img 
                src={zoomLuckyScreenshot} 
                alt="Payment Receipt Details" 
                className="w-full h-auto max-h-[80vh] object-contain rounded-xl shadow-inner"
                referrerPolicy="no-referrer"
              />
              <button 
                onClick={() => setZoomLuckyScreenshot(null)}
                className="absolute -top-3 -right-3 bg-[#C5A059] text-neutral-950 font-extrabold w-7 h-7 rounded-full flex items-center justify-center cursor-pointer hover:bg-[#AA8039] text-xs shadow-md border-2 border-white"
              >
                ✕
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
