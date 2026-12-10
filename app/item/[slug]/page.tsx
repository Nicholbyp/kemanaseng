
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Header from '@/components/Header';
import DetailGallery from '@/components/DetailGallery';
import { average } from '@/lib/data';
import { supabase } from '@/lib/supabase';

type Item = {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string | null;
  notes: string | null;
  price: string | null;
  place_type: string | null;
  location_url: string | null;
  nichol_rating: number | null;
  shilvia_rating: number | null;
};

export default function Detail() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const [item, setItem] = useState<Item | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchItem() {
      setLoading(true);

      const { data, error } = await supabase
        .from('items')
        .select('*')
        .eq('slug', slug)
        .eq('published', true)
        .maybeSingle();

      if (error) {
        console.error('Gagal mengambil detail item:', error);
        setItem(null);
        setLoading(false);
        return;
      }

      if (!data) {
        setItem(null);
        setLoading(false);
        return;
      }

      setItem(data);

      const { data: photoData, error: photoError } = await supabase
        .from('item_photos')
        .select('image_url, sort_order')
        .eq('item_id', data.id)
        .order('sort_order', { ascending: true });

      if (photoError) {
        console.error('Gagal mengambil foto:', photoError);
      }

      setPhotos(photoData?.map((photo) => photo.image_url) || []);
      setLoading(false);
    }

    if (slug) {
      fetchItem();
    }
  }, [slug]);

  if (loading) {
    return (
      <main>
        <section className="top-section">
          <Header />
        </section>
        <section className="wrap detail-not-found">
          <p>Loading item...</p>
        </section>
      </main>
    );
  }

  if (!item) {
    return (
      <main>
        <section className="top-section">
          <Header />
        </section>
        <section className="wrap detail-not-found">
          <h1>Item not found</h1>
          <Link href="/">Back to collection</Link>
        </section>
      </main>
    );
  }

  const avg = average(item.nichol_rating, item.shilvia_rating);

  const fallbackImage =
    'https://images.unsplash.com/photo-1547592180-85f173990554?w=1000';

 const galleryImages = photos.length > 0 ? photos : [fallbackImage];

  return (
    <main className="detail-page">
      <section className="top-section">
        <Header />
      </section>

      <article className="wrap detail-layout">
        <Link href="/" className="detail-back">
          <span>←</span> Back to collection
        </Link>

        <div className="detail-content">
          <DetailGallery images={galleryImages} name={item.name} />

          <div className="detail-heading">
            <p className="detail-category">{item.category}</p>
            <h1>{item.name}</h1>
          </div>

          <section className="detail-info-card">
            <div className="detail-info-label">
              {item.category === 'Places' ? 'PLACE TYPE' : 'PRICE'}
            </div>

            <strong>
              {item.category === 'Places'
                ? item.place_type || 'Place to visit'
                : item.price || 'Price not added yet'}
            </strong>
          </section>

          <section className="detail-section">
            <h2>Our Story</h2>
            <p className="detail-body">
              {item.description || 'No story added yet.'}
            </p>
          </section>

          <section className="detail-section detail-notes">
            <h2>Our Notes</h2>
            <p className="detail-body">
              {item.notes || 'No notes added yet.'}
            </p>
          </section>

          <section className="detail-section">
            <h2>Our Ratings</h2>

            <div className="detail-rating-list">
              <div className="detail-rating-row">
                <span>Nichol</span>
                <strong>
                  {item.nichol_rating !== null
                    ? `${item.nichol_rating}/10`
                    : 'Not rated yet'}
                </strong>
              </div>

              <div className="detail-rating-row">
                <span>Shilvia</span>
                <strong>
                  {item.shilvia_rating !== null
                    ? `${item.shilvia_rating}/10`
                    : 'Not rated yet'}
                </strong>
              </div>

              <div className="detail-rating-row detail-rating-total">
                <span>Average rating</span>
                <strong>
                  {avg !== null ? `${avg.toFixed(1)}/10` : '—'}
                </strong>
              </div>
            </div>
          </section>
        </div>
      </article>

      <nav className="detail-bottom-nav">
        {item.location_url ? (
          <a
            href={item.location_url}
            target="_blank"
            rel="noreferrer"
            className="detail-map-button"
          >
            <span>Open in Maps</span>
            <span>↗</span>
          </a>
        ) : (
          <span className="detail-map-unavailable">
            Maps not added
          </span>
        )}
      </nav>
    </main>
  );
}
