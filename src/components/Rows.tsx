import { useRef, useState, useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { dateOf, detailHref, formatDate, img, titleOf, type Media, type MediaType } from '../lib/tmdb';
import PosterCard from './PosterCard';

export function SectionHeader({ title, href }: { title: string; href?: string }) {
  const h = <h2 className="text-lg font-semibold tracking-tight md:text-[22px]">{title}</h2>;
  return (
    <div className="v3-gutter mb-3 flex items-center md:mb-4">
      {href ? (
        <Link to={href} className="group flex items-center gap-1">
          {h}
          <ChevronRight className="h-5 w-5 text-white/60 transition group-hover:translate-x-0.5 group-hover:text-white" />
        </Link>
      ) : (
        h
      )}
    </div>
  );
}

export function Scroller({ children, gap = 'gap-3 md:gap-4' }: { children: ReactNode; gap?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ l: false, r: true });
  const update = () => {
    const el = ref.current;
    if (!el) return;
    setEdge({ l: el.scrollLeft > 8, r: el.scrollLeft + el.clientWidth < el.scrollWidth - 8 });
  };
  useEffect(update, [children]);
  const go = (d: number) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.85, behavior: 'smooth' });
  return (
    <div className="group/row relative">
      <div ref={ref} onScroll={update} className={`v3-hscroll v3-gutter flex snap-x overflow-x-auto py-3 ${gap}`}>
        {children}
      </div>
      {edge.l && (
        <button type="button" aria-label="Scroll left" onClick={() => go(-1)} className="absolute inset-y-0 left-0 z-10 hidden w-12 place-items-center bg-gradient-to-r from-black/60 to-transparent opacity-0 transition group-hover/row:opacity-100 md:grid">
          <ChevronLeft className="h-8 w-8" />
        </button>
      )}
      {edge.r && (
        <button type="button" aria-label="Scroll right" onClick={() => go(1)} className="absolute inset-y-0 right-0 z-10 hidden w-12 place-items-center bg-gradient-to-l from-black/60 to-transparent opacity-0 transition group-hover/row:opacity-100 md:grid">
          <ChevronRight className="h-8 w-8" />
        </button>
      )}
    </div>
  );
}

export function PosterRow({ title, href, items, type }: { title: string; href?: string; items?: Media[]; type?: MediaType }) {
  if (items && items.length === 0) return null;
  return (
    <section className="mt-8 md:mt-10">
      <SectionHeader title={title} href={href} />
      <Scroller>
        {(items ?? Array.from({ length: 8 }, () => null)).map((m, k) =>
          m ? (
            <PosterCard key={m.id} m={m} type={type} className="w-[132px] snap-start md:w-[196px]" />
          ) : (
            <div key={k} className="aspect-[2/3] w-[132px] shrink-0 animate-pulse rounded-xl bg-white/[0.04] md:w-[196px]" />
          ),
        )}
      </Scroller>
    </section>
  );
}

export function Top10Row({ items, title = 'Top 10 today' }: { items?: Media[]; title?: string }) {
  return (
    <section className="mt-8 md:mt-10">
      <SectionHeader title={title} />
      <Scroller gap="gap-2 md:gap-4">
        {(items ?? []).slice(0, 10).map((m, k) => (
          <div key={m.id} className="flex shrink-0 snap-start items-end">
            <span aria-hidden className="v3-rank -mr-2 md:-mr-3">{k + 1}</span>
            <PosterCard m={m} className="w-[132px] md:w-[196px]" />
          </div>
        ))}
      </Scroller>
    </section>
  );
}

export function LandscapeRow({ title, items, href }: { title: string; items?: Media[]; href?: string }) {
  return (
    <section className="mt-8 md:mt-10">
      <SectionHeader title={title} href={href} />
      <Scroller>
        {(items ?? []).filter((m) => m.backdrop_path).map((m) => (
          <Link
            key={m.id}
            to={detailHref(m)}
            className="group relative aspect-video w-[260px] shrink-0 snap-start overflow-hidden rounded-xl bg-white/[0.04] shadow-xl shadow-black/40 transition duration-300 hover:-translate-y-1 hover:scale-[1.03] md:w-[360px]"
          >
            <img src={img(m.backdrop_path, 'w780')} alt="" loading="lazy" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-3.5">
              <p className="line-clamp-1 text-[15px] font-bold">{titleOf(m)}</p>
              <p className="text-xs text-white/60">{formatDate(dateOf(m))}</p>
            </div>
          </Link>
        ))}
      </Scroller>
    </section>
  );
}
