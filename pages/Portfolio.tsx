
import React, { useState, useContext } from 'react';
import { ImageCard } from '../components/ImageCard';
import { portfolioItems } from '../data/portfolioData';
import { QuoteModalContext } from '../App';

const Portfolio: React.FC = () => {
  const categories = ['All', 'Furry art', 'Anime art', 'Character Commission', 'Headshots', 'Hazbin Hotel', 'Animation', 'Fur suit', 'Comic Art', '3D Rigging', 'Twitch Emotes'];
  const [activeTab, setActiveTab] = useState('All');
  const quoteModalContext = useContext(QuoteModalContext);

  const galleryItems = portfolioItems;

  const filteredItems = activeTab === 'All'
    ? galleryItems
    : galleryItems.filter(item => item.category === activeTab);

  return (
    <div className="py-20 bg-background dark:bg-slate-950 min-h-screen transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-4 dark:text-white">Our Portfolio</h1>
          <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto font-medium text-lg">
            Explore a selection of our favorite commissions and personal projects.
          </p>
        </header>

        {/* Filter Tabs */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveTab(cat)}
              className={`px-5 sm:px-8 py-2.5 sm:py-3 rounded-full font-bold transition-all active:scale-95 ${
                activeTab === cat
                  ? 'bg-primary-500 text-white shadow-lg shadow-pink-500/30'
                  : 'bg-white dark:bg-slate-800 text-gray-500 dark:text-gray-400 hover:text-primary-500 border border-transparent hover:border-primary-300 dark:hover:border-primary-500/50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredItems.map(item => (
            <ImageCard
              key={item.id}
              id={item.id}
              title={item.title}
              category={item.category}
              imageUrl={item.img}
            />
          ))}
        </div>

        <div className="mt-20 text-center">
          <p className="text-gray-400 dark:text-gray-500 font-medium mb-8 italic">Want something similar for yourself?</p>
          <button
            onClick={() => {
              if (quoteModalContext) {
                quoteModalContext.openQuoteModal();
              } else {
                console.error('QuoteModalContext not available');
              }
            }}
            className="inline-block bg-primary-500 text-white font-bold py-4 px-10 rounded-full shadow-lg hover:bg-primary-600 transition-all hover:scale-105 cursor-pointer"
          >
            Request Custom Quote
          </button>
        </div>
      </div>
    </div>
  );
};

export default Portfolio;
