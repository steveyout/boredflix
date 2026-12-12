import { useState } from 'react';
import { tmdb, type Media, type MediaType, type Paged } from '../lib/tmdb';
import { useAsync } from '../lib/hooks';
import Hero from '../components/Hero';
import { DEFAULT_FILTERS, DiscoverGrid, FilterBar, type Filters } from '../components/Catalog';

export default function Browse({ type }: { type: MediaType }) {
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
