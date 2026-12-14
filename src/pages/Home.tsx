import { tmdb, type Media, type Paged } from '../lib/tmdb';
import { useAsync } from '../lib/hooks';
import Hero from '../components/Hero';
import ServiceRow from '../components/ServiceRow';
import { LandscapeRow, PosterRow, Top10Row } from '../components/Rows';
import { useStore } from '../lib/store';
import { getBrand } from '../lib/brand';
import { useSeo, websiteJsonLd } from '../lib/seo';
import { ContinueRow } from './Library';

const get = (p: string, params = {}) => tmdb<Paged<Media>>(p, params).then((r) => r.results);

export default function Home() {
  const brand = getBrand();
  useSeo({ path: '/', jsonLd: websiteJsonLd(brand) });
  const hero = useAsync(() => get('/trending/all/day').then((r) => r.filter((m) => m.media_type !== 'person')), []);
  const top10 = useAsync(() => get('/trending/all/day', { page: 1 }).then((r) => r.filter((m) => m.media_type !== 'person' && m.poster_path)), []);
  const trMovies = useAsync(() => get('/trending/movie/week'), []);
  const trTv = useAsync(() => get('/trending/tv/week'), []);
  const weekly = useAsync(() => get('/trending/all/week', { page: 2 }).then((r) => r.filter((m) => m.media_type !== 'person')), []);
  const topMovies = useAsync(() => get('/movie/top_rated'), []);
  const topTv = useAsync(() => get('/tv/top_rated'), []);
  const popMovies = useAsync(() => get('/movie/popular'), []);
  const popTv = useAsync(() => get('/tv/popular'), []);
  const hasProgress = useStore((s) => s.progress.length > 0);

  return (
    <>
      <h1 className="sr-only">{brand.title}</h1>
      <Hero items={hero.data ?? []} />
      <ServiceRow />
      {hasProgress && <ContinueRow />}
      <Top10Row items={top10.data} />
      <PosterRow title="Trending Movies" href="/browse/movies" items={trMovies.data} type="movie" />
      <PosterRow title="Trending Series" href="/browse/tv" items={trTv.data} type="tv" />
      <LandscapeRow title="Popular this week" items={weekly.data} />
      <PosterRow title="Top Rated Movies" href="/browse/movies" items={topMovies.data} type="movie" />
      <PosterRow title="Top Rated Series" href="/browse/tv" items={topTv.data} type="tv" />
      <PosterRow title="Popular Movies" href="/browse/movies" items={popMovies.data} type="movie" />
      <PosterRow title="Popular Series" href="/browse/tv" items={popTv.data} type="tv" />
    </>
  );
}
