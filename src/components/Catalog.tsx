import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUp, Dices } from 'lucide-react';
import { detailHref, tmdb, type Media, type MediaType, type Paged } from '../lib/tmdb';
import Dropdown from './Dropdown';
import PosterCard from './PosterCard';

export interface Filters {
  genre: string;
  year: string;
  sort: string;
  rating: string;
  votes: string;
}
export const DEFAULT_FILTERS: Filters = { genre: '', year: '', sort: 'popularity.desc', rating: '', votes: '' };

const SORTS = (type: MediaType) => [
  { value: 'popularity.desc', label: 'Popular' },
  { value: 'vote_average.desc', label: 'Top Rated' },
  { value: type === 'movie' ? 'primary_release_date.desc' : 'first_air_date.desc', label: 'Newest' },
  { value: type === 'movie' ? 'primary_release_date.asc' : 'first_air_date.asc', label: 'Oldest' },
  { value: 'vote_count.desc', label: 'Most Voted' },
  { value: type === 'movie' ? 'revenue.desc' : 'name.asc', label: type === 'movie' ? 'Box Office' : 'A–Z' },
];
const RATINGS = [{ value: '', label: 'Any rating' }, ...[9, 8, 7, 6, 5].map((r) => ({ value: String(r), label: `${r}+ ★` }))];
const VOTES = [{ value: '', label: 'Any votes' }, ...[100, 500, 1000, 5000, 10000].map((v) => ({ value: String(v), label: `${v.toLocaleString()}+` }))];
const thisYear = new Date().getFullYear();
const YEARS = [{ value: '', label: 'Any year' }, ...Array.from({ length: 60 }, (_, i) => ({ value: String(thisYear - i), label: String(thisYear - i) }))];

function buildParams(type: MediaType, f: Filters, extra: Record<string, string | number>) {
  const p: Record<string, string | number | undefined> = { sort_by: f.sort, with_genres: f.genre || undefined, ...extra };
  if (f.year) p[type === 'movie' ? 'primary_release_year' : 'first_air_date_year'] = f.year;
  if (f.rating) p['vote_average.gte'] = f.rating;
  // Keep "Top Rated" meaningful
  p['vote_count.gte'] = f.votes || (f.sort.startsWith('vote_average') ? 200 : undefined);
  if (f.sort.includes('date.desc')) p[type === 'movie' ? 'primary_release_date.lte' : 'first_air_date.lte'] = new Date().toISOString().slice(0, 10);
  return p;
}

export function FilterBar({
  type,
  filters,
  setFilters,
  extra = {},
}: {
  type: MediaType;
  filters: Filters;
  setFilters: (f: Filters) => void;
  extra?: Record<string, string | number>;
}) {
  const nav = useNavigate();
  const [genres, setGenres] = useState<{ value: string; label: string }[]>([]);
  useEffect(() => {
    tmdb<{ genres: { id: number; name: string }[] }>(`/genre/${type}/list`).then((r) =>
      setGenres([{ value: '', label: 'All genres' }, ...r.genres.map((g) => ({ value: String(g.id), label: g.name }))]),
    );
  }, [type]);

  const surprise = async () => {
    const page = 1 + Math.floor(Math.random() * 10);
    const r = await tmdb<Paged<Media>>(`/discover/${type}`, buildParams(type, filters, { ...extra, page }));
    const m = r.results[Math.floor(Math.random() * r.results.length)];
    if (m) nav(detailHref(m, type));
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <button
        type="button"
        onClick={surprise}
        className="flex items-center gap-2 rounded-full border border-amber-300/40 bg-amber-300/10 px-3.5 py-2 text-[13px] font-semibold text-amber-200 transition hover:bg-amber-300/20"
      >
        <Dices className="h-4 w-4" /> Surprise me
      </button>
      <div className="flex flex-wrap items-center gap-2">
        <Dropdown label="Genre" value={filters.genre} options={genres} onChange={(genre) => setFilters({ ...filters, genre })} />
        <Dropdown label="Year" value={filters.year} options={YEARS} onChange={(year) => setFilters({ ...filters, year })} />
        <Dropdown label="Sort" value={filters.sort} options={SORTS(type)} onChange={(sort) => setFilters({ ...filters, sort })} dot />
        <Dropdown label="Rating" value={filters.rating} options={RATINGS} onChange={(rating) => setFilters({ ...filters, rating })} />
        <Dropdown label="Votes" value={filters.votes} options={VOTES} onChange={(votes) => setFilters({ ...filters, votes })} />
      </div>
    </div>
  );
}

export const GRID = 'grid grid-cols-3 gap-3 sm:grid-cols-4 md:gap-4 lg:grid-cols-5 xl:grid-cols-[repeat(auto-fill,minmax(190px,1fr))]';

/** Infinite discover grid */
export function DiscoverGrid({
  type,
  filters,
  extra = {},
  onTotal,
}: {
  type: MediaType;
  filters: Filters;
  extra?: Record<string, string | number>;
  onTotal?: (n: number) => void;
}) {
  const [items, setItems] = useState<Media[]>([]);
  const [page, setPage] = useState(1);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);
  const key = JSON.stringify([type, filters, extra]);

  useEffect(() => {
    setItems([]);
    setPage(1);
    setDone(false);
  }, [key]);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    tmdb<Paged<Media>>(`/discover/${type}`, buildParams(type, filters, { ...extra, page }))
      .then((r) => {
        if (!alive) return;
        if (page === 1) onTotal?.(r.total_results);
        setItems((prev) => {
          const seen = new Set(prev.map((x) => x.id));
          return [...(page === 1 ? [] : prev), ...r.results.filter((x) => !seen.has(x.id) || page === 1)];
        });
        setDone(page >= Math.min(r.total_pages, 500));
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, page]);

  useEffect(() => {
    const el = sentinel.current;
    if (!el || done) return;
    const io = new IntersectionObserver((e) => e[0].isIntersecting && !loading && setPage((p) => p + 1), {
      root: document.getElementById('v3-scroll'),
      rootMargin: '800px',
    });
    io.observe(el);
    return () => io.disconnect();
  }, [loading, done]);

  return (
    <>
      <div className={`${GRID} v3-cascade mt-6`}>
        {items.map((m) => (
          <PosterCard key={m.id} m={m} type={type} />
        ))}
        {loading && Array.from({ length: 12 }, (_, k) => <div key={`s${k}`} className="aspect-[2/3] animate-pulse rounded-xl bg-white/[0.04]" />)}
      </div>
      {!loading && items.length === 0 && <p className="py-20 text-center text-white/60">Nothing matches these filters.</p>}
      <div ref={sentinel} className="h-4" />
      {items.length > 24 && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => document.getElementById('v3-scroll')?.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-4 py-2 text-sm font-medium text-white/85 transition hover:bg-white/[0.13]"
          >
            <ArrowUp className="h-4 w-4" /> Back to top
          </button>
        </div>
      )}
    </>
  );
}
