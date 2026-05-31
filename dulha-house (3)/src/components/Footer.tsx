import React from 'react';
import { useStore } from '../context/StoreContext';
import { Mail, Phone, MapPin, Clock, ArrowUpRight, Instagram, Facebook, Youtube, MessageCircle, Share2 } from 'lucide-react';

export const Footer: React.FC = () => {
  const { navigateTo, layout } = useStore();
  const social = layout?.socialLinks || {};

  const handlePolicyNavigate = (path: string) => {
    navigateTo(path);
  };

  return (
    <footer className="bg-[#222222] text-[#e5ded2] border-t border-[#C5A059]/20 font-sans" id="dh-footer">
      
      {/* Upper Grid section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 text-left">
          
          {/* Col 1: Brand Pitch */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img 
                src="https://res.cloudinary.com/djethfgry/image/upload/v1779305260/DH_Cosmetics_Complete_Commercial_Storyboard_6_hgxglb.jpg"
                alt="DULHA HOUSE Logo"
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-full object-cover border border-[#C5A059]/40 shrink-0"
              />
              <h2 className="font-serif text-lg font-bold text-white tracking-widest uppercase">
                DULHA HOUSE
              </h2>
            </div>
            <p className="text-xs text-neutral-400 leading-relaxed font-serif tracking-wider">
              Established in Lahore, Dulha House has served royalty and groom collectives worldwide. Crafted by third-generation master tailors in Sultani Arcade using premium self embroidered silks, luxurious Banarasi jamawars, and pure Pashmina wool.
            </p>
            <div className="pt-2">
              <span className="text-[10px] font-mono tracking-widest text-[#C5A059] uppercase font-bold block mb-1">
                Global Fitting Guarantee
              </span>
              <p className="text-[10px] text-neutral-500 leading-normal mb-3">
                Virtual measurements & doorstep DHL express shipping to US, UK, Canada, & Gulf regions.
              </p>

              {/* Configure Social Links in Footer column */}
              {(social.instagram || social.facebook || social.whatsapp || social.pinterest || social.youtube) && (
                <div className="pt-2.5 flex items-center gap-2.5">
                  {social.instagram && (
                    <a
                      href={social.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-7.5 h-7.5 rounded-full bg-[#2c2c2c] border border-[#C5A059]/20 hover:border-[#C5A059]/65 hover:bg-[#C5A059] hover:text-neutral-950 transition-all duration-300 flex items-center justify-center text-neutral-300 cursor-pointer"
                      title="Follow Dulha House on Instagram"
                    >
                      <Instagram size={13} />
                    </a>
                  )}
                  {social.facebook && (
                    <a
                      href={social.facebook}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-7.5 h-7.5 rounded-full bg-[#2c2c2c] border border-[#C5A059]/20 hover:border-[#C5A059]/65 hover:bg-[#C5A059] hover:text-neutral-950 transition-all duration-300 flex items-center justify-center text-neutral-300 cursor-pointer"
                      title="Follow Dulha House on Facebook"
                    >
                      <Facebook size={13} />
                    </a>
                  )}
                  {social.whatsapp && (
                    <a
                      href={social.whatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-7.5 h-7.5 rounded-full bg-[#2c2c2c] border border-[#C5A059]/20 hover:border-[#C5A059]/65 hover:bg-[#C5A059] hover:text-neutral-950 transition-all duration-300 flex items-center justify-center text-neutral-300 cursor-pointer"
                      title="Chat with us on WhatsApp"
                    >
                      <MessageCircle size={13} />
                    </a>
                  )}
                  {social.youtube && (
                    <a
                      href={social.youtube}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-7.5 h-7.5 rounded-full bg-[#2c2c2c] border border-[#C5A059]/20 hover:border-[#C5A059]/65 hover:bg-[#C5A059] hover:text-neutral-950 transition-all duration-300 flex items-center justify-center text-neutral-300 cursor-pointer"
                      title="Subscribe to us on YouTube"
                    >
                      <Youtube size={13} />
                    </a>
                  )}
                  {social.pinterest && (
                    <a
                      href={social.pinterest}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-7.5 h-7.5 rounded-full bg-[#2c2c2c] border border-[#C5A059]/20 hover:border-[#C5A059]/65 hover:bg-[#C5A059] hover:text-neutral-950 transition-all duration-300 flex items-center justify-center text-neutral-300 cursor-pointer"
                      title="Follow our lookbooks on Pinterest"
                    >
                      <Share2 size={12} />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Col 2: Navigation Categories */}
          <div>
            <h3 className="text-xs uppercase font-mono tracking-widest text-white font-bold mb-5 pb-2 border-b border-neutral-900">
              Royal Outfitting
            </h3>
            <ul className="space-y-3 text-xs">
              <li>
                <button onClick={() => navigateTo('/sherwani')} className="text-neutral-400 hover:text-[#C5A059] transition-colors flex items-center gap-1 cursor-pointer">
                  <span>Royal Sherwanis</span>
                  <ArrowUpRight size={10} className="text-neutral-600" />
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('/prince-coat')} className="text-neutral-400 hover:text-[#C5A059] transition-colors flex items-center gap-1 cursor-pointer">
                  <span>Modern Prince Coats</span>
                  <ArrowUpRight size={10} className="text-neutral-600" />
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('/waist-coat')} className="text-neutral-400 hover:text-[#C5A059] transition-colors flex items-center gap-1 cursor-pointer">
                  <span>Festive Waistcoats</span>
                  <ArrowUpRight size={10} className="text-neutral-600" />
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('/kurta-shalwar')} className="text-neutral-400 hover:text-[#C5A059] transition-colors flex items-center gap-1 cursor-pointer">
                  <span>Premium Kurta Shalwars</span>
                  <ArrowUpRight size={10} className="text-neutral-600" />
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('/accessories')} className="text-neutral-400 hover:text-[#C5A059] transition-colors flex items-center gap-1 cursor-pointer">
                  <span>Groom Accessories</span>
                  <ArrowUpRight size={10} className="text-neutral-600" />
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('/bespoke')} className="text-neutral-400 hover:text-[#C5A059] transition-colors flex items-center gap-1 cursor-pointer">
                  <span>Bespoke Handcraft Form</span>
                  <ArrowUpRight size={10} className="text-neutral-600" />
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Policy, Shipping & Links */}
          <div>
            <h3 className="text-xs uppercase font-mono tracking-widest text-white font-bold mb-5 pb-2 border-b border-neutral-900">
              Assistance & Policies
            </h3>
            <ul className="space-y-3 text-xs">
              <li>
                <button onClick={() => navigateTo('/about')} className="text-neutral-400 hover:text-[#C5A059] text-left transition-colors cursor-pointer block font-medium">
                  About Atelier Story
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('/brand-sense')} className="text-neutral-400 hover:text-[#C5A059] text-left transition-colors cursor-pointer block font-medium">
                  Brand Sense & Legacy (Est. 1992)
                </button>
              </li>
              <li>
                <button onClick={() => handlePolicyNavigate('/privacy-policy')} className="text-neutral-400 hover:text-[#C5A059] text-left transition-colors cursor-pointer block">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button onClick={() => handlePolicyNavigate('/shipping-returns')} className="text-neutral-400 hover:text-[#C5A059] text-left transition-colors cursor-pointer block">
                  Shipping & Returns Refund Policy
                </button>
              </li>
              <li>
                <button onClick={() => handlePolicyNavigate('/terms-of-service')} className="text-neutral-400 hover:text-[#C5A059] text-left transition-colors cursor-pointer block">
                  Terms of Service Agreement
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('/client-diary')} className="text-neutral-400 hover:text-[#C5A059] text-left transition-colors cursor-pointer block">
                  Client Diaries Lookbook
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('/track-order')} className="text-neutral-400 hover:text-[#C5A059] text-left transition-colors cursor-pointer block font-medium">
                  Track Live Order Status
                </button>
              </li>
              <li>
                <button onClick={() => navigateTo('/contact')} className="text-neutral-400 hover:text-[#C5A059] text-left transition-colors cursor-pointer block">
                  Sultani Arcade Store Locator
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Store Contact coordinates */}
          <div className="space-y-4">
            <h3 className="text-xs uppercase font-mono tracking-widest text-white font-bold mb-5 pb-2 border-b border-neutral-900">
              Boutique Store
            </h3>
            <div className="space-y-3.5 text-xs text-neutral-400">
              <div className="flex gap-2.5 items-start">
                <MapPin size={16} className="text-[#C5A059] shrink-0 mt-0.5" />
                <span className="leading-relaxed">
                  DULHA HOUSE, 30-G Sultani Arcade, 71 The Mall Road, Lahore, 54000, Punjab, Pakistan
                </span>
              </div>
              <div className="flex gap-2.5 items-center">
                <Phone size={14} className="text-[#C5A059] shrink-0" />
                <div>
                  <span className="block">Local Call: 03177500221</span>
                  <span className="block">WhatsApp: +923 17 750 0221</span>
                </div>
              </div>
              <div className="flex gap-2.5 items-center">
                <Mail size={14} className="text-[#C5A059] shrink-0" />
                <span>dulhahouseo2@@gmail.com</span>
              </div>
              <div className="flex gap-2.5 items-start pt-1.5 border-t border-neutral-900/60">
                <Clock size={14} className="text-[#C5A059] shrink-0 mt-0.5" />
                <div>
                  <span className="block text-white font-medium">Monday to Saturday:</span>
                  <span className="block text-[10px] text-neutral-500">12:00 PM – 10:00 PM</span>
                  <span className="block text-[10.5px] text-[#b31919] font-medium pt-0.5">Sunday: Closed</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Bottom copyright bar */}
      <div className="bg-[#1c1c1c] py-6 border-t border-neutral-950 text-neutral-500 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="text-center sm:text-left">
            <p className="font-serif">
              © {new Date().getFullYear()} Dulha House. All Rights Reserved. Custom Traditional Groom Fashion.
            </p>
          </div>
          <div className="text-center sm:text-right font-mono text-[10px] tracking-wider uppercase">
            <p>
              Developed by <span className="text-white hover:text-[#C5A059] transition-colors">Devrex Digital</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
