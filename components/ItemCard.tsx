
import Link from 'next/link';
import { Item, average } from '@/lib/data';

export default function ItemCard({ item }: { item: Item }) {
  const avg = average(item.nicholRating, item.shilviaRating);

  return (
    <Link href={`/item/${item.slug}`} className="item-card">
      <div className="item-photo">
        <img src={item.image} alt={item.name} />

        {avg !== null && (
          <div className="avg">
            <strong>{avg.toFixed(1)}/10</strong>
          </div>
        )}
      </div>

      <div className="item-info">
        <h3>{item.name}</h3>

        <p className="ratings">
          {item.nicholRating !== null && (
            <>Nichol {item.nicholRating}/10</>
          )}

          {item.nicholRating !== null &&
            item.shilviaRating !== null && <span> · </span>}

          {item.shilviaRating !== null && (
            <>Shilvia {item.shilviaRating}/10</>
          )}
        </p>

        <p className="price">{item.price || item.category}</p>
      </div>
    </Link>
  );
}
