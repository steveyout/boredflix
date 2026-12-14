import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowDownUp, Check, ChevronDown, Clapperboard, Eye, EyeOff, Play, Plus, Search, Star, X } from 'lucide-react';
import {
  formatDate, img, logoFor, runtimeStr, slugify, tmdb, watchHref, type Media, type MediaType,
} from '../lib/tmdb';
import { paletteFromImage, setPalette, useAsync } from '../lib/hooks';
import { actions, toItem, useStore } from '../lib/store';
import { getBrand } from '../lib/brand';
import { useSeo } from '../lib/seo';
import { PosterRow, Scroller, SectionHeader } from '../components/Rows';
import Dropdown from '../components/Dropdown';

interface Video { key: string; site: string; type: string; name: string; official: boolean }
interface Company { id: number; name: string; logo_path: string | null }
interface Details extends Media {
  genres: { id: number; name: string }[];
  runtime?: number;
  episode_run_time?: number[];
  original_language: string;
  spoken_languages: { english_name: string; iso_639_1: string }[];
  status: string;
  tagline?: string;
  last_air_date?: string;
  number_of_seasons?: number;
  number_of_episodes?: number;
  seasons?: { season_number: number; name: string; episode_count: number }[];
  created_by?: { name: string }[];
  production_companies: Company[];
  networks?: Company[];
  credits: { cast: { id: number; name: string; character: string; profile_path: string | null }[]; crew: { job: string; name: string }[] };
  videos: { results: Video[] };
  recommendations: { results: Media[] };
  similar: { results: Media[] };
  release_dates?: { results: { iso_3166_1: string; release_dates: { certification: string }[] }[] };
  content_ratings?: { results: { iso_3166_1: string; rating: string }[] };
}

const langName = (code: string) => {
  try {
    return new Intl.DisplayNames(['en'], { type: 'language' }).of(code) ?? code;
  } catch {
    return code;
  }
};

