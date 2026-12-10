
'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function DetailGallery({
  image,
  name,
}: {
  image: string;
  name: string;
}) {
  // Dua slide sementara untuk melihat cara kerja galeri.
  // Nanti bisa diganti dengan daftar foto asli.
  const images = [image, image];

  const [activeIndex, setActiveIndex] = useState(0);

  function previousImage() {
    setActiveIndex((current) =>
      current === 0 ? images.length - 1 : current - 1
    );
  }

  function nextImage() {
    setActiveIndex((current) =>
      current === images.length - 1 ? 0 : current + 1
    );
  }

  return (
    <div className="detail-gallery">
      <img
        src={images[activeIndex]}
        alt={`${name} - photo ${activeIndex + 1}`}
        className="detail-image"
      />

      {images.length > 1 && (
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
            {activeIndex + 1} / {images.length}
          </span>
        </>
      )}
    </div>
  );
}
