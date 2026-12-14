import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Clapperboard, Clock, Eye, Play, Tv, X } from 'lucide-react';
import { img, slugify, watchHref } from '../lib/tmdb';
import { actions, useStore, type ProgressItem, type SavedItem } from '../lib/store';
import { getBrand } from '../lib/brand';
import { useSeo } from '../lib/seo';
import { GRID } from '../components/Catalog';
import { Scroller, SectionHeader } from '../components/Rows';

type Tab = 'continue' | 'saved' | 'watched';

const EMPTY: Record<Tab, { icon: typeof Clock; title: string; body: string }> = {
  continue: { icon: Clock, title: 'Nothing in progress', body: 'Start a movie or an episode and it waits for you here, right where you stopped.' },
  saved: { icon: Bookmark, title: 'Your list is empty', body: 'Tap the + on anything you like and it will be saved here for later.' },
  watched: { icon: Eye, title: 'Nothing watched yet', body: 'Titles you finish will show up here so you can keep track.' },
};

export default function Library() {
  const brand = getBrand();
  useSeo({
    title: `My List – ${brand.name}`,
    description: `Manage your continue watching queue, saved watchlist, and watched history on ${brand.name}.`,
    path: '/library',
    robots: 'noindex, nofollow',
  });
  const [tab, setTab] = useState<Tab>('continue');
  const list: SavedItem[] = useStore((s) => (tab === 'continue' ? s.progress : tab === 'saved' ? s.saved : s.watched));
  const E = EMPTY[tab];

  return (
    <div className="v3-gutter pt-24 md:pt-28">
      <div role="tablist" aria-label="My List" className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
        {(['continue', 'saved', 'watched'] as Tab[]).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`v3-display text-3xl font-extrabold capitalize tracking-tight transition md:text-[44px] ${tab === t ? 'text-white' : 'text-white/30 hover:text-white/55'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="flex flex-col items-center py-24 text-center">
          <div className="grid h-[114px] w-[170px] place-items-center rounded-xl border border-dashed border-white/20 bg-white/[0.04]">
            <span className="grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-white/10">
              <E.icon className="h-4 w-4" />
            </span>
          </div>
          <h2 className="mt-8 text-lg font-bold">{E.title}</h2>
          <p className="mt-2 max-w-[300px] text-[13px] leading-relaxed text-white/60">{E.body}</p>
          <div className="mt-5 flex gap-2">
            <Link to="/browse/movies" className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-black">
              <Clapperboard className="h-4 w-4" /> Browse movies
            </Link>
            <Link to="/browse/tv" className="flex items-center gap-2 rounded-full border border-white/15 bg-black/30 px-4 py-2 text-[13px] font-semibold backdrop-blur">
              <Tv className="h-4 w-4" /> Browse shows
            </Link>
          </div>
        </div>
      ) : tab === 'continue' ? (
        <div className="v3-cascade mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {(list as ProgressItem[]).map((p) => <ContinueCard key={`${p.type}-${p.id}`} p={p} />)}
        </div>
      ) : (
        <div className={`${GRID} v3-cascade mt-8`}>
          {list.map((s) => (
            <SavedCard key={`${s.type}-${s.id}`} s={s} onRemove={() => (tab === 'saved' ? actions.toggleSaved(s) : actions.removeWatched(s.id, s.type))} />
          ))}
        </div>
      )}
    </div>
  );
}

function SavedCard({ s, onRemove }: { s: SavedItem; onRemove: () => void }) {
  return (
    <div className="group relative aspect-[2/3] overflow-hidden rounded-xl bg-white/[0.04] shadow-xl shadow-black/40 transition duration-300 hover:-translate-y-1 hover:scale-[1.035]">
      <Link to={`/${s.type}/${s.id}/${slugify(s.title)}`} aria-label={s.title} className="absolute inset-0">
        {s.poster_path && <img src={img(s.poster_path, 'w342')} alt="" loading="lazy" className="h-full w-full object-cover" />}
      </Link>
      <button
        type="button"
        aria-label={`Remove ${s.title}`}
        onClick={onRemove}
        className="absolute top-2 right-2 grid h-8 w-8 place-items-center rounded-full bg-black/60 opacity-0 backdrop-blur transition group-hover:opacity-100 focus-visible:opacity-100"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

function ContinueCard({ p }: { p: ProgressItem }) {
  return (
    <div className="group relative aspect-video overflow-hidden rounded-xl bg-white/[0.04] shadow-xl shadow-black/40">
      <Link to={watchHref(p.id, p.type, p.season, p.episode)} className="absolute inset-0" aria-label={`Resume ${p.title}`}>
        {p.backdrop_path && <img src={img(p.backdrop_path, 'w780')} alt="" loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
        <span className="absolute top-1/2 left-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-black opacity-0 transition group-hover:opacity-100">
          <Play className="ml-0.5 h-5 w-5 fill-black" />
        </span>
        <div className="absolute inset-x-0 bottom-0 p-3.5">
          <p className="line-clamp-1 text-[15px] font-bold">{p.title}</p>
          <p className="text-xs text-white/60">{p.type === 'tv' ? `S${p.season} · E${p.episode}` : 'Movie'}</p>
        </div>
      </Link>
      <button
        type="button"
        aria-label={`Remove ${p.title} from Continue`}
        onClick={() => actions.removeProgress(p.id, p.type)}
        className="absolute top-2 right-2 grid h-8 w-8 place-items-center rounded-full bg-black/60 opacity-0 backdrop-blur transition group-hover:opacity-100 focus-visible:opacity-100"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export function ContinueRow() {
  const progress = useStore((s) => s.progress);
  return (
    <section className="mt-8 md:mt-10">
      <SectionHeader title="Continue Watching" href="/library" />
      <Scroller>
        {progress.map((p) => (
          <div key={`${p.type}-${p.id}`} className="w-[260px] shrink-0 snap-start md:w-[340px]">
            <ContinueCard p={p} />
          </div>
        ))}
      </Scroller>
    </section>
  );
}
