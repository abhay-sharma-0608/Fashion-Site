import { Star } from 'lucide-react';

export default function Stars({ rating = 0, size = 16 }) {
  return (
    <span className="stars" role="img" aria-label={`${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map(i => <Star key={i} size={size} fill={i <= Math.round(rating) ? 'currentColor' : 'none'}/>)}
    </span>
  );
}
