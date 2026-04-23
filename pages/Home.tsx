
import React, { useState, useContext, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { QuoteModalContext } from '../App';
import { portfolioItems } from '../data/portfolioData';

const Home: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const quoteModalContext = useContext(QuoteModalContext);

  // Use one real image from each portfolio section
  const heroSlides = [
    { url: "/images/portfolio/furry art/img13.jpg", label: "Character Commission", tag: "Furry art" },
    { url: "/images/portfolio/anime/img22.jpg", label: "Anime Character", tag: "Anime art" },
    { url: "/images/portfolio/character comission/WhatsApp Image 2026-04-09 at 1.03.07 AM.jpeg", label: "Character Commission", tag: "Character Commission" },
    { url: "/images/portfolio/headshots/img4.jpg", label: "Headshot Portrait", tag: "Headshots" },
    { url: "/images/portfolio/Hazbin Hotel/img31.jpg", label: "Hazbin Hotel Character", tag: "Hazbin Hotel" },
    { url: "/images/portfolio/furry art/img4.jpg", label: "Furry Art Commission", tag: "Furry art" },
    { url: "/images/portfolio/headshots/img10.jpg", label: "Headshot Portrait", tag: "Headshots" },
    { url: "/images/portfolio/Hazbin Hotel/WhatsApp Image 2026-04-09 at 1.28.38 AM.jpeg", label: "Angel Dust", tag: "Hazbin Hotel" }
  ];

  useEffect(() => {
    // Auto-rotate carousel
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 5000); // Back to 5s for engaging feel
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
  }, [heroSlides.length]);
  
  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  }, [heroSlides.length]);

  const featuredWork = [
    { icon: 'fa-paw', title: 'Furry Art', desc: 'Expressive character art', color: 'bg-pink-50 dark:bg-pink-900/20 text-primary-500', borderColor: 'group-hover:border-primary-300' },
    { icon: 'fa-clapperboard', title: 'Animations', desc: 'Smooth, engaging motion', color: 'bg-purple-50 dark:bg-purple-900/20 text-accent', borderColor: 'group-hover:border-accent' },
    { icon: 'fa-book-open', title: 'Comic Art', desc: 'Sequential storytelling', color: 'bg-blue-50 dark:bg-blue-900/20 text-blue-500', borderColor: 'group-hover:border-blue-300' },
    { icon: 'fa-shirt', title: 'Fur Suit', desc: 'Costume designs', color: 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-500', borderColor: 'group-hover:border-indigo-300' },
    { icon: 'fa-image', title: 'Illustrations', desc: 'Custom digital works', color: 'bg-green-50 dark:bg-green-900/20 text-green-500', borderColor: 'group-hover:border-green-300' }
  ];

  return (
    <div className="overflow-hidden bg-background dark:bg-slate-950 transition-colors">
      {/* Hero Section */}
      <section className="relative pt-4 sm:pt-6 md:pt-12 lg:pt-20 pb-8 sm:pb-12 md:pb-20 lg:pb-32">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-6 sm:gap-8 md:gap-10 lg:gap-20">
            
            {/* Left Content */}
            <div className="flex-1 text-center lg:text-left order-2 lg:order-1 mt-6 sm:mt-8 md:mt-10 lg:mt-0 w-full">
              <div className="inline-flex items-center gap-2 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm md:backdrop-blur-md lg:backdrop-blur-lg border border-pink-100 dark:border-slate-800 rounded-full px-3 sm:px-4 py-1.5 mb-4 sm:mb-6 shadow-sm text-center lg:text-left">
                <span className="text-primary-500 animate-pulse text-xs">❤</span>
                <span className="text-[8px] sm:text-[10px] lg:text-xs font-black text-gray-500 dark:text-gray-400 uppercase tracking-widest">
                  Inclusive • Safe Space
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[5.5rem] font-black leading-[1.1] mb-4 sm:mb-6 text-gray-900 dark:text-white tracking-tighter">
                Premium Art <br className="hidden sm:block" /> For Your <span className="text-primary-500 italic relative inline-block">
                  Fursona
                  <svg className="absolute -bottom-1 sm:-bottom-2 lg:-bottom-4 left-0 w-full h-2 sm:h-2.5 lg:h-3 text-pink-300/30 dark:text-pink-900/30 -z-10" preserveAspectRatio="none" viewBox="0 0 100 10" style={{ animation: 'none' }}>
                    <path d="M0 5 Q 50 10 100 5" fill="none" stroke="currentColor" strokeWidth="8"></path>
                  </svg>
                </span>
              </h1>

              <p className="text-sm sm:text-base md:text-lg lg:text-xl text-gray-600 dark:text-gray-400 mb-6 sm:mb-8 leading-relaxed max-w-2xl mx-auto lg:mx-0 font-bold">
                Bringing your characters to life with vibrant, high-quality illustrations in a welcoming space. 🐾✨
              </p>

              <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 justify-center lg:justify-start mb-8 sm:mb-10 w-full">
                <button 
                  onClick={() => {
                    if (quoteModalContext) {
                      quoteModalContext.openQuoteModal();
                    } else {
                      console.error('QuoteModalContext not available');
                    }
                  }}
                  className="w-full sm:flex-1 max-w-xs bg-primary-500 hover:bg-primary-600 text-white text-base sm:text-lg font-black py-3 sm:py-4 px-8 sm:px-10 rounded-lg sm:rounded-2xl shadow-xl shadow-pink-500/30 transition-all active:scale-95 text-center uppercase tracking-widest cursor-pointer focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-slate-950"
                >
                  Book Now 🐾
                </button>
                <Link to="/portfolio" className="w-full sm:flex-1 max-w-xs bg-white dark:bg-slate-900 border-2 border-primary-500 text-primary-500 dark:text-primary-400 hover:bg-pink-50 dark:hover:bg-slate-800 text-base sm:text-lg font-black py-3 sm:py-4 px-8 sm:px-10 rounded-lg sm:rounded-2xl transition-all active:scale-95 text-center uppercase tracking-widest">
                  Gallery
                </Link>
              </div>

              {/* Status Indicator */}
              <div className="inline-flex items-center gap-2 sm:gap-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm md:backdrop-blur-md lg:backdrop-blur-lg p-2 sm:p-2.5 pr-4 sm:pr-6 rounded-xl sm:rounded-2xl shadow-lg lg:shadow-xl border border-gray-100 dark:border-slate-800">
                <div className="relative">
                  <img src="/images/logo/ARTONATION.png" alt="ArtoNation Logo" className="w-8 sm:w-10 lg:w-12 h-8 sm:h-10 lg:h-12 rounded-lg sm:rounded-xl object-cover" />
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 sm:w-3.5 h-3 sm:h-3.5 bg-green-500 border-2 border-white dark:border-slate-900 rounded-full animate-pulse"></div>
                </div>
                <div className="text-left">
                  <p className="text-[7px] sm:text-[8px] text-gray-400 font-black uppercase tracking-widest">💎 VIP Slots Open</p>
                  <p className="text-xs sm:text-sm font-black text-gray-800 dark:text-white"><span className="text-purple-500">Exclusive</span> Availability</p>
                </div>
              </div>
            </div>

            {/* Right Slider Content */}
            <div className="w-full lg:flex-1 order-1 lg:order-2 px-2 sm:px-0">
              <div className="relative w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg mx-auto">
                <div className="relative p-1.5 sm:p-2 md:p-3 lg:p-4 bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl md:rounded-[2.5rem] lg:rounded-[4rem] shadow-2xl border-4 border-white dark:border-slate-800">
                  <div className="aspect-[3/4] sm:aspect-square md:aspect-square lg:aspect-[4/5] rounded-[1.25rem] sm:rounded-[1.75rem] md:rounded-[2rem] lg:rounded-[3.5rem] overflow-hidden relative bg-slate-100 dark:bg-slate-800" style={{ willChange: 'auto' }}>
                    {heroSlides.map((slide, index) => (
                      <div
                        key={index}
                        className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${index === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
                      >
                        <img src={slide.url} alt={slide.label} className="w-full h-full object-cover" loading={index <= 1 ? 'eager' : 'lazy'} />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
                      </div>
                    ))}
                    
                    {/* Navigation Buttons - Smooth animations */}
                    <button 
                      onClick={prevSlide} 
                      className="absolute left-2 sm:left-3 md:left-4 top-1/2 -translate-y-1/2 z-20 bg-white/40 backdrop-blur-md text-white w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11 rounded-full flex items-center justify-center hover:bg-white/60 hover:scale-110 active:scale-95 transition-all duration-200 touch-manipulation shadow-lg"
                      aria-label="Previous slide"
                    >
                      <i className="fa-solid fa-chevron-left text-xs sm:text-sm"></i>
                    </button>
                    <button 
                      onClick={nextSlide} 
                      className="absolute right-2 sm:right-3 md:right-4 top-1/2 -translate-y-1/2 z-20 bg-white/40 backdrop-blur-md text-white w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11 rounded-full flex items-center justify-center hover:bg-white/60 hover:scale-110 active:scale-95 transition-all duration-200 touch-manipulation shadow-lg"
                      aria-label="Next slide"
                    >
                      <i className="fa-solid fa-chevron-right text-xs sm:text-sm"></i>
                    </button>

                    {/* Pagination Dots - Perfect Circles */}
                    <div className="absolute bottom-4 sm:bottom-5 md:bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center justify-center gap-2 px-3 py-2 bg-black/50 backdrop-blur-lg rounded-full shadow-2xl border border-white/10">
                      {heroSlides.map((_, index) => {
                        const isActive = index === currentSlide;
                        const size = isActive ? 14 : 10;
                        return (
                          <button
                            key={index}
                            onClick={() => setCurrentSlide(index)}
                            style={{
                              width: `${size}px`,
                              height: `${size}px`,
                              minWidth: `${size}px`,
                              minHeight: `${size}px`,
                              maxWidth: `${size}px`,
                              maxHeight: `${size}px`,
                              borderRadius: '50%',
                              backgroundColor: isActive ? 'rgb(236, 72, 153)' : 'rgba(255, 255, 255, 0.6)',
                              border: 'none',
                              boxShadow: isActive ? '0 0 8px rgba(236, 72, 153, 0.8), inset 0 0 4px rgba(255,255,255,0.3)' : 'none',
                              transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
                              cursor: 'pointer',
                              padding: '0',
                              margin: '0',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              lineHeight: '1',
                              verticalAlign: 'middle',
                              flexShrink: 0,
                              flexGrow: 0,
                              flexBasis: `${size}px`
                            }}
                            className="touch-manipulation focus:outline-none"
                            aria-label={`Go to slide ${index + 1}`}
                            type="button"
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Grid */}
      <section className="py-16 lg:py-24 bg-white dark:bg-slate-900 transition-colors">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-2 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-4">Our Specialties</span>
            <h2 className="text-3xl lg:text-5xl font-black text-gray-900 dark:text-white mb-4 tracking-tighter uppercase">Featured Categories</h2>
            <p className="text-gray-600 dark:text-gray-400 font-bold max-w-xl mx-auto text-sm lg:text-base">Explore our diverse range of artistic services tailored to bring your vision to life</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 lg:gap-8">
            {featuredWork.map((work, idx) => (
              <Link 
                key={idx} 
                to="/portfolio" 
                className={`group relative bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-900 p-8 lg:p-10 rounded-2xl text-center transition-all duration-500 hover:shadow-2xl border border-gray-100 dark:border-slate-700 hover:border-primary-300 dark:hover:border-primary-500/50 overflow-hidden active:scale-95 animate-fade-scale`}
                style={{ animationDelay: `${idx * 100}ms` }}
              >
                {/* Background decoration */}
                <div className="absolute top-0 right-0 w-32 h-32 opacity-0 group-hover:opacity-10 transition-opacity duration-500">
                  <div className={`w-full h-full rounded-full ${work.color} blur-3xl`}></div>
                </div>

                {/* Content */}
                <div className="relative z-10">
                  <div className={`w-16 lg:w-20 h-16 lg:h-20 ${work.color} rounded-2xl flex items-center justify-center mx-auto mb-6 lg:mb-8 text-3xl lg:text-4xl transition-all group-hover:scale-110 group-hover:rotate-6 duration-500`}>
                    <i className={`fa-solid ${work.icon}`}></i>
                  </div>
                  <h3 className="text-lg lg:text-xl font-black text-gray-900 dark:text-white mb-3 uppercase tracking-tight group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">{work.title}</h3>
                  <p className="text-xs lg:text-sm text-gray-600 dark:text-gray-400 font-bold leading-relaxed mb-5 group-hover:text-gray-700 dark:group-hover:text-gray-300 transition-colors">{work.desc}</p>
                  
                  {/* Call-to-action link */}
                  <div className="inline-flex items-center gap-2 text-primary-600 dark:text-primary-400 text-xs font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-500">
                    <span>Explore</span>
                    <i className="fa-solid fa-arrow-right text-[10px]"></i>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Promise Section */}
      <section className="py-20 lg:py-32 bg-gradient-to-b from-slate-50 to-white dark:from-slate-900/50 dark:to-slate-900 backdrop-blur-3xl border-y border-pink-50 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-2 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-4">Why Choose ArtoNation</span>
            <h2 className="text-3xl lg:text-5xl font-black text-gray-900 dark:text-white mb-4 tracking-tighter uppercase">Our Creative Promise</h2>
            <p className="text-gray-600 dark:text-gray-400 font-bold max-w-2xl mx-auto text-sm lg:text-base">We don't just create art—we create experiences. Every commission is treated with the care and passion your OC deserves.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {[
              { 
                icon: 'fa-shield-heart', 
                color: 'text-pink-500', 
                title: 'Truly Safe Space', 
                desc: 'Judgment-free zone for all identities. Your OC, your vision, no compromises.',
                highlight: '100% Inclusive',
                blob: 'bg-pink-100 dark:bg-pink-900/30',
                stat: 'Anti-discrimination guaranteed'
              },
              { 
                icon: 'fa-bolt', 
                color: 'text-purple-500', 
                title: 'Lightning Fast', 
                desc: 'Initial sketches within 24 hours. Revisions? Done swiftly. Your time matters.',
                highlight: '<24H Sketches',
                blob: 'bg-purple-100 dark:bg-purple-900/30',
                stat: 'Industry-leading speed'
              },
              { 
                icon: 'fa-wand-magic-sparkles', 
                color: 'text-blue-500', 
                title: 'Studio Quality', 
                desc: '300 DPI, professional color theory, print-ready files. Archival quality guaranteed.',
                highlight: 'Print Ready',
                blob: 'bg-blue-100 dark:bg-blue-900/30',
                stat: 'Professional standard'
              },
              { 
                icon: 'fa-crown', 
                color: 'text-amber-500', 
                title: 'Artist-Loved', 
                desc: '500+ five-star commissions from verified clients. They keep coming back for more.',
                highlight: '⭐ Proven Record',
                blob: 'bg-amber-100 dark:bg-amber-900/30',
                stat: 'Trusted by the community'
              },
            ].map((feature, idx) => (
              <div 
                key={idx} 
                className="group relative bg-white dark:bg-slate-800/80 p-8 lg:p-10 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 flex flex-col border border-gray-100 dark:border-slate-700 hover:border-primary-300 dark:hover:border-primary-500/50 backdrop-blur-sm"
              >
                {/* Animated background blob */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl pointer-events-none">
                  <div className={`absolute -inset-px rounded-2xl ${feature.blob} blur-xl`}></div>
                </div>

                {/* Content */}
                <div className="relative z-10">
                  {/* Icon */}
                  <div className="mb-6 inline-block">
                    <div className={`w-14 h-14 lg:w-16 lg:h-16 rounded-xl ${feature.blob} flex items-center justify-center text-2xl lg:text-3xl group-hover:scale-110 transition-transform duration-500`}>
                      <i className={`fa-solid ${feature.icon} ${feature.color}`}></i>
                    </div>
                  </div>

                  {/* Highlight Badge */}
                  <div className="mb-3 inline-block">
                    <span className="text-[9px] font-black uppercase tracking-widest text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20 px-2.5 py-1 rounded-md">
                      {feature.highlight}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-lg lg:text-xl font-black text-gray-900 dark:text-white mb-3 tracking-tight">{feature.title}</h3>

                  {/* Description */}
                  <p className="text-xs lg:text-sm text-gray-600 dark:text-gray-300 font-medium leading-relaxed mb-4">{feature.desc}</p>

                  {/* Stat */}
                  <div className="pt-4 border-t border-gray-100 dark:border-slate-700">
                    <p className="text-[10px] text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest">{feature.stat}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Testimonials */}
      <section className="py-20 bg-white dark:bg-slate-900 transition-colors">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-center text-3xl lg:text-5xl font-black mb-4 uppercase tracking-tighter text-gray-900 dark:text-white">What Clients Say</h2>
            <p className="text-gray-500 dark:text-gray-400 font-bold text-sm lg:text-lg">Trusted by artists and furries worldwide</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: "Velocity Star",
                service: "Fursuit Commission",
                rating: 5,
                testimonial: "The attention to detail is unmatched. Archie captured my OC's personality perfectly in the design. Worth every penny!",
                avatar: "https://picsum.photos/seed/velocity/80/80",
                verified: true,
                date: "2 months ago"
              },
              {
                name: "Luna Nightshade",
                service: "Character Illustration",
                rating: 5,
                testimonial: "Professional, responsive, and incredibly talented. My character sheet turned out absolutely stunning. Highly recommend!",
                avatar: "https://picsum.photos/seed/luna/80/80",
                verified: true,
                date: "3 weeks ago"
              },
              {
                name: "Kai Rivers",
                service: "Full Body Artwork",
                rating: 5,
                testimonial: "Exceeded all expectations! The quality, communication, and timeline were perfect. Already planning my next commission.",
                avatar: "https://picsum.photos/seed/kai/80/80",
                verified: true,
                date: "1 week ago"
              }
            ].map((review, i) => (
              <div key={i} className="group bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800/50 dark:to-slate-900/50 p-6 sm:p-8 rounded-2xl border border-gray-200 dark:border-slate-700 hover:shadow-xl hover:border-primary-500/50 transition-all duration-500 flex flex-col animate-slide-up" style={{ animationDelay: `${i * 150}ms` }}>
                {/* Header with rating and badge */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex gap-0.5">
                    {[...Array(review.rating)].map((_, s) => (
                      <i key={s} className="fa-solid fa-star text-yellow-400 text-sm"></i>
                    ))}
                  </div>
                  {review.verified && (
                    <div className="flex items-center gap-1.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                      <i className="fa-solid fa-check text-xs"></i>
                      Verified
                    </div>
                  )}
                </div>

                {/* Service badge */}
                <div className="mb-4">
                  <span className="inline-block bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                    {review.service}
                  </span>
                </div>

                {/* Testimonial text */}
                <p className="text-gray-700 dark:text-gray-300 italic mb-6 font-medium text-sm lg:text-base flex-grow leading-relaxed">
                  "{review.testimonial}"
                </p>

                {/* Footer with client info and date */}
                <div className="border-t border-gray-200 dark:border-slate-700 pt-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img src={review.avatar} className="w-12 h-12 rounded-full border-2 border-primary-200 dark:border-primary-900 object-cover" alt={review.name} />
                    <div>
                      <p className="font-black text-gray-900 dark:text-white text-sm">{review.name}</p>
                      <p className="text-[10px] text-gray-500 dark:text-gray-400 font-bold">{review.date}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
