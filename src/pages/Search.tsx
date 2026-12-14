import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search as SearchIcon, X } from 'lucide-react';
import { tmdb, type Media, type Paged } from '../lib/tmdb';
import { setPalette, useAsync, useDebounced } from '../lib/hooks';
import { getBrand } from '../lib/brand';
import { useSeo } from '../lib/seo';
import { PosterRow } from '../components/Rows';
import { GRID } from '../components/Catalog';
import PosterCard from '../components/PosterCard';

export default function Search() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const dq = useDebounced(q.trim(), 300);
  const input = useRef<HTMLInputElement>(null);
  const brand = getBrand();

  useSeo({
    title: dq ? `Search "${dq}" – ${brand.name}` : `Search Movies & TV Shows – ${brand.name}`,
    description: `Search thousands of movies, TV shows, and series instantly on ${brand.name}.`,
    path: '/search',
    robots: dq ? 'noindex, follow' : 'index, follow',
  });

  useEffect(() => setPalette(['#5a3a08', '#3a2405', '#4a2e06']), []);

  const trending = useAsync(() => tmdb<Paged<Media>>('/trending/all/day').then((r) => r.results.filter((m) => m.media_type !== 'person')), []);
  const results = useAsync(
    () =>
      dq
        ? Promise.all([1, 2].map((page) => tmdb<Paged<Media>>('/search/multi', { query: dq, page, include_adult: 'false' }))).then((rs) =>
            rs.flatMap((r) => r.results).filter((m) => (m.media_type === 'movie' || m.media_type === 'tv') && m.poster_path),
          )
        : Promise.resolve([] as Media[]),
    [dq],
  );

  return (
    <div className="pt-28 md:pt-32">
      <div className="v3-gutter flex flex-col items-center text-center">
        <h1 className="v3-display text-3xl font-extrabold tracking-tight md:text-[40px]">
          Discover something <span className="text-amber-300">new</span>
        </h1>
        <search className="mt-6 w-full max-w-[560px]">
          <form onSubmit={(e) => e.preventDefault()} role="search">
            <label className="flex items-center gap-3 rounded-full border border-white/15 bg-white/[0.08] px-5 py-3 backdrop-blur-xl transition focus-within:border-amber-300/60 focus-within:ring-4 focus-within:ring-amber-300/15">
              <SearchIcon className="h-5 w-5 shrink-0 text-amber-200" />
              <input
                ref={input}
                autoFocus
                type="search"
                aria-label="Search movies and shows"
                placeholder="Search movies, shows…"
                value={q}
                onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })}
                className="w-full bg-transparent text-[15px] font-medium outline-none placeholder:text-white/45 [&::-webkit-search-cancel-button]:hidden"
              />
              {q && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setParams({}, { replace: true });
                    input.current?.focus();
                  }}
                  className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </label>
          </form>
        </search>
      </div>

      {dq ? (
        <div className="v3-gutter mt-10">
          <p className="text-[13px] text-white/60">
            Results for <span className="font-semibold text-amber-300">“{dq}”</span>
          </p>
          <div className={`${GRID} v3-cascade mt-4`}>
            {(results.data ?? []).map((m) => (
              <PosterCard key={`${m.media_type}-${m.id}`} m={m} />
            ))}
          </div>
          {!results.loading && results.data?.length === 0 && <p className="py-20 text-center text-white/60">No results found.</p>}
        </div>
      ) : (
        <PosterRow title="Trending Today" items={trending.data} />
      )}
    </div>
  );
}
