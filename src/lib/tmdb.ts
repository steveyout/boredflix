const KEY = import.meta.env.VITE_TMDB_API_KEY as string;
const BASE = 'https://api.themoviedb.org/3';
export const IMG = 'https://image.tmdb.org/t/p';

export type MediaType = 'movie' | 'tv';

export interface Media {
  id: number;
  media_type?: MediaType | 'person';
  title?: string;
  name?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average: number;
  vote_count: number;
  genre_ids?: number[];
  popularity?: number;
}

export interface Paged<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

const cache = new Map<string, Promise<unknown>>();

export function tmdb<T>(path: string, params: Record<string, string | number | undefined> = {}): Promise<T> {
  const url = new URL(BASE + path);
  url.searchParams.set('api_key', KEY);
  url.searchParams.set('language', 'en-US');
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') url.searchParams.set(k, String(v));
  const key = url.toString();
  if (!cache.has(key)) {
    const p = fetch(key).then((r) => {
      if (!r.ok) throw new Error(`TMDB ${r.status}`);
      return r.json();
    });
    p.catch(() => cache.delete(key));
    cache.set(key, p);
  }
  return cache.get(key) as Promise<T>;
}

export const img = (path: string | null | undefined, size = 'w500') => (path ? `${IMG}/${size}${path}` : '');

export const titleOf = (m: { title?: string; name?: string }) => m.title ?? m.name ?? '';
export const dateOf = (m: { release_date?: string; first_air_date?: string }) => m.release_date || m.first_air_date || '';
export const yearOf = (m: { release_date?: string; first_air_date?: string }) => dateOf(m).slice(0, 4);
export const typeOf = (m: Media, fallback: MediaType = 'movie'): MediaType =>
  m.media_type === 'tv' || m.media_type === 'movie' ? m.media_type : m.first_air_date !== undefined && m.title === undefined ? 'tv' : fallback;

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export const detailHref = (m: Media, type?: MediaType) => {
  const t = type ?? typeOf(m);
  return `/${t}/${m.id}/${slugify(titleOf(m))}`;
};
export const watchHref = (id: number, type: MediaType, s = 1, e = 1) =>
  type === 'movie' ? `/watch/movie/${id}` : `/watch/tv/${id}/${s}/${e}`;

export const formatDate = (d?: string | null) =>
  d ? new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : '—';

export const runtimeStr = (min?: number | null) => {
  if (!min) return '';
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h}h ${m}m` : `${m}m`;
};

/* ---------- genres ---------- */
let genreMap: Promise<Record<number, string>> | null = null;
export function genres(): Promise<Record<number, string>> {
  if (!genreMap) {
    genreMap = Promise.all([
      tmdb<{ genres: { id: number; name: string }[] }>('/genre/movie/list'),
      tmdb<{ genres: { id: number; name: string }[] }>('/genre/tv/list'),
    ]).then(([a, b]) => Object.fromEntries([...a.genres, ...b.genres].map((g) => [g.id, g.name])));
  }
  return genreMap;
}

/* ---------- logos ---------- */
export async function logoFor(type: MediaType, id: number): Promise<string | null> {
  try {
    const r = await tmdb<{ logos: { file_path: string; iso_639_1: string | null }[] }>(`/${type}/${id}/images`, {
      include_image_language: 'en,null',
      language: undefined,
    });
    const l = r.logos.find((x) => x.iso_639_1 === 'en') ?? r.logos[0];
    return l ? img(l.file_path, 'w500') : null;
  } catch {
    return null;
  }
}

/* ---------- providers (Browse by service) ---------- */
export interface Service {
  slug: string;
  name: string;
  id: number; // TMDB watch provider id
  bg: string;
}
export const SERVICES: Service[] = [
  { slug: 'netflix', name: 'Netflix', id: 8, bg: '#000' },
  { slug: 'hbo-max', name: 'HBO Max', id: 1899, bg: '#000' },
  { slug: 'disney-plus', name: 'Disney+', id: 337, bg: '#0b3d52' },
  { slug: 'prime-video', name: 'Prime Video', id: 9, bg: '#fff' },
  { slug: 'hulu', name: 'Hulu', id: 15, bg: '#1ce783' },
  { slug: 'apple-tv', name: 'Apple TV', id: 350, bg: '#000' },
  { slug: 'paramount-plus', name: 'Paramount+', id: 2303, bg: '#0064ff' },
  { slug: 'peacock', name: 'Peacock', id: 386, bg: '#000' },
  { slug: 'crunchyroll', name: 'Crunchyroll', id: 283, bg: '#f47521' },
];

let providerLogos: Promise<Record<number, string>> | null = null;
export function serviceLogos(): Promise<Record<number, string>> {
  if (!providerLogos) {
    providerLogos = Promise.all([
      tmdb<{ results: { provider_id: number; logo_path: string }[] }>('/watch/providers/movie', { watch_region: 'US' }),
      tmdb<{ results: { provider_id: number; logo_path: string }[] }>('/watch/providers/tv', { watch_region: 'US' }),
    ]).then(([a, b]) => Object.fromEntries([...b.results, ...a.results].map((p) => [p.provider_id, img(p.logo_path, 'original')])));
  }
  return providerLogos;
}
