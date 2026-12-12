import { Link } from 'react-router-dom';
import { Play, Star } from 'lucide-react';
import { detailHref, img, titleOf, typeOf, watchHref, yearOf, type Media, type MediaType } from '../lib/tmdb';

export default function PosterCard({ m, type, className = '' }: { m: Media; type?: MediaType; className?: string }) {
  const t = typeOf(m, type);
  return (
    <div
      className={`group/poster relative aspect-[2/3] shrink-0 overflow-hidden rounded-xl bg-white/[0.04] shadow-xl shadow-black/40 transition duration-300 ease-out hover:-translate-y-1 hover:scale-[1.035] hover:shadow-black/60 focus-within:-translate-y-1 focus-within:scale-[1.035] ${className}`}
    >
      <Link to={detailHref(m, t)} className="absolute inset-0" aria-label={titleOf(m)}>
        {m.poster_path ? (
          <img src={img(m.poster_path, 'w342')} alt="" loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full w-full place-items-center p-3 text-center text-sm font-semibold text-white/60">{titleOf(m)}</div>
        )}
      </Link>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-black/55 p-3 text-center opacity-0 transition duration-300 group-hover/poster:opacity-100 group-focus-within/poster:opacity-100">
        <Link
          to={watchHref(m.id, t)}
          aria-label={`Play ${titleOf(m)}`}
          className="pointer-events-auto grid h-14 w-14 place-items-center rounded-full bg-white text-black shadow-lg transition hover:scale-105"
        >
          <Play className="ml-0.5 h-6 w-6 fill-black" />
        </Link>
        <p className="mt-3 line-clamp-2 text-[15px] font-bold leading-tight">{titleOf(m)}</p>
        <p className="mt-1 flex items-center gap-1.5 text-[13px] font-medium text-white/85">
          {yearOf(m)}
          <span className="flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {m.vote_average.toFixed(1)}
          </span>
        </p>
      </div>
    </div>
  );
}
