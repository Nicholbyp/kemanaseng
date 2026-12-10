
'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function DetailGallery({
  images,
  name,
}: {
  images: string[];
  name: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  const totalImages = images.length;

  function previousImage() {
    setActiveIndex((current) =>
      current === 0 ? totalImages - 1 : current - 1
    );
  }

  function nextImage() {
    setActiveIndex((current) =>
      current === totalImages - 1 ? 0 : current + 1
    );
  }

  if (totalImages === 0) return null;

  return (
    <div className="detail-gallery">
      <img
        src={images[activeIndex]}
        alt={`${name} - photo ${activeIndex + 1}`}
        className="detail-image"
      />

      {totalImages > 1 && (
        <>
          <button
            type="button"
            className="gallery-arrow gallery-prev"
            onClick={previousImage}
            aria-label="Previous photo"
          >
            <ChevronLeft size={21} />
          </button>

          <button
            type="button"
            className="gallery-arrow gallery-next"
            onClick={nextImage}
            aria-label="Next photo"
          >
            <ChevronRight size={21} />
          </button>

          <div className="gallery-indicators">
            {images.map((_, index) => (
              <button
                key={index}
                type="button"
                className={`gallery-dot ${
                  activeIndex === index ? 'active' : ''
                }`}
                onClick={() => setActiveIndex(index)}
                aria-label={`Go to photo ${index + 1}`}
              />
            ))}
          </div>

          <span className="gallery-counter">
            {activeIndex + 1} / {totalImages}
          </span>
        </>
      )}
    </div>
  );
}
