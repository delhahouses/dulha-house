import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Mail, Phone, MapPin, Clock, Send, MessageSquare, ExternalLink } from 'lucide-react';

export const ContactView: React.FC = () => {
  const { navigateTo, addOrder, layout } = useStore();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'Sherwani Fitting Appointment',
    message: '',
  });

  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);

    // Save context to Admin CRM database dynamically
    addOrder({
      type: 'bespoke_consultation',
      clientName: formData.name,
      whatsappNumber: formData.phone,
      country: 'Pakistan',
      weddingDate: 'Contact Inquiry',
      categoryInterest: formData.subject,
      message: `${formData.message} (Email Ref: ${formData.email})`,
      totalPrice: 0,
    });

    let chatText = `*ONLINE CONTACT ENQUIRY - DULHA HOUSE* 🤵‍♂️📬\n`;
    chatText += `===================================\n`;
    chatText += `👤 Name: ${formData.name}\n`;
    chatText += `📧 Email: ${formData.email}\n`;
    chatText += `📞 Phone: ${formData.phone}\n`;
    chatText += `📌 Subject: ${formData.subject}\n\n`;
    chatText += `📝 Message: "${formData.message}"\n`;
    chatText += `===================================\n`;
    chatText += `Assalam-o-Alaikum, I am submitting this from the online contact form. Please guide me with store directions. Shukria.`;

    const encoded = encodeURIComponent(chatText);
    const whatsappUrl = `https://wa.me/923177500221?text=${encoded}`;

    setTimeout(() => {
      window.open(whatsappUrl, '_blank');
      setSubmitted(false);
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: 'Sherwani Fitting Appointment',
        message: '',
      });
    }, 1500);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <div className="bg-white min-h-screen text-neutral-800 font-sans" id="dh-contact-view">
      
      {/* Page Header */}
      <div className="bg-neutral-50 border-b border-neutral-100 py-16 text-center px-4">
        <div className="max-w-7xl mx-auto">
          <span className="text-[10px] uppercase font-mono tracking-[0.3em] text-[#C5A059] font-bold">
            Visit Our Atelier
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-wide text-neutral-800 mt-2">
            Get In Touch
          </h1>
          <div className="w-12 h-0.5 bg-[#C5A059] mx-auto mt-4 mb-6" />
          <p className="text-xs sm:text-sm text-neutral-500 max-w-2xl mx-auto leading-relaxed font-light font-serif">
            Visit our physical bridal block in the historic Mall Road center of Lahore, Pakistan. Coordinate custom fittings, touch luxury fabrics, or book virtual consultations instantly.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start text-left">
          
          {/* LEFT COLUMN: Contact coordinates & Interactive Map simulation (Col 1 to 7) */}
          <div className="lg:col-span-12 xl:col-span-7 space-y-8">
            
            {/* Contact details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              {/* Address */}
              <div className="p-5 border border-neutral-100 bg-neutral-50/40 rounded-sm space-y-2">
                <MapPin className="text-[#C5A059] w-6 h-6" />
                <h3 className="font-serif font-semibold text-sm text-neutral-800">Lahore Atelier Address</h3>
                <p className="text-xs text-neutral-500 leading-relaxed whitespace-pre-wrap">
                  {layout.contactPage.address || 'DULHA HOUSE, 30-G Sultani Arcade, 71 The Mall Road, Lahore, 54000, Punjab, Pakistan'}
                </p>
                <a
                  href="https://maps.app.goo.gl/qsj1F2YmGQMyueCQ6"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[10px] text-[#C5A059] uppercase tracking-wider font-mono font-bold flex items-center gap-1 pt-1 hover:underline"
                >
                  View on Google Maps <ExternalLink size={10} />
                </a>
              </div>

              {/* Support lines */}
              <div className="p-5 border border-neutral-100 bg-neutral-50/40 rounded-sm space-y-2">
                <Phone className="text-[#C5A059] w-6 h-6" />
                <h3 className="font-serif font-semibold text-sm text-neutral-800">Helplines & WhatsApp</h3>
                <p className="text-xs text-neutral-500 leading-normal whitespace-pre-wrap">
                  {layout.contactPage.phone || 'Pakistan: 0321-4551465\nGlobal Hotline: +923 44 444 7759'}
                </p>
              </div>

              {/* Email Address */}
              <div className="p-5 border border-neutral-100 bg-neutral-50/40 rounded-sm space-y-2">
                <Mail className="text-[#C5A059] w-6 h-6" />
                <h3 className="font-serif font-semibold text-sm text-neutral-800">Electonic Mailbox</h3>
                <p className="text-xs text-neutral-500">
                  {layout.contactPage.email || 'dulhahouse2@gmail.com'}
                </p>
                <span className="text-[10px] font-mono text-neutral-400 block pt-1">
                  Average response: 4 Hours
                </span>
              </div>

              {/* Opening Business Timings */}
              <div className="p-5 border border-neutral-100 bg-neutral-50/40 rounded-sm space-y-2">
                <Clock className="text-[#C5A059] w-6 h-6" />
                <h3 className="font-serif font-semibold text-sm text-neutral-800">Boutique Store Hours</h3>
                <p className="text-xs text-neutral-500 leading-normal whitespace-pre-wrap">
                  {layout.contactPage.hoursWeekday && layout.contactPage.hoursWeekend 
                    ? `${layout.contactPage.hoursWeekday}\n${layout.contactPage.hoursWeekend}`
                    : 'Monday to Saturday:\n12:00 PM – 10:00 PM (PKT/Lahore local time)\n\nSunday: Closed (Atelier Rest)'
                  }
                </p>
              </div>

            </div>

            {/* Simulated Google Map component Dashboard */}
            <div className="space-y-3">
              <span className="text-xs uppercase font-mono tracking-widest text-neutral-400 font-bold block">
                Naqi Arcade Lahore Store Location Map
              </span>
              <div className="relative aspect-[16/9] w-full bg-neutral-900 border border-neutral-200 rounded-sm overflow-hidden flex flex-col justify-between p-6 select-none" id="simulated-maps-box">
                {/* Simulated Street overlay grid */}
                <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />
                
                {/* Visual landmark indicators representing Mall Road Lahore context */}
                <div className="relative z-10 flex-1 flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <div className="bg-black/90 text-white rounded p-3 text-xs border border-white/10 shadow max-w-[180px]">
                      <h4 className="font-serif font-bold text-xs text-[#C5A059] uppercase tracking-wide">Mall Road Centre</h4>
                      <p className="text-[9px] text-neutral-400 mt-1">Adjacent to Lahore Museum, Aitchison borders, and historic gardens.</p>
                    </div>
                    
                    <span className="text-[9px] font-mono text-neutral-500 uppercase">
                      GPS coordinates: 31.5645° N, 74.3168° E
                    </span>
                  </div>

                  {/* Centered Dulha House Pin icon */}
                  <div className="flex flex-col items-center justify-center gap-1 p-2 bg-[#222222]/95 border border-[#C5A059]/40 rounded-md shadow-2xl max-w-sm mx-auto animate-pulse">
                    <MapPin className="text-[#C5A059] w-6 h-6 animate-bounce" />
                    <span className="font-serif text-[11px] font-bold text-[#f4efe6] tracking-widest uppercase">
                      📍 DULHA HOUSE
                    </span>
                    <span className="text-[8px] text-neutral-400 font-mono">
                      Shop 30-G Sultani Arcade, Lahore
                    </span>
                  </div>

                  <div className="flex justify-between items-end">
                    <span className="text-[9.5px] font-mono text-[#C5A059] uppercase tracking-wider bg-black/40 py-1 px-2.5 backdrop-blur-xs">
                      ✓ Anarkali / GPO Junction
                    </span>
                    
                    <a
                      href="https://maps.app.goo.gl/qsj1F2YmGQMyueCQ6"
                      target="_blank"
                      rel="noreferrer"
                      className="bg-[#C5A059] hover:bg-white text-white hover:text-neutral-800 text-[10px] font-mono py-2 px-3.5 tracking-wider uppercase font-semibold flex items-center gap-1.5 shadow-md rounded-sm cursor-pointer transition-colors"
                    >
                      <span>Launch Live Google Map Navigation</span>
                      <ExternalLink size={10} />
                    </a>
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Contact Message Inquiry Form (Col 8 to 12) */}
          <div className="lg:col-span-12 xl:col-span-5 bg-neutral-50 border border-neutral-150 p-6 md:p-8 rounded-sm">
            <div className="space-y-2 mb-6 text-center">
              <span className="text-[10px] uppercase font-mono tracking-widest text-[#C5A059] font-bold">
                Online Messagebox
              </span>
              <h3 className="font-serif text-lg font-medium text-neutral-850">
                Email / Chat Enquiry
              </h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Send our Lahore team a message. Your form data compiles and triggers an immediate WhatsApp channel setup.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-sans">
              
              {/* Name */}
              <div className="space-y-1">
                <label className="text-neutral-500 font-mono text-[10px] uppercase">Groom / Bride Name</label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full bg-white border border-neutral-200 focus:border-[#C5A059] focus:outline-none p-2.5 rounded-sm"
                  placeholder="e.g., Sarfraz Ahmed"
                />
              </div>

              {/* Email */}
              <div className="space-y-1">
                <label className="text-neutral-500 font-mono text-[10px] uppercase">Email Identifier</label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full bg-white border border-neutral-200 focus:border-[#C5A059] focus:outline-none p-2.5 rounded-sm"
                  placeholder="e.g., sarfraz@example.com"
                />
              </div>

              {/* Phone text */}
              <div className="space-y-1">
                <label className="text-neutral-500 font-mono text-[10px] uppercase">Direct Phone Line</label>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="w-full bg-white border border-neutral-200 focus:border-[#C5A059] focus:outline-none p-2.5 rounded-sm"
                  placeholder="e.g., +1 (416) 555-0155"
                />
              </div>

              {/* Subject */}
              <div className="space-y-1">
                <label className="text-neutral-500 font-mono text-[10px] uppercase">Subject Interest</label>
                <select
                  name="subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  className="w-full bg-white border border-neutral-200 focus:border-[#C5A059] focus:outline-none p-2.5 rounded-sm font-sans"
                >
                  <option value="Sherwani Fitting Appointment">Sherwani Fitting Pattern Booking</option>
                  <option value="International DHL Shipping Rates">International DHL Air Delivery Rates</option>
                  <option value="Fabric Custom Sizing Quote">Fabric Custom Sizing Price Quote</option>
                  <option value="Become a Retail Agent">Become an Overseas Retail Partner</option>
                </select>
              </div>

              {/* Message notes */}
              <div className="space-y-1">
                <label className="text-neutral-500 font-mono text-[10px] uppercase">Detailed Message notes</label>
                <textarea
                  name="message"
                  required
                  value={formData.message}
                  onChange={handleInputChange}
                  className="w-full bg-white border border-neutral-200 focus:border-[#C5A059] focus:outline-none p-2.5 rounded-sm h-24 text-xs font-sans text-neutral-800"
                  placeholder="Assalam-o-Alaikum, I would love to inquire about fabric weight and linings of..."
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#222222] text-white hover:bg-[#C5A059] hover:text-white py-3.5 px-4 text-xs font-serif tracking-widest uppercase transition-all duration-300 flex items-center justify-center gap-1.5 shadow rounded-sm"
              >
                <Send size={12} />
                <span>Submit Form to WhatsApp support</span>
              </button>

              {submitted && (
                <div className="p-2.5 bg-[#e8fbf0] text-[#1a5f36] border border-[#aaeac2] rounded text-center text-xs font-mono font-medium animate-slide-up">
                  ⌛ Opening direct live message line with Rao Muhammad Ashraf...
                </div>
              )}
            </form>

            <div className="mt-6 pt-5 border-t border-neutral-200/50 flex flex-col gap-2.5 text-[11px] text-neutral-500 text-center leading-relaxed font-light">
              <strong className="text-neutral-800">Direct Customer Care lines:</strong>
              <span>If you occupy immediate booking deadlines, we urge you to use the floating WhatsApp green widget for real-time video setups.</span>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};
