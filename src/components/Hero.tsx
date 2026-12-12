import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, Check, Info, Play, Plus, Star } from 'lucide-react';
import { detailHref, genres, img, logoFor, titleOf, typeOf, watchHref, yearOf, type Media, type MediaType } from '../lib/tmdb';
import { paletteFromImage, setPalette } from '../lib/hooks';
import { actions, toItem, useStore } from '../lib/store';
import GenreIcon from './GenreIcon';

interface Props {
  items: Media[];
  type?: MediaType;
  compact?: boolean; // catalog pages: shorter + no overview
}

export default function Hero({ items, type, compact }: Props) {
  const slides = items.filter((m) => m.backdrop_path).slice(0, 8);
  const [i, setI] = useState(0);
  const [logos, setLogos] = useState<Record<number, string | null>>({});
  const [gmap, setGmap] = useState<Record<number, string>>({});
  const imageLogos = useStore((s) => s.settings.imageLogos);
  const nav = useNavigate();

  useEffect(() => {
    genres().then(setGmap);
  }, []);
  useEffect(() => {
    setI(0);
    slides.forEach((m) =>
      logoFor(typeOf(m, type), m.id).then((l) => setLogos((p) => ({ ...p, [m.id]: l }))),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);
  useEffect(() => {
    if (slides.length < 2) return;
    const t = setTimeout(() => setI((x) => (x + 1) % slides.length), 8000);
    return () => clearTimeout(t);
  }, [i, slides.length]);

  const cur = slides[i];
  useEffect(() => {
    if (cur) paletteFromImage(img(cur.backdrop_path, 'w300')).then(setPalette);
  }, [cur]);

  const saved = useStore(actions.isSaved(cur?.id ?? 0, cur ? typeOf(cur, type) : 'movie'));

  if (!cur) return <div className={compact ? 'h-[62vh] min-h-[460px]' : 'h-[86vh] min-h-[560px] max-h-[940px]'} />;

  const t = typeOf(cur, type);
  const genre = cur.genre_ids?.[0];
  const logo = logos[cur.id];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured"
      className={`relative w-full overflow-hidden ${compact ? 'h-[62vh] min-h-[460px] max-h-[640px]' : 'h-[86vh] min-h-[560px] max-h-[940px]'}`}
    >
      {slides.map((m, k) => (
        <div
          key={m.id}
          aria-hidden={k !== i}
          className={`v3-hero-mask absolute inset-y-0 right-0 w-full transition-opacity duration-1000 md:w-[82%] ${k === i ? 'opacity-100' : 'opacity-0'}`}
        >
          <img
            src={img(m.backdrop_path, 'w1280')}
            alt=""
            className="h-full w-full object-cover object-[center_25%]"
            {...(k === 0 ? { fetchPriority: 'high' as const } : { fetchPriority: 'low' as const, loading: 'lazy' as const })}
          />
        </div>
      ))}

      <div key={cur.id} className={`v3-gutter v3-fade absolute inset-x-0 z-10 ${compact ? 'bottom-[30%]' : 'bottom-[18%]'}`}>
        <div className="max-w-[640px]">
          <Link to={detailHref(cur, t)} className="block">
            {imageLogos && logo ? (
              <img
                src={logo}
                alt={titleOf(cur)}
                className="max-h-[90px] max-w-[78%] object-contain object-left drop-shadow-[0_4px_24px_rgba(0,0,0,0.5)] md:max-h-[150px] md:max-w-[520px]"
              />
            ) : (
              <h2 className="v3-display text-4xl font-extrabold tracking-tight drop-shadow-[0_4px_24px_rgba(0,0,0,0.5)] md:text-6xl">{titleOf(cur)}</h2>
            )}
          </Link>

          <div className="mt-5 flex flex-wrap items-center gap-2 text-[15px] font-semibold text-white/95">
            <span className="flex items-center gap-1.5">
              <Star className="h-4 w-4 fill-white" /> {cur.vote_average.toFixed(1)}
            </span>
            <span className="text-white/40">·</span>
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" /> {yearOf(cur)}
            </span>
            {genre && gmap[genre] && (
              <>
                <span className="text-white/40">·</span>
                <span className="flex items-center gap-1.5">
                  <GenreIcon name={gmap[genre]} className="h-4 w-4" /> {gmap[genre]}
                </span>
              </>
            )}
          </div>

          {!compact && (
            <p className="mt-3 line-clamp-2 max-w-[520px] text-[13px] leading-relaxed text-white/75 md:text-sm">{cur.overview}</p>
          )}

          <div className="mt-5 flex items-center gap-3">
            <Link
              to={watchHref(cur.id, t)}
              className="flex items-center gap-2 rounded-full bg-white px-7 py-3 text-base font-semibold text-black shadow-[0_8px_30px_rgba(255,255,255,0.18)] transition hover:bg-white/90"
            >
              <Play className="h-5 w-5 fill-black" /> Play
            </Link>
            <div className="flex items-center rounded-full border border-white/15 bg-white/10 backdrop-blur-xl">
              <button
                type="button"
                aria-label={saved ? 'Remove from My List' : 'Add to My List'}
                aria-pressed={saved}
                onClick={() => actions.toggleSaved(toItem(cur, t))}
                className="grid h-12 w-14 place-items-center rounded-l-full transition hover:bg-white/10"
              >
                {saved ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
              </button>
              <span className="h-6 w-px bg-white/20" />
              <button
                type="button"
                aria-label="More info"
                onClick={() => nav(detailHref(cur, t))}
                className="grid h-12 w-14 place-items-center rounded-r-full transition hover:bg-white/10"
              >
                <Info className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {slides.length > 1 && (
        <div className={`v3-gutter absolute right-0 z-10 hidden items-center gap-2 md:flex ${compact ? 'bottom-[32%]' : 'bottom-[24%]'}`}>
          {slides.map((m, k) => (
            <button
              key={m.id}
              type="button"
              aria-label={`Go to slide ${k + 1}`}
              aria-current={k === i}
              onClick={() => setI(k)}
              className={`relative h-2 overflow-hidden rounded-full transition-all duration-500 ${k === i ? 'w-8 bg-white/30' : 'w-2 bg-white/45 hover:bg-white/70'}`}
            >
              {k === i && <span key={`${m.id}-${i}`} className="v3-dot-fill absolute inset-0 rounded-full bg-white" />}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