export default function Detail({ type }: { type: MediaType }) {
  const { id = '' } = useParams();
  const { data: d } = useAsync(
    () =>
      tmdb<Details>(`/${type}/${id}`, {
        append_to_response: `credits,videos,recommendations,similar,${type === 'movie' ? 'release_dates' : 'content_ratings'}`,
      }),
    [type, id],
  );
  const [logo, setLogo] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [trailer, setTrailer] = useState<Video | null>(null);
  const imageLogos = useStore((s) => s.settings.imageLogos);
  const saved = useStore(actions.isSaved(Number(id), type));

  useEffect(() => {
    setLogo(null);
    setExpanded(false);
    logoFor(type, Number(id)).then(setLogo);
  }, [type, id]);
  useEffect(() => {
    if (d?.backdrop_path) paletteFromImage(img(d.backdrop_path, 'w300')).then(setPalette);
  }, [d]);

  const trailers = useMemo(
    () => (d?.videos.results ?? []).filter((v) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser')),
    [d],
  );

  const brand = getBrand();
  const dTitle = d ? d.title ?? d.name ?? '' : '';
  const dYear = d ? (d.release_date || d.first_air_date || '').slice(0, 4) : '';
  const dRuntime = d ? d.runtime ?? d.episode_run_time?.[0] : undefined;
  const dDirector = d ? d.credits.crew.filter((c) => c.job === 'Director').map((c) => c.name).slice(0, 2).join(', ') : '';
  const dCreators = d ? d.created_by?.map((c) => c.name).join(', ') : '';
  const dPath = d ? `/${type}/${d.id}/${slugify(dTitle)}` : `/${type}/${id}`;
  const dImage = d?.backdrop_path ? img(d.backdrop_path, 'w1280') : d?.poster_path ? img(d.poster_path, 'w780') : undefined;
  const faqItems = useMemo(
    () => (d ? buildFaq(d, type, dTitle, dRuntime, dDirector || dCreators) : []),
    [d, type, dTitle, dRuntime, dDirector, dCreators],
  );
  const detailJsonLd = useMemo(() => {
    if (!d) return undefined;
    const url = `${brand.origin}${dPath}`;
    const mediaSchema: Record<string, unknown> = {
      '@type': type === 'movie' ? 'Movie' : 'TVSeries',
      name: dTitle,
      url,
      description: d.overview || undefined,
      image: dImage,
      datePublished: d.release_date || d.first_air_date || undefined,
      genre: d.genres.map((g) => g.name),
      ...(d.vote_count > 0
        ? {
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: Number(d.vote_average.toFixed(1)),
              bestRating: 10,
              ratingCount: d.vote_count,
            },
          }
        : {}),
      ...(type === 'tv' && d.number_of_seasons ? { numberOfSeasons: d.number_of_seasons } : {}),
    };
    const breadcrumbSchema = {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: brand.name, item: `${brand.origin}/` },
        {
          '@type': 'ListItem',
          position: 2,
          name: type === 'movie' ? 'Movies' : 'TV Series',
          item: `${brand.origin}/browse/${type === 'movie' ? 'movies' : 'tv'}`,
        },
        { '@type': 'ListItem', position: 3, name: dTitle, item: url },
      ],
    };
    const faqSchema = {
      '@type': 'FAQPage',
      mainEntity: faqItems.map(([q, a]) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    };
    return [mediaSchema, breadcrumbSchema, faqSchema];
  }, [d, type, brand.origin, brand.name, dPath, dTitle, dImage, faqItems]);

  useSeo({
    title: dTitle ? `${dTitle}${dYear ? ` (${dYear})` : ''} – Watch Free on ${brand.name}` : undefined,
    description: d?.overview
      ? `${d.overview.slice(0, 152)}${d.overview.length > 152 ? '…' : ''}`
      : undefined,
    path: dPath,
    image: dImage,
    type: type === 'movie' ? 'video.movie' : 'video.tv_show',
    jsonLd: detailJsonLd,
  });

  if (!d) return <div className="h-[86vh]" />;

  const title = d.title ?? d.name ?? '';
  const year = (d.release_date || d.first_air_date || '').slice(0, 4);
  const runtime = d.runtime ?? d.episode_run_time?.[0];
  const cert =
    type === 'movie'
      ? d.release_dates?.results.find((r) => r.iso_3166_1 === 'US')?.release_dates.find((x) => x.certification)?.certification
      : d.content_ratings?.results.find((r) => r.iso_3166_1 === 'US')?.rating;
  const director = d.credits.crew.filter((c) => c.job === 'Director').map((c) => c.name).slice(0, 2).join(', ');
  const creators = d.created_by?.map((c) => c.name).join(', ');
  const companies = (type === 'tv' ? d.networks ?? [] : d.production_companies).filter((c) => c.logo_path).slice(0, 3);
  const ends = runtime ? new Date(Date.now() + runtime * 60000).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '';
  const recs = d.recommendations.results.length ? d.recommendations.results : d.similar.results;
  const item = toItem(d, type);

  return (
    <>
      {/* Hero */}
      <section className="relative min-h-[100vh] w-full overflow-hidden md:min-h-[min(100vh,940px)]">
        <div className="v3-hero-mask absolute inset-y-0 right-0 w-full md:w-[78%]">
          {d.backdrop_path && <img src={img(d.backdrop_path, 'original')} alt="" fetchPriority="high" className="h-full w-full object-cover object-[center_20%]" />}
        </div>

        <div className="v3-gutter relative z-10 flex min-h-[100vh] flex-col justify-end gap-8 pb-10 pt-32 md:min-h-[min(100vh,940px)] lg:flex-row lg:items-end lg:justify-between">
          <div className="v3-fade max-w-[620px]">
            {imageLogos && logo ? (
              <img src={logo} alt={title} className="max-h-[110px] max-w-[85%] object-contain object-left drop-shadow-[0_4px_24px_rgba(0,0,0,0.5)] md:max-h-[160px] md:max-w-[440px]" />
            ) : (
              <h1 className="v3-display text-4xl font-extrabold tracking-tight md:text-6xl">{title}</h1>
            )}
            {logo && imageLogos && <h1 className="sr-only">{title}</h1>}

            <p className="mt-5 flex flex-wrap items-center gap-2 text-[15px] font-semibold">
              {d.genres.slice(0, 3).map((g, k) => (
                <span key={g.id} className="flex items-center gap-2">
                  {k > 0 && <span className="text-white/45">·</span>}
                  {g.name}
                </span>
              ))}
            </p>

            <div className="mt-4 flex items-center gap-3">
              <Link
                to={watchHref(d.id, type)}
                className="flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-[15px] font-semibold text-black shadow-[0_8px_30px_rgba(255,255,255,0.18)] transition hover:bg-white/90"
              >
                <Play className="h-5 w-5 fill-black" /> Play
              </Link>
              <button
                type="button"
                aria-label={saved ? 'Remove from My List' : 'Add to My List'}
                aria-pressed={saved}
                onClick={() => actions.toggleSaved(item)}
                className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/10 backdrop-blur-xl transition hover:bg-white/20"
              >
                {saved ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
              </button>
              {trailers[0] && (
                <button
                  type="button"
                  aria-label="Watch trailer"
                  onClick={() => setTrailer(trailers[0])}
                  className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/10 backdrop-blur-xl transition hover:bg-white/20"
                >
                  <Clapperboard className="h-5 w-5" />
                </button>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 text-sm font-semibold">
              {year && <span>{year}</span>}
              {type === 'movie' && runtime ? <span>{runtimeStr(runtime)}</span> : null}
              {cert && <span className="rounded border border-white/40 px-1.5 py-px text-[11px] font-bold">{cert}</span>}
              <span className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {d.vote_average.toFixed(1)}
              </span>
            </div>
            {(director || creators) && (
              <p className="mt-3 text-sm text-white/60">
                {type === 'movie' ? 'Director' : 'Created by'}: <span className="font-medium text-white">{type === 'movie' ? director : creators}</span>
              </p>
            )}
            {d.overview && (
              <div className="mt-3">
                <p className={`max-w-[560px] text-sm leading-relaxed text-white/75 ${expanded ? '' : 'line-clamp-2'}`}>{d.overview}</p>
                {d.overview.length > 140 && (
                  <button type="button" onClick={() => setExpanded((x) => !x)} className="mt-1.5 text-[13px] font-semibold text-white/85 hover:text-white">
                    {expanded ? 'Show less' : 'Read more'}
                  </button>
                )}
              </div>
            )}
          </div>

          <aside className="w-full shrink-0 lg:w-[280px]">
            <dl className="rounded-xl border border-white/[0.06] bg-white/[0.04] text-xs backdrop-blur-sm">
              {(type === 'movie'
                ? [
                    ['Runtime', runtime ? `${runtimeStr(runtime)} · Ends ${ends}` : '—'],
                    ['Language', langName(d.original_language)],
                    ['Release Date', formatDate(d.release_date)],
                  ]
                : [
                    ['Status', d.status],
                    ['Language', langName(d.original_language)],
                    ['First Aired', formatDate(d.first_air_date)],
                    ['Last Aired', formatDate(d.last_air_date)],
                    ['Seasons', String(d.number_of_seasons ?? '—')],
                    ['Episodes', String(d.number_of_episodes ?? '—')],
                  ]
              ).map(([k, v]) => (
                <div key={k} className="flex items-center justify-between border-b border-white/[0.06] px-3 py-2.5 last:border-0">
                  <dt className="text-white/50">{k}</dt>
                  <dd className="font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            {companies.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center justify-center gap-5 lg:justify-end">
                {companies.map((c) => (
                  <img key={c.id} src={img(c.logo_path, 'w185')} alt={c.name} title={c.name} loading="lazy" className="h-6 max-w-[90px] object-contain opacity-70 brightness-0 invert" />
                ))}
              </div>
            )}
          </aside>
        </div>
      </section>

      {type === 'tv' && d.seasons && <Episodes tv={d} />}

      {d.credits.cast.length > 0 && (
        <section className="mt-6">
          <SectionHeader title="Cast" />
          <Scroller>
            {d.credits.cast.slice(0, 20).map((c) => (
              <div key={c.id} className="w-[88px] shrink-0 snap-start text-center md:w-[104px]">
                <div className="aspect-square overflow-hidden rounded-full bg-white/[0.06] ring-1 ring-white/10">
                  {c.profile_path ? (
                    <img src={img(c.profile_path, 'w185')} alt="" loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <span className="grid h-full place-items-center text-xl font-bold text-white/40">{c.name[0]}</span>
                  )}
                </div>
                <p className="mt-2 line-clamp-1 text-[13px] font-semibold">{c.name}</p>
                <p className="line-clamp-1 text-[11px] text-white/55">{c.character}</p>
              </div>
            ))}
          </Scroller>
        </section>
      )}

      {trailers.length > 0 && (
        <section className="mt-8 md:mt-10">
          <SectionHeader title="Trailers" />
          <Scroller>
            {trailers.slice(0, 10).map((v) => (
              <button
                key={v.key}
                type="button"
                onClick={() => setTrailer(v)}
                className="group relative aspect-video w-[260px] shrink-0 snap-start overflow-hidden rounded-xl bg-white/[0.04] text-left shadow-xl shadow-black/40 md:w-[340px]"
              >
                <img src={`https://i.ytimg.com/vi/${v.key}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                <span className="absolute top-1/2 left-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-black transition group-hover:scale-110">
                  <Play className="ml-0.5 h-5 w-5 fill-black" />
                </span>
                <p className="absolute inset-x-0 bottom-0 line-clamp-1 p-3 text-sm font-semibold">{v.name}</p>
              </button>
            ))}
          </Scroller>
        </section>
      )}

      <PosterRow title="You Might Also Like" items={recs.filter((m) => m.poster_path)} type={type} />

      <Faq d={d} type={type} title={title} runtime={runtime} director={director || creators} />

      <TrailerDialog video={trailer} onClose={() => setTrailer(null)} />
    </>
  );
}

/* ---------------- Episodes ---------------- */
interface Episode { id: number; episode_number: number; name: string; overview: string; still_path: string | null; runtime: number | null; air_date: string }

function Episodes({ tv }: { tv: Details }) {
  const seasons = (tv.seasons ?? []).filter((s) => s.season_number > 0 && s.episode_count > 0);
  const [season, setSeason] = useState(seasons[0]?.season_number ?? 1);
  const [q, setQ] = useState('');
  const [newest, setNewest] = useState(false);
  const watchedMap = useStore((s) => s.watchedEpisodes);
  const spoilerFree = useStore((s) => s.settings.spoilerFree);
  const { data } = useAsync(() => tmdb<{ episodes: Episode[] }>(`/tv/${tv.id}/season/${season}`), [tv.id, season]);

  const eps = useMemo(() => {
    let list = data?.episodes ?? [];
    if (q) list = list.filter((e) => e.name.toLowerCase().includes(q.toLowerCase()) || String(e.episode_number) === q);
    return newest ? [...list].reverse() : list;
  }, [data, q, newest]);
  const allWatched = eps.length > 0 && eps.every((e) => watchedMap[`${tv.id}:${season}:${e.episode_number}`]);

  return (
    <section className="mt-2">
      <div className="v3-gutter mb-4 flex flex-wrap items-center justify-between gap-3">
        <SeasonPicker seasons={seasons} season={season} onChange={setSeason} />
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-2 focus-within:border-white/30">
            <Search className="h-4 w-4 text-white/55" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search episodes"
              aria-label="Search episodes"
              className="w-36 bg-transparent text-[13px] outline-none placeholder:text-white/50 md:w-40"
            />
          </label>
          <button type="button" onClick={() => setNewest((x) => !x)} className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-2 text-[13px] font-medium transition hover:bg-white/[0.13]">
            <ArrowDownUp className="h-4 w-4" /> {newest ? 'Newest' : 'Oldest'}
          </button>
          <button
            type="button"
            onClick={() => actions.setEpisodes(tv.id, season, eps.map((e) => e.episode_number), !allWatched)}
            className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-2 text-[13px] font-medium transition hover:bg-white/[0.13]"
          >
            {allWatched ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />} {allWatched ? 'Mark unwatched' : 'Mark watched'}
          </button>
        </div>
      </div>
      <Scroller>
        {eps.map((e) => {
          const w = !!watchedMap[`${tv.id}:${season}:${e.episode_number}`];
          return (
            <div key={e.id} className="w-[260px] shrink-0 snap-start md:w-[300px]">
              <div className="group relative aspect-video overflow-hidden rounded-xl bg-white/[0.04] shadow-xl shadow-black/40">
                <Link to={watchHref(tv.id, 'tv', season, e.episode_number)} aria-label={`Play episode ${e.episode_number}: ${e.name}`} className="absolute inset-0">
                  {e.still_path ? (
                    <img src={img(e.still_path, 'w500')} alt="" loading="lazy" className={`h-full w-full object-cover transition duration-300 group-hover:scale-105 ${spoilerFree && !w ? 'blur-xl' : ''} ${w ? 'opacity-50' : ''}`} />
                  ) : (
                    <div className="h-full w-full bg-white/[0.06]" />
                  )}
                  <span className="absolute inset-0 grid place-items-center bg-black/40 opacity-0 transition group-hover:opacity-100">
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-white text-black">
                      <Play className="ml-0.5 h-5 w-5 fill-black" />
                    </span>
                  </span>
                </Link>
                <span className="pointer-events-none absolute top-2 left-2 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-bold backdrop-blur">E{e.episode_number}</span>
                {e.runtime ? <span className="pointer-events-none absolute right-2 bottom-2 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-semibold backdrop-blur">{e.runtime}m</span> : null}
                <button
                  type="button"
                  aria-label={w ? 'Mark as unwatched' : 'Mark as watched'}
                  aria-pressed={w}
                  onClick={() => actions.toggleEpisode(tv.id, season, e.episode_number)}
                  className={`absolute top-2 right-2 grid h-8 w-8 place-items-center rounded-full backdrop-blur transition ${w ? 'bg-white text-black' : 'bg-black/50 text-white hover:bg-black/70'}`}
                >
                  <Eye className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 line-clamp-1 text-sm font-semibold">{e.name}</p>
              <p className={`mt-0.5 line-clamp-2 text-xs leading-relaxed text-white/55 ${spoilerFree && !w ? 'blur-sm select-none' : ''}`}>{e.overview || formatDate(e.air_date)}</p>
            </div>
          );
        })}
      </Scroller>
    </section>
  );
}

function SeasonPicker({ seasons, season, onChange }: { seasons: { season_number: number; name: string }[]; season: number; onChange: (n: number) => void }) {
  if (seasons.length <= 1)
    return <h2 className="text-lg font-semibold tracking-tight md:text-[22px]">{seasons[0]?.name ?? 'Season 1'}</h2>;
  return (
    <div className="[&>div>button]:min-w-0 [&>div>button]:border-0 [&>div>button]:bg-transparent [&>div>button]:px-0 [&>div>button]:text-lg [&>div>button]:font-semibold md:[&>div>button]:text-[22px] [&_ul]:left-0 [&_ul]:right-auto">
      <Dropdown
        label="Season"
        value={String(season)}
        options={seasons.map((s) => ({ value: String(s.season_number), label: s.name }))}
        onChange={(v) => onChange(Number(v))}
      />
    </div>
  );
}

/* ---------------- FAQ ---------------- */
function buildFaq(d: Details, type: MediaType, title: string, runtime?: number, director?: string): [string, string][] {
  const cast = d.credits.cast.slice(0, 4).map((c) => c.name).join(', ');
  return [
    [`What is ${title} about?`, d.overview || 'No synopsis is available yet.'],
    type === 'movie'
      ? [`When was ${title} released?`, `${title} was released on ${formatDate(d.release_date)}.`]
      : [`When did ${title} first air?`, `${title} premiered on ${formatDate(d.first_air_date)} and is currently ${d.status.toLowerCase()}.`],
    type === 'movie'
      ? [`How long is ${title}?`, runtime ? `${title} has a runtime of ${runtimeStr(runtime)}.` : 'The runtime has not been announced.']
      : [`How many seasons does ${title} have?`, `${title} has ${d.number_of_seasons} season${d.number_of_seasons === 1 ? '' : 's'} with ${d.number_of_episodes} episodes in total.`],
    [`Who stars in ${title}?`, cast ? `The cast includes ${cast}.` : 'Cast information is not available.'],
    [`Who ${type === 'movie' ? 'directed' : 'created'} ${title}?`, director ? `${title} was ${type === 'movie' ? 'directed' : 'created'} by ${director}.` : 'This information is not available.'],
    [`Is ${title} worth watching?`, `${title} holds an average rating of ${d.vote_average.toFixed(1)}/10 from ${d.vote_count.toLocaleString()} votes on TMDB.`],
  ];
}

function Faq({ d, type, title, runtime, director }: { d: Details; type: MediaType; title: string; runtime?: number; director?: string }) {
  const qa = buildFaq(d, type, title, runtime, director);
  return (
    <section className="v3-gutter v3-faq mt-12" aria-labelledby="faq-h">
      <h2 id="faq-h" className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-white/60">
        FAQ about {title}
      </h2>
      <div className="grid gap-3 md:grid-cols-2">
        {qa.map(([q, a]) => (
          <details key={q} className="rounded-xl border border-white/[0.06] bg-white/[0.04] backdrop-blur-sm">
            <summary className="flex items-center justify-between gap-4 px-4 py-3.5 text-sm font-semibold">
              {q}
              <ChevronDown className="chev h-4 w-4 shrink-0 text-white/60" />
            </summary>
            <p className="px-4 pb-4 text-sm leading-relaxed text-white/70">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Trailer dialog ---------------- */
function TrailerDialog({ video, onClose }: { video: Video | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    if (video && !dlg.open) dlg.showModal();
    if (!video && dlg.open) dlg.close();
  }, [video]);
  return (
    <dialog
      ref={ref}
      aria-label={video?.name ?? 'Trailer'}
      onClose={onClose}
      {...({ closedby: 'any' } as object)}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      className="m-auto w-[min(1100px,92vw)] overflow-visible bg-transparent p-0 text-white"
    >
      <button
        type="button"
        autoFocus
        aria-label="Close trailer"
        onClick={() => ref.current?.close()}
        className="absolute -top-12 right-0 grid h-10 w-10 place-items-center rounded-full bg-white/10 backdrop-blur transition hover:bg-white/20"
      >
        <X className="h-5 w-5" />
      </button>
      <div className="aspect-video overflow-hidden rounded-2xl bg-black shadow-2xl">
        {video && (
          <iframe
            title={video.name}
            src={`https://www.youtube-nocookie.com/embed/${video.key}?autoplay=1&rel=0`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className="h-full w-full"
          />
        )}
      </div>
    </dialog>
  );
}
