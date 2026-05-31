import React, { useState } from 'react';
import { MessageSquare, Send, X } from 'lucide-react';

export const WhatsAppWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/923177500221?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
    setMessage('');
    setIsOpen(false);
  };

  const selectQuickQuestion = (text: string) => {
    setMessage(text);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {/* Expanded Widget */}
      {isOpen ? (
        <div className="bg-white rounded-2xl shadow-2xl border border-neutral-200 w-80 overflow-hidden animate-slide-up">
          {/* Header */}
          <div className="bg-[#222222] text-white p-4 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#25d366] flex items-center justify-center font-bold text-white text-lg">
                DH
              </div>
              <div>
                <h4 className="font-serif font-medium text-sm text-[#f4efe6] tracking-wide">Dulha House Support</h4>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-[#25d366] animate-pulse"></span>
                  <span className="text-[10px] text-neutral-300">Online | Dawood Bhai & team</span>
                </div>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="text-neutral-300 hover:text-white transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Body */}
          <div className="p-4 bg-neutral-50 max-h-64 overflow-y-auto">
            <p className="text-xs text-neutral-600 bg-white p-3 rounded-lg border border-neutral-100 shadow-sm leading-relaxed mb-3">
              Salam Alaikum! 🙏 Welcome to **DULHA HOUSE** (Naqi Arcade, Lahore). 
              <br /><br />
              I am **Dawood Bhai**. How can we assist you with your wedding Sherwani, bespoke measurements, or premium fabric selection today?
            </p>

            <div className="text-[11px] font-medium text-neutral-400 mb-2 uppercase tracking-wider">Quick Inquiries</div>
            <div className="flex flex-col gap-1.5">
              <button 
                onClick={() => selectQuickQuestion('Assalam-o-Alaikum, I want to inquire about custom measurements for Humayun Sherwani.')}
                className="text-left text-xs bg-white hover:bg-[#fcfaf5] text-neutral-700 p-2 rounded border border-neutral-200 transition-colors"
              >
                Custom Sherwani Measurements 📏
              </button>
              <button 
                onClick={() => selectQuickQuestion('Assalam-o-Alaikum, do you ship to USA/Canada? What is the bridal completion timeline?')}
                className="text-left text-xs bg-white hover:bg-[#fcfaf5] text-neutral-700 p-2 rounded border border-neutral-200 transition-colors"
              >
                International Courier & Timelines ✈️
              </button>
              <button 
                onClick={() => selectQuickQuestion('Assalam-o-Alaikum, I would like to book an online video consultation check.')}
                className="text-left text-xs bg-white hover:bg-[#fcfaf5] text-neutral-700 p-2 rounded border border-neutral-200 transition-colors"
              >
                Book a Video Consultation Session 📹
              </button>
            </div>
          </div>

          {/* Footer input form */}
          <form onSubmit={handleSendMessage} className="p-3 bg-white border-t border-neutral-100 flex gap-2">
            <input 
              type="text" 
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 bg-neutral-100 text-neutral-800 text-xs px-3 py-2.5 rounded-lg border border-transparent focus:border-neutral-300 focus:bg-white focus:outline-none transition-all"
            />
            <button 
              type="submit"
              className="bg-[#25d366] text-white p-2.5 rounded-lg hover:bg-[#20ba59] transition-colors flex items-center justify-center shrink-0"
              title="Send via WhatsApp"
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      ) : (
        /* Floating Green Badge */
        <button
          onClick={() => setIsOpen(true)}
          className="bg-[#25d366] text-white p-3.5 rounded-full shadow-2xl hover:bg-[#20ba59] transition-all hover:scale-110 duration-300 flex items-center justify-center group relative"
          id="whatsapp-floating-trigger"
          title="Chat with Dawood Bhai"
        >
          <span className="absolute -top-1 -right-1 bg-red-500 w-3.5 h-3.5 rounded-full border border-white flex items-center justify-center text-[8px] font-bold text-white shadow-sm">
            1
          </span>
          <MessageSquare size={26} className="text-white" />
          <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-500 ease-in-out text-xs font-serif tracking-wider text-white font-medium whitespace-nowrap pl-0 group-hover:pl-2">
            Chat with Dawood Bhai
          </span>
        </button>
      )}
    </div>
  );
};
