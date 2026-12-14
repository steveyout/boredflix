import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, ChevronDown, ChevronLeft, ChevronRight, Server } from 'lucide-react';
import { img, slugify, tmdb, type Media, type MediaType } from '../lib/tmdb';
import { useAsync } from '../lib/hooks';
import { actions, toItem } from '../lib/store';
import { track } from '../lib/analytics';
import { getBrand } from '../lib/brand';
import { useSeo } from '../lib/seo';

interface Video { key: string; site: string; type: string; name: string }
interface Source { key: string; type: string; name: string; url: string }
interface D extends Media { videos: { results: Video[] }; number_of_seasons?: number; seasons?: { season_number: number; episode_count: number }[] }

const PLAYER_THEME = 'fcd34d';

/**
 * Player chrome. Primary source is CinemaOS themed to BoredFlix's amber accent,
 * with TMDB official YouTube trailers/teasers/clips as additional server options.
 */
export default function Watch({ type }: { type: MediaType }) {
  const { id = '', season = '1', episode = '1' } = useParams();
  const nav = useNavigate();
  const s = Number(season);
  const e = Number(episode);
  const { data: d } = useAsync(() => tmdb<D>(`/${type}/${id}`, { append_to_response: 'videos' }), [type, id]);
  const [srcIdx, setSrcIdx] = useState(0);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const sources = useMemo<Source[]>(() => {
    const list: Source[] = [];
    if (id) {
      const url =
        type === 'movie'
          ? `https://cinemaos.tech/player/${id}?theme=${PLAYER_THEME}`
          : `https://cinemaos.tech/player/${id}/${s}/${e}?theme=${PLAYER_THEME}`;
      list.push({
        key: `cinemaos-${type}-${id}-${s}-${e}`,
        type: 'Server',
        name: 'CinemaOS',
        url,
      });
    }
    const vids = (d?.videos.results ?? []).filter((v) => v.site === 'YouTube');
    const rank = (v: Video) => ['Trailer', 'Teaser', 'Clip', 'Featurette'].indexOf(v.type);
    const ytSources = vids
      .sort((a, b) => (rank(a) === -1 ? 9 : rank(a)) - (rank(b) === -1 ? 9 : rank(b)))
      .slice(0, 8)
      .map((v) => ({
        key: v.key,
        type: v.type,
        name: v.name,
        url: `https://www.youtube-nocookie.com/embed/${v.key}?autoplay=1&rel=0&modestbranding=1`,
      }));
    return [...list, ...ytSources];
  }, [d, type, id, s, e]);

  useEffect(() => {
    setSrcIdx(0);
  }, [type, id, s, e]);

  useEffect(() => {
    if (!d) return;
    actions.trackProgress({ ...toItem(d, type), season: type === 'tv' ? s : undefined, episode: type === 'tv' ? e : undefined });
    track('playback_start', {
      content_type: type,
      tmdb_id: d.id,
      title: d.title ?? d.name,
      ...(type === 'tv' ? { season: s, episode: e } : {}),
    });
  }, [d, type, s, e]);

  useEffect(() => {
    if (!menu) return;
    const close = (ev: PointerEvent) => !menuRef.current?.contains(ev.target as Node) && setMenu(false);
    const esc = (ev: KeyboardEvent) => ev.key === 'Escape' && setMenu(false);
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [menu]);

  const title = d ? d.title ?? d.name ?? '' : '';
  const brand = getBrand();
  const watchPath = type === 'movie' ? `/watch/movie/${id}` : `/watch/tv/${id}/${s}/${e}`;
  useSeo({
    title: title
      ? `Watch ${title}${type === 'tv' ? ` S${s}E${e}` : ''} – ${brand.name}`
      : `Watch – ${brand.name}`,
    description: d?.overview
      ? d.overview.slice(0, 155)
      : `Stream ${title || 'movies and TV shows'} online in HD on ${brand.name}.`,
    path: watchPath,
    image: d?.backdrop_path ? img(d.backdrop_path, 'w1280') : d?.poster_path ? img(d.poster_path, 'w780') : undefined,
  });
  const src = sources[srcIdx];
  const epCount = d?.seasons?.find((x) => x.season_number === s)?.episode_count ?? 0;

  return (
    <div className="v3-root relative h-screen w-full overflow-hidden bg-black text-white">
      {d?.backdrop_path && !src && <img src={img(d.backdrop_path, 'original')} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />}

      {src ? (
        <iframe
          key={src.url}
          title={title ? `${title} – ${src.name}` : src.name}
          src={src.url}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center">
          {d ? (
            <p className="text-sm text-white/60">No playable sources for this title.</p>
          ) : (
            <span className="h-12 w-12 animate-spin rounded-full border-4 border-amber-300/25 border-t-amber-300" aria-label="Loading" />
          )}
        </div>
      )}

      {/* Top chrome */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between bg-gradient-to-b from-black/80 to-transparent px-4 pt-4 pb-10 md:px-8">
        <button
          type="button"
          onClick={() => (window.history.length > 1 ? nav(-1) : nav('/'))}
          className="pointer-events-auto flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition hover:bg-white/10"
        >
          <ArrowLeft className="h-5 w-5" /> Back
        </button>

        {d && (
          <Link to={`/${type}/${d.id}/${slugify(title)}`} className="pointer-events-auto absolute left-1/2 -translate-x-1/2 text-center">
            <p className="text-sm font-bold hover:underline md:text-base">{title}</p>
            {type === 'tv' && <p className="text-xs text-white/60">Season {s} · Episode {e}</p>}
          </Link>
        )}

        <div ref={menuRef} className="pointer-events-auto relative flex items-center gap-2">
          {type === 'tv' && d && (
            <>
              <EpButton disabled={e <= 1} to={`/watch/tv/${id}/${s}/${e - 1}`} label="Previous episode" icon={ChevronLeft} />
              <EpButton disabled={!epCount || e >= epCount} to={`/watch/tv/${id}/${s}/${e + 1}`} label="Next episode" icon={ChevronRight} />
            </>
          )}
          <button
            type="button"
            aria-expanded={menu}
            onClick={() => setMenu((m) => !m)}
            className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur-xl transition hover:bg-white/20"
          >
            <Server className="h-4 w-4" /> Servers <ChevronDown className="h-4 w-4 text-white/60" />
          </button>
          {menu && (
            <ul className="absolute top-full right-0 mt-2 w-64 rounded-2xl border border-white/[0.09] bg-[#15171c]/90 p-1.5 shadow-2xl backdrop-blur-2xl">
              {sources.length === 0 && <li className="px-3 py-2 text-sm text-white/60">No sources</li>}
              {sources.map((v, k) => (
                <li key={v.key}>
                  <button
                    type="button"
                    onClick={() => {
                      setSrcIdx(k);
                      setMenu(false);
                      track('playback_source_change', { content_type: type, tmdb_id: Number(id), source: v.name, source_type: v.type });
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm hover:bg-white/[0.08]"
                  >
                    <span className="line-clamp-1">
                      <span className="text-white/50">{v.type} · </span>
                      {v.name}
                    </span>
                    {k === srcIdx && <Check className="h-4 w-4 shrink-0 text-amber-300" />}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function EpButton({ disabled, to, label, icon: Icon }: { disabled: boolean; to: string; label: string; icon: typeof ChevronLeft }) {
  if (disabled)
    return (
      <span aria-disabled className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-white/30">
        <Icon className="h-4 w-4" />
      </span>
    );
  return (
    <Link to={to} aria-label={label} className="grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-white/10 backdrop-blur-xl transition hover:bg-white/20">
      <Icon className="h-4 w-4" />
    </Link>
  );
}
