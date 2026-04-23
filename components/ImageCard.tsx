import React, { useState } from 'react';
import { ImagePreviewModal } from './ImagePreviewModal';

interface ImageCardProps {
  id: number;
  title: string;
  category: string;
  imageUrl: string;
}

export const ImageCard: React.FC<ImageCardProps> = ({
  id,
  title,
  category,
  imageUrl,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <div className="group relative bg-white dark:bg-slate-900 p-3 rounded-4xl shadow-lg hover:shadow-xl overflow-hidden hover:-translate-y-2 transition-all duration-300 border border-pink-50 dark:border-slate-800 h-full flex flex-col focus-within:ring-2 focus-within:ring-primary-500">
        <div className="relative w-full aspect-[3/4] rounded-[2rem] overflow-hidden bg-gray-100 dark:bg-slate-800 flex-shrink-0">
          <img
            src={imageUrl}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 cursor-pointer"
            onClick={() => setIsModalOpen(true)}
            loading="lazy"
          />
        </div>
        <div className="p-4 flex justify-between items-center mt-auto">
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-gray-900 dark:text-white text-sm truncate">{title}</h3>
            <p className="text-xs text-gray-400 font-medium truncate">{category}</p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="w-10 h-10 rounded-full bg-pink-50 dark:bg-slate-800 text-primary-500 flex items-center justify-center hover:bg-primary-500 hover:text-white transition-colors active:scale-95 flex-shrink-0 ml-2 focus:ring-2 focus:ring-primary-500"
            aria-label={`Preview ${title}`}
          >
            <i className="fa-solid fa-eye"></i>
          </button>
        </div>
      </div>

      {/* Image Preview Modal */}
      <ImagePreviewModal
        isOpen={isModalOpen}
        imageUrl={imageUrl}
        imageTitle={title}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
};
