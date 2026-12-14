import { useState } from 'react';
import { tmdb, type Media, type MediaType, type Paged } from '../lib/tmdb';
import { useAsync } from '../lib/hooks';
import { getBrand } from '../lib/brand';
import { useSeo } from '../lib/seo';
import Hero from '../components/Hero';
import { DEFAULT_FILTERS, DiscoverGrid, FilterBar, type Filters } from '../components/Catalog';

export default function Browse({ type }: { type: MediaType }) {
  const brand = getBrand();
  const isMovie = type === 'movie';
  const path = `/browse/${isMovie ? 'movies' : 'tv'}`;
  useSeo({
    title: isMovie ? `Browse Movies – ${brand.name}` : `Browse TV Shows & Series – ${brand.name}`,
    description: isMovie
      ? `Browse trending, popular, and top-rated movies by genre and release year on ${brand.name}.`
      : `Browse trending, popular, and top-rated TV series by genre and release year on ${brand.name}.`,
    path,
    jsonLd: {
      '@type': 'CollectionPage',
      name: isMovie ? `Movies – ${brand.name}` : `TV Series – ${brand.name}`,
      url: `${brand.origin}${path}`,
    },
  });
  const hero = useAsync(() => tmdb<Paged<Media>>(`/trending/${type}/day`).then((r) => r.results), [type]);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);

  return (
    <div key={type}>
      <Hero items={hero.data ?? []} type={type} compact />
      <div className="v3-gutter relative -mt-[18vh]">
        <h1 className="v3-display mb-6 text-5xl font-extrabold tracking-tight md:mb-8 md:text-7xl">{type === 'movie' ? 'Movies' : 'TV Series'}</h1>
        <FilterBar type={type} filters={filters} setFilters={setFilters} />
        <DiscoverGrid type={type} filters={filters} />
      </div>
    </div>
  );
}
