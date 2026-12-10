
'use client';

import { useEffect, useMemo, useState } from 'react';
import Header from '@/components/Header';
import ItemCard from '@/components/ItemCard';
import { initialItems, type Item } from '@/lib/data';
import { useTheme } from '@/components/ThemeProvider';
import { supabase } from '@/lib/supabase';

const categories = ['All', 'Food', 'Drinks', 'Places'] as const;

export default function Home() {
  const [cat, setCat] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [itemsData, setItemsData] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const { language } = useTheme();
  const isID = language === 'id';

  useEffect(() => {
    async function fetchItems() {
      setLoading(true);
      setLoadError(false);

      const { data: databaseItems, error: itemsError } = await supabase
        .from('items')
        .select('*')
        .eq('published', true)
        .order('created_at', { ascending: false });

      if (itemsError) {
        console.error('Gagal mengambil items:', itemsError);
        setLoadError(true);
        setLoading(false);
        return;
      }

      if (!databaseItems || databaseItems.length === 0) {
        setItemsData([]);
        setLoading(false);
        return;
      }

      const itemIds = databaseItems.map((item) => item.id);

      const { data: photos, error: photosError } = await supabase
        .from('item_photos')
        .select('item_id, image_url, sort_order')
        .in('item_id', itemIds)
        .order('sort_order', { ascending: true });

      if (photosError) {
        console.error('Gagal mengambil foto:', photosError);
      }

      const mappedItems: Item[] = databaseItems.map((item) => {
        const itemPhoto = photos?.find(
          (photo) => photo.item_id === item.id
        );

        const fallbackImage =
          initialItems.find((initial) => initial.category === item.category)
            ?.image || initialItems[0].image;

        return {
          slug: item.slug,
          name: item.name,
          category: item.category as Item['category'],
          image: itemPhoto?.image_url || fallbackImage,
          description: item.description || '',
          price: item.price || '',
          nicholRating: item.nichol_rating,
          shilviaRating: item.shilvia_rating,
          locationUrl: item.location_url || '',
          published: item.published,
        };
      });

      setItemsData(mappedItems);
      setLoading(false);
    }

    fetchItems();
  }, []);

  const greeting = () => {
    const hour = new Date().getHours();

    if (isID) {
      if (hour < 11) return 'Selamat pagi,';
      if (hour < 15) return 'Selamat siang,';
      if (hour < 19) return 'Selamat sore,';
      return 'Selamat malam,';
    }

    if (hour < 11) return 'Good morning,';
    if (hour < 15) return 'Good afternoon,';
    if (hour < 19) return 'Good evening,';
    return 'Good night,';
  };

  const categoryName = (category: string) => {
    if (!isID) return category;

    const translations: Record<string, string> = {
      All: 'Semua',
      Food: 'Makanan',
      Drinks: 'Minuman',
      Places: 'Tempat',
    };

    return translations[category] || category;
  };

  const items = useMemo(
    () =>
      itemsData.filter(
        (item) =>
          (cat === 'All' || item.category === cat) &&
          item.name.toLowerCase().includes(query.toLowerCase())
      ),
    [itemsData, cat, query]
  );

  return (
    <main>
      <section className="top-section">
        <Header />

        <div className="wrap hero">
          <p className="eyebrow">{greeting()}</p>

          <h1>
            {isID ? (
              <>mau ke mana<br />hari ini?</>
            ) : (
              <>what would you like<br />to explore?</>
            )}
          </h1>

          <input
            className="search"
            type="search"
            placeholder={
              isID
                ? 'Cari makanan, minuman, tempat...'
                : 'Search food, drinks, places...'
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </section>

      <section className="wrap catalog">
        <div className="section-head">
          <div>
            <p className="eyebrow">
              {isID ? 'Jelajahi' : 'Explore'}
            </p>
            <h2>{isID ? 'Kategori' : 'Category'}</h2>
          </div>

          <a href="#categories">
            {isID ? 'Lihat semua' : 'See all'}
          </a>
        </div>

        <nav className="category-row" id="categories">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setCat(category)}
              className={cat === category ? 'active' : ''}
            >
              {categoryName(category)}
            </button>
          ))}
        </nav>

        <div className="section-head results-head">
          <h2>
            {cat === 'All'
              ? isID
                ? 'Temuan kecil kami'
                : 'Our little finds'
              : categoryName(cat)}
          </h2>

          <span>
            {items.length} {isID ? 'item' : 'items'}
          </span>
        </div>

        {loading ? (
          <p className="empty-state">
            {isID ? 'Memuat koleksi...' : 'Loading collection...'}
          </p>
        ) : loadError ? (
          <p className="empty-state">
            {isID
              ? 'Gagal memuat koleksi. Coba muat ulang halaman.'
              : 'Could not load the collection. Please refresh the page.'}
          </p>
        ) : items.length > 0 ? (
          <div className="item-grid">
            {items.map((item) => (
              <ItemCard key={item.slug} item={item} />
            ))}
          </div>
        ) : (
          <p className="empty-state">
            {isID
              ? 'Belum ada yang ditemukan.'
              : 'Nothing found here yet.'}
          </p>
        )}
      </section>

      <footer className="footer">
        {isID
          ? 'Kumpulan cerita kecil dari kami'
          : 'A little collection by us'}{' '}
        <span>♡</span>
      </footer>
    </main>
  );
}
