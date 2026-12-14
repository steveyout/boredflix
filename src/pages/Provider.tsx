import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SERVICES, type MediaType } from '../lib/tmdb';
import { setPalette } from '../lib/hooks';
import { getBrand } from '../lib/brand';
import { useSeo } from '../lib/seo';
import { DEFAULT_FILTERS, DiscoverGrid, FilterBar, type Filters } from '../components/Catalog';
import { ServiceTile, useServiceLogos } from '../components/ServiceRow';

const TINTS: Record<string, [string, string, string]> = {
  netflix: ['#5a0a0e', '#2a0507', '#3d0a0c'],
  'hbo-max': ['#2a1257', '#140a2e', '#1d0f40'],
  'disney-plus': ['#0b3550', '#071f33', '#0d2a45'],
  'prime-video': ['#0b3a5c', '#06233a', '#0a2f4c'],
  hulu: ['#0d4a2c', '#062917', '#0a3a22'],
  'apple-tv': ['#2a2a2e', '#151518', '#202024'],
  'paramount-plus': ['#0a2d6e', '#061a40', '#0a2457'],
  peacock: ['#3a2a10', '#1a1a1a', '#10283a'],
  crunchyroll: ['#6a2c08', '#3a1704', '#502206'],
};

export default function Provider() {
  const { slug = 'netflix' } = useParams();
  const service = SERVICES.find((s) => s.slug === slug) ?? SERVICES[0];
  const brand = getBrand();
  const path = `/browse/provider/${service.slug}`;
  useSeo({
    title: `${service.name} Movies & TV Shows – ${brand.name}`,
    description: `Browse popular movies and TV shows streaming on ${service.name} via ${brand.name}. Filter by genre, rating, and release year.`,
    path,
    jsonLd: {
      '@type': 'CollectionPage',
      name: `${service.name} – ${brand.name}`,
      url: `${brand.origin}${path}`,
    },
  });
  const logos = useServiceLogos();
  const [type, setType] = useState<MediaType>('movie');
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [totals, setTotals] = useState<{ movie?: number; tv?: number }>({});
  const extra = useMemo(() => ({ with_watch_providers: service.id, watch_region: 'US' }), [service.id]);

  useEffect(() => {
    setPalette(TINTS[service.slug] ?? TINTS.netflix);
    setTotals({});
  }, [service.slug]);

  return (
    <div className="v3-gutter pt-28 md:pt-32">
      <div className="flex items-center gap-4">
        <ServiceTile s={service} logo={logos[service.id]} size="w-16 md:w-20" />
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-white/55">Streaming service</p>
          <h1 className="v3-display text-3xl font-extrabold tracking-tight md:text-5xl">{service.name}</h1>
        </div>
      </div>

      <div className="v3-hscroll -mx-[var(--v3-gutter)] mt-6 flex gap-2 overflow-x-auto px-[var(--v3-gutter)] py-1">
        {SERVICES.map((s) => (
          <Link
            key={s.slug}
            to={`/browse/provider/${s.slug}`}
            aria-current={s.slug === service.slug ? 'page' : undefined}
            className={`flex shrink-0 items-center gap-2 rounded-full border py-1.5 pr-3.5 pl-1.5 text-[13px] font-medium transition ${
              s.slug === service.slug ? 'border-white bg-white text-black' : 'border-white/15 bg-white/[0.07] text-white/85 hover:bg-white/[0.13]'
            }`}
          >
            <ServiceTile s={s} logo={logos[s.id]} size="w-6 !rounded-full" />
            {s.name}
          </Link>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-end gap-6">
          {(['movie', 'tv'] as const).map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={type === t}
              onClick={() => setType(t)}
              className={`v3-display text-2xl font-extrabold tracking-tight transition md:text-3xl ${type === t ? 'text-white' : 'text-white/35 hover:text-white/60'}`}
            >
              {t === 'movie' ? 'Movies' : 'TV Shows'}
              {totals[t] !== undefined && <sup className="ml-1 text-xs font-semibold text-amber-300">{totals[t]!.toLocaleString()}</sup>}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-5">
        <FilterBar type={type} filters={filters} setFilters={setFilters} extra={extra} />
      </div>
      <DiscoverGrid type={type} filters={filters} extra={extra} onTotal={(n) => setTotals((p) => ({ ...p, [type]: n }))} />
    </div>
  );
}
