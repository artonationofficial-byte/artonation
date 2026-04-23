
import React, { useContext, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { QuoteModalContext } from '../App.tsx';
import { sendNewsletterSubscriptionEmail } from '../services/email/emailService';

const Footer: React.FC = () => {
  const quoteModalContext = useContext(QuoteModalContext);
  const [subscriberEmail, setSubscriberEmail] = useState('');
  const [subscriptionLoading, setSubscriptionLoading] = useState(false);
  const [subscriptionMessage, setSubscriptionMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleBookSlot = () => {
    if (quoteModalContext) {
      quoteModalContext.openQuoteModal();
    }
  };

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleNewsletterSubscription = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate email
    if (!subscriberEmail.trim()) {
      setSubscriptionMessage({ type: 'error', text: 'Please enter your email' });
      return;
    }

    if (!validateEmail(subscriberEmail)) {
      setSubscriptionMessage({ type: 'error', text: 'Please enter a valid email' });
      return;
    }

    // Set loading state
    setSubscriptionLoading(true);
    setSubscriptionMessage(null);

    try {
      await sendNewsletterSubscriptionEmail(subscriberEmail);
      setSubscriptionMessage({ type: 'success', text: '✨ Thanks for joining! Check your inbox.' });
      setSubscriberEmail('');
      
      // Clear message after 5 seconds
      setTimeout(() => setSubscriptionMessage(null), 5000);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Newsletter subscription error:', error);
      setSubscriptionMessage({ type: 'error', text: '❌ Subscription failed. Please try again.' });
    } finally {
      setSubscriptionLoading(false);
    }
  }, [subscriberEmail]);

  return (
    <footer className="relative bg-white dark:bg-slate-950 transition-colors pt-8 lg:pt-12">
      {/* Signature CTA Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12 lg:mb-24">
        <div className="bg-gradient-to-br from-primary-500 via-purple-500 to-primary-600 p-1 rounded-3xl lg:rounded-[3.5rem] shadow-2xl transform hover:scale-[1.01] transition-all duration-500 group">
           <div className="bg-white dark:bg-slate-900 rounded-[1.8rem] lg:rounded-[3.3rem] px-6 py-10 lg:px-20 lg:py-16 flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-10">
              <div className="text-center lg:text-left">
                <h3 className="text-3xl lg:text-5xl font-black text-gray-900 dark:text-white mb-4 lg:mb-6 tracking-tighter leading-none uppercase">Ready to <br className="hidden sm:block" /> Start?</h3>
                <p className="text-gray-500 dark:text-gray-400 font-bold text-sm lg:text-xl leading-relaxed max-w-sm lg:max-w-lg mx-auto lg:mx-0">Let's turn your imagination into a high-resolution masterpiece. 🐾✨</p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 lg:gap-6 w-full lg:w-auto">
                <button onClick={handleBookSlot} className="w-full sm:w-auto bg-primary-500 hover:bg-primary-600 text-white px-8 lg:px-12 py-4 lg:py-6 rounded-2xl lg:rounded-full font-black text-base lg:text-xl shadow-xl transition-all active:scale-95 text-center uppercase tracking-widest cursor-pointer focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-slate-950">
                  Book A Slot
                </button>
                <Link to="/portfolio" className="w-full sm:w-auto bg-pink-50 dark:bg-slate-800 text-primary-500 dark:text-primary-400 px-8 lg:px-12 py-4 lg:py-6 rounded-2xl lg:rounded-full font-black text-base lg:text-xl transition-all active:scale-95 text-center border-2 border-pink-100 dark:border-slate-800 uppercase tracking-widest">
                  Gallery
                </Link>
              </div>
           </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="bg-slate-50 dark:bg-slate-900/40 py-12 lg:py-24 border-t border-pink-50 dark:border-slate-800 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-24 mb-12 lg:mb-20">
            {/* Branding Column */}
            <div className="lg:col-span-5 text-center sm:text-left">
              <Link to="/" className="flex items-center gap-3 mb-6 group justify-center sm:justify-start">
                <img src="/images/logo/ARTONATION.png" alt="Artonation Logo" className="w-10 h-10 rounded-xl shadow-lg group-hover:scale-110 transition-transform" />
                <span className="text-2xl font-black tracking-tighter dark:text-white uppercase leading-none">Artonation</span>
              </Link>
              <p className="text-gray-500 dark:text-gray-400 leading-relaxed mb-8 text-sm lg:text-lg font-bold">
                Premium, inclusive art sanctuary for your beloved characters. Verified Safe Space.
              </p>
              <div className="flex flex-wrap gap-3 justify-center sm:justify-start">
                {[
                  { icon: 'fa-twitter', color: 'hover:bg-[#1DA1F2]', label: 'Twitter', href: 'https://x.com/artonation68963' },
                  { icon: 'fa-instagram', color: 'hover:bg-gradient-to-tr hover:from-[#f9ce34] hover:via-[#ee2a7b] hover:to-[#6228d7]', label: 'Instagram', href: 'https://www.instagram.com/?hl=en' },
                  { icon: 'fa-discord', color: 'hover:bg-[#5865F2]', label: 'Discord', href: 'https://discord.com/invite/4SWtBUh5aQ' },
                  { icon: 'fa-facebook', color: 'hover:bg-[#1877F2]', label: 'Facebook', href: 'https://www.facebook.com/profile.php?id=61577453383480' },
                  { icon: 'fa-tiktok', color: 'hover:bg-[#000000] dark:hover:bg-[#25F4EE]', label: 'TikTok', href: 'https://www.tiktok.com/@artonationofficial?lang=en' },
                  { icon: 'fa-youtube', color: 'hover:bg-[#FF0000]', label: 'YouTube', href: 'https://www.youtube.com/@artonationofficial' },
                  { icon: 'fa-reddit', color: 'hover:bg-[#FF4500]', label: 'Reddit', href: 'https://www.reddit.com/user/artonationofficial/' }
                ].map((social, idx) => (
                  <a key={idx} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={social.label} className={`w-12 h-12 rounded-xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 flex items-center justify-center text-gray-500 hover:text-white transition-all hover:scale-110 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-slate-950 active:scale-95 ${social.color}`}>
                    <i className={`fa-brands ${social.icon} text-lg`}></i>
                  </a>
                ))}
              </div>
            </div>

            {/* Links Columns */}
            <div className="lg:col-span-2 hidden sm:block">
              <h4 className="font-black text-[10px] uppercase tracking-[0.3em] text-gray-400 mb-6">Explore</h4>
              <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-300 font-black uppercase tracking-widest">
                <li><Link to="/" className="hover:text-primary-500 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 rounded px-2 py-1">Home</Link></li>
                <li><Link to="/portfolio" className="hover:text-primary-500 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 rounded px-2 py-1">Gallery</Link></li>
                <li><Link to="/services" className="hover:text-primary-500 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 rounded px-2 py-1">Pricing</Link></li>
                <li><Link to="/faq" className="hover:text-primary-500 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 rounded px-2 py-1">FAQ</Link></li>
              </ul>
            </div>

            {/* Newsletter Column */}
            <div className="lg:col-span-4 lg:col-span-3">
              <h4 className="font-black text-[10px] uppercase tracking-[0.3em] text-gray-400 mb-6 text-center sm:text-left">Join the Pack</h4>
              <p className="text-gray-500 dark:text-gray-400 text-xs font-bold mb-6 text-center sm:text-left">Get notified when slots open!</p>
              <form onSubmit={handleNewsletterSubscription} className="relative">
                <input
                  type="email"
                  placeholder="Your creative email"
                  value={subscriberEmail}
                  onChange={(e) => setSubscriberEmail(e.target.value)}
                  disabled={subscriptionLoading}
                  className="w-full h-14 pl-5 pr-14 bg-white dark:bg-slate-900 border-2 border-gray-200 dark:border-slate-700 focus:border-primary-500 rounded-2xl font-bold transition-all placeholder:text-gray-300 dark:text-white text-sm focus:ring-2 focus:ring-primary-500/30 disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={subscriptionLoading}
                  className="absolute right-1.5 top-1.5 bottom-1.5 bg-primary-500 hover:bg-primary-600 disabled:opacity-60 disabled:cursor-not-allowed text-white w-11 h-11 rounded-xl flex items-center justify-center shadow-lg transition-all active:scale-95 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
                  aria-label="Subscribe"
                >
                  {subscriptionLoading ? (
                    <i className="fa-solid fa-spinner text-sm animate-spin"></i>
                  ) : (
                    <i className="fa-solid fa-paper-plane text-sm"></i>
                  )}
                </button>
              </form>
              {subscriptionMessage && (
                <div className={`mt-3 text-xs font-black text-center ${subscriptionMessage.type === 'success' ? 'text-green-500' : 'text-red-500'}`}>
                  {subscriptionMessage.text}
                </div>
              )}
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-8 border-t border-gray-200 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-center">
               <span>© 2024 ARTONATION</span>
               <div className="w-1 h-1 rounded-full bg-pink-500 hidden sm:block"></div>
               <span className="hidden sm:block">Bringing dreams to life</span>
            </div>
            
            <button 
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex items-center gap-3 text-[10px] font-black text-gray-400 hover:text-primary-500 transition-colors uppercase tracking-[0.2em] bg-white dark:bg-slate-800 px-6 py-3 rounded-full border border-gray-100 dark:border-slate-800 shadow-sm active:scale-95 focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-slate-950"
            >
              Back to Top <i className="fa-solid fa-arrow-up text-[8px]"></i>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
