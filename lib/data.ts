
export type Item = {
  slug: string;
  name: string;
  category: 'Food' | 'Drinks' | 'Places';
  image: string;
  description: string;
  price?: string;
  nicholRating: number | null;
  shilviaRating: number | null;
  locationUrl?: string;
  published: boolean;
};

export const initialItems: Item[] = [
  {
    slug: 'cupleking-berburu',
    name: 'Cupleking Berburu',
    category: 'Food',
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=1000',
    description: 'A little food stop worth remembering. Tambahkan cerita kalian di sini.',
    price: 'Rp25.000',
    nicholRating: 8,
    shilviaRating: 9,
    locationUrl: 'https://maps.google.com/?q=cupleking+berburu',
    published: true,
  },
  {
    slug: 'coffee-and-chill',
    name: 'Coffee & Chill',
    category: 'Drinks',
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=1000',
    description: 'A cozy coffee break together.',
    price: 'Rp22.000',
    nicholRating: 8.5,
    shilviaRating: 8,
    locationUrl: '',
    published: true,
  },
  {
    slug: 'a-cozy-place',
    name: 'A Cozy Place',
    category: 'Places',
    image: 'https://images.unsplash.com/photo-1445116572660-236099ec97a0?w=1000',
    description: 'A place to slow down and enjoy the moment.',
    price: '',
    nicholRating: 9,
    shilviaRating: 9.5,
    locationUrl: '',
    published: true,
  },
];

export const average = (
  nicholRating: number | null,
  shilviaRating: number | null
): number | null => {
  if (nicholRating === null || shilviaRating === null) {
    return null;
  }

  return Math.round(((nicholRating + shilviaRating) / 2) * 10) / 10;
};
