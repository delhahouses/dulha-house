import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { InquiryFormData } from '../types';
import { Scissors, Ruler, Sparkles, MessageSquare, Video, Calendar, Upload } from 'lucide-react';

export const BespokeView: React.FC = () => {
  const { navigateTo, layout, addOrder } = useStore();
  const [formData, setFormData] = useState<InquiryFormData>({
    fullName: '',
    whatsappNumber: '',
    country: 'United States',
    weddingDate: '',
    categoryInterest: 'Sherwani',
    message: '',
  });

  const [formDone, setFormDone] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleBespokeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormDone(true);

    // Save to CRM local db state
    addOrder({
      type: 'bespoke_consultation',
      clientName: formData.fullName,
      whatsappNumber: formData.whatsappNumber,
      country: formData.country,
      weddingDate: formData.weddingDate,
      categoryInterest: formData.categoryInterest,
      message: formData.message
    });

    let whatsappText = `*BESPOKE ROYAL CONSULTATION REQUEST - DULHA HOUSE* 🤵‍♂️📐\n`;
    whatsappText += `==========================================\n\n`;
    whatsappText += `👤 *Client Name:* ${formData.fullName}\n`;
    whatsappText += `📞 *WhatsApp Line:* ${formData.whatsappNumber}\n`;
    whatsappText += `🌍 *Location Country:* ${formData.country}\n`;
    whatsappText += `📅 *Wedding Date:* ${formData.weddingDate || 'Not Fixed'}\n`;
    whatsappText += `🏷️ *Interest Category:* ${formData.categoryInterest}\n\n`;
    if (formData.message) {
      whatsappText += `📝 *Client Note:* "${formData.message}"\n\n`;
    }
    whatsappText += `==========================================\n`;
    whatsappText += `Assalam-o-Alaikum Dawood Bhai / Mr. Faizan, I am submitting this request from your *Bespoke Tailoring Portal*. Please draft my pattern and schedule a virtual zoom alignment meeting for fabric walkthroughs under physical lighting. Shukria!`;

    const encodedText = encodeURIComponent(whatsappText);
    const whatsappUrl = `https://wa.me/923177500221?text=${encodedText}`;
    
    // Smooth delay before redirect for visual feedback positive reassurance
    setTimeout(() => {
      window.open(whatsappUrl, '_blank');
      setFormDone(false);
      setFormData({
        fullName: '',
        whatsappNumber: '',
        country: 'United States',
        weddingDate: '',
        categoryInterest: 'Sherwani',
        message: '',
      });
    }, 1500);
  };

  const iconsList = [
    <Sparkles className="text-[#C5A059] w-10 h-10 shrink-0" />,
    <Scissors className="text-[#C5A059] w-10 h-10 shrink-0" />,
    <Ruler className="text-[#C5A059] w-10 h-10 shrink-0" />,
    <Video className="text-[#C5A059] w-10 h-10 shrink-0" />,
  ];

  const bespokeSteps = (layout.bespokePage.steps || []).map((step, idx) => ({
    icon: iconsList[idx] || <Sparkles className="text-[#C5A059] w-10 h-10 shrink-0" />,
    step: step.step,
    title: step.title,
    description: step.description,
  }));


  return (
    <div className="bg-white min-h-screen text-neutral-800 font-sans" id="dh-bespoke-view">
      
      {/* Banner Backdrop Page Header */}
      <div className="bg-neutral-50 border-b border-neutral-100 py-16 text-center px-4">
        <div className="max-w-7xl mx-auto">
          <span className="text-[10px] uppercase font-mono tracking-[0.3em] text-[#C5A059] font-bold">
            {layout.bespokePage.tag}
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-wide text-neutral-800 mt-2">
            {layout.bespokePage.title}
          </h1>
          <div className="w-12 h-0.5 bg-[#C5A059] mx-auto mt-4 mb-6" />
          <p className="text-xs sm:text-sm text-neutral-500 max-w-2xl mx-auto leading-relaxed font-light font-sans">
            {layout.bespokePage.description}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
        
        {/* LEFT PANEL: Bespoke 4-Step Explanation (Col 1 to 7) */}
        <div className="lg:col-span-7 space-y-12 text-left">
          
          <div className="space-y-3">
            <h2 className="font-serif text-2xl font-medium text-neutral-850">
              The Sovereign Groom Experience
            </h2>
            <p className="text-xs sm:text-sm text-neutral-500 leading-relaxed font-light">
              We specialize in custom sizing for wedding sherwanis and prince jackets, tailoring exquisite outfits for grooms in Canada, USA, UK, and Pakistan. Our process is designed to eliminate distance barriers and ensure a perfect fit for your special occasion.
            </p>
          </div>

          {/* Stepper Grid list */}
          <div className="space-y-8">
            {bespokeSteps.map((step, idx) => (
              <div 
                key={idx} 
                className="flex gap-5 p-5 border border-neutral-100 hover:border-neutral-200 bg-neutral-50/40 rounded-sm transition-colors animate-fade-in"
              >
                {step.icon}
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-[#C5A059] font-bold tracking-widest bg-[#C5A059]/10 px-2 py-0.5 rounded-sm">
                      {step.step}
                    </span>
                    <h3 className="font-serif font-semibold text-base text-neutral-800">
                      {step.title}
                    </h3>
                  </div>
                  <p className="text-xs text-neutral-400 leading-relaxed font-light mt-1.5 font-sans">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 bg-amber-50/40 border border-[#C5A059]/10 rounded-sm text-xs leading-relaxed text-[#806c45]">
            📌 <strong className="text-amber-900 font-serif">Bespoke Duration Notice:</strong> {layout.bespokePage.durationNotice}
          </div>
        </div>

        {/* RIGHT PANEL: Consultation Form and Action (Col 8 to 12) */}
        <div className="lg:col-span-5 bg-neutral-50 border border-neutral-150 p-6 md:p-8 rounded-sm text-left shadow-xs">
          <div className="space-y-2 mb-6 text-center">
            <span className="text-[10px] uppercase font-mono tracking-widest text-[#C5A059] font-bold">
              Private Sizing Reservation
            </span>
            <h3 className="font-serif text-lg font-medium text-neutral-850">
              Book Atelier Consultation
            </h3>
            <p className="text-xs text-neutral-400">
              Complete the inquiry form to alert our Lahore fitters. We will schedule your interactive video alignment.
            </p>
          </div>

          <form onSubmit={handleBespokeSubmit} className="space-y-4 text-xs font-sans">
            {/* Full Name */}
            <div className="space-y-1">
              <label className="text-neutral-500 font-mono text-[10px] uppercase font-bold">👤 Full Groom Name</label>
              <input
                type="text"
                name="fullName"
                required
                value={formData.fullName}
                onChange={handleInputChange}
                className="w-full bg-white border border-neutral-200 focus:border-[#C5A059] focus:outline-none p-2.5 rounded-sm text-neutral-800"
                placeholder="e.g., Bilal Sarfraz"
              />
            </div>

            {/* Whatsapp Number */}
            <div className="space-y-1">
              <label className="text-neutral-500 font-mono text-[10px] uppercase font-bold flex items-center gap-1">
                <MessageSquare size={11} className="text-[#25d366]" /> WhatsApp Number (Include Country Code)
              </label>
              <input
                type="tel"
                name="whatsappNumber"
                required
                value={formData.whatsappNumber}
                onChange={handleInputChange}
                className="w-full bg-white border border-neutral-200 focus:border-[#C5A059] focus:outline-none p-2.5 rounded-sm text-neutral-800"
                placeholder="e.g., +1 (416) 555-0199 or +92 300 1234567"
              />
            </div>

            {/* Country */}
            <div className="space-y-1">
              <label className="text-neutral-500 font-mono text-[10px] uppercase font-bold">🌍 Destination Country</label>
              <select
                name="country"
                value={formData.country}
                onChange={handleInputChange}
                className="w-full bg-white border border-neutral-200 focus:border-[#C5A059] focus:outline-none p-2.5 rounded-sm font-mono text-neutral-800"
              >
                <option value="Pakistan">Pakistan (🇵🇰)</option>
                <option value="United States">United States (🇺🇸)</option>
                <option value="United Kingdom">United Kingdom (🇬🇧)</option>
                <option value="Canada">Canada (🇨🇦)</option>
                <option value="Saudi Arabia">Saudi Arabia (🇸🇦)</option>
                <option value="United Arab Emirates">United Arab Emirates (🇦🇪)</option>
                <option value="Australia">Australia (🇦🇺)</option>
              </select>
            </div>

            {/* Wedding Date */}
            <div className="space-y-1">
              <label className="text-neutral-500 font-mono text-[10px] uppercase font-bold flex items-center gap-1">
                <Calendar size={11} className="text-[#C5A059]" /> Fixed Wedding / Rasm-e-Hina Date
              </label>
              <input
                type="date"
                name="weddingDate"
                value={formData.weddingDate}
                onChange={handleInputChange}
                className="w-full bg-white border border-neutral-200 focus:border-[#C5A059] focus:outline-none p-2.5 rounded-sm font-mono text-neutral-800"
              />
            </div>

            {/* Category Interest */}
            <div className="space-y-1">
              <label className="text-neutral-500 font-mono text-[10px] uppercase font-bold">🤵 Interested Royal Attire</label>
              <select
                name="categoryInterest"
                value={formData.categoryInterest}
                onChange={handleInputChange}
                className="w-full bg-white border border-neutral-200 focus:border-[#C5A059] focus:outline-none p-2.5 rounded-sm font-serif text-neutral-800"
              >
                <option value="Sherwani">Royal Sherwani (Premium Silk/Jamawar)</option>
                <option value="Prince Coat">Modern Prince Coat / Bandhgala</option>
                <option value="Waistcoat">Festive Waistcoat / Kurtas</option>
                <option value="Kurta Shalwar">Heritage Cotton-Silk Kurta Shalwar</option>
                <option value="Accessories">Complete Bridal Accessories (Turban/Khussa/Shawl)</option>
              </select>
            </div>

            {/* Consultation Notes */}
            <div className="space-y-1">
              <label className="text-neutral-500 font-mono text-[10px] uppercase font-bold">📝 Custom Reference details</label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                className="w-full bg-white border border-neutral-200 focus:border-[#C5A059] focus:outline-none p-2.5 rounded-sm h-20 text-xs font-sans text-neutral-800"
                placeholder="e.g., I am looking for a heavy self-embroidered gold ivory sherwani with custom hand embroidery on chest and raw silk inner suit. I have a reference picture to upload over WhatsApp..."
              />
            </div>

            {/* Design Reference File placeholder mockup */}
            <div className="p-3 bg-neutral-100 border border-neutral-200 border-dashed rounded-sm text-center flex flex-col items-center justify-center gap-1 hover:bg-neutral-200/50 transition-colors">
              <Upload size={14} className="text-neutral-400" />
              <span className="text-[10px] text-neutral-500 uppercase font-mono">Reference Designs Photo Slot</span>
              <span className="text-[8px] text-neutral-400">(Drag reference screenshot or share in live chat)</span>
            </div>

            <button
              type="submit"
              className="w-full bg-[#222222] text-white hover:bg-[#C5A059] hover:text-white active:scale-[0.99] py-3.5 px-4 text-xs font-serif tracking-widest uppercase transition-all duration-300 mt-4 flex items-center justify-center gap-2 rounded-sm shadow"
            >
              <MessageSquare size={14} />
              <span>Request Consultation on WhatsApp</span>
            </button>

            {formDone && (
              <div className="p-2.5 bg-[#e8fbf0] text-[#1a5f36] border border-[#aaeac2] rounded text-center text-xs font-mono font-medium animate-fade-in">
                🚀 Compiling alignment request... Redirecting to Mr. Faizan / Dawood Bhai.
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
