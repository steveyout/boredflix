import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SERVICES, serviceLogos } from '../lib/tmdb';
import { SectionHeader, Scroller } from './Rows';

export function useServiceLogos() {
  const [logos, setLogos] = useState<Record<number, string>>({});
  useEffect(() => {
    serviceLogos().then(setLogos).catch(() => {});
  }, []);
  return logos;
}

export function ServiceTile({ s, logo, size = 'w-[84px] md:w-[104px]' }: { s: (typeof SERVICES)[number]; logo?: string; size?: string }) {
  return (
    <div
      className={`aspect-square ${size} overflow-hidden rounded-[22px] shadow-xl shadow-black/40 ring-1 ring-white/10`}
      style={{ backgroundColor: s.bg }}
    >
      {logo ? (
        <img src={logo} alt="" loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <span className="grid h-full place-items-center text-sm font-bold">{s.name}</span>
      )}
    </div>
  );
}

export default function ServiceRow() {
  const logos = useServiceLogos();
  return (
    <section className="relative -mt-[12vh] md:-mt-[14vh]">
      <SectionHeader title="Browse by service" />
      <Scroller>
        {SERVICES.map((s) => (
          <Link key={s.slug} to={`/browse/provider/${s.slug}`} className="group flex shrink-0 snap-start flex-col items-center gap-2">
            <div className="transition duration-300 group-hover:-translate-y-1 group-hover:scale-105">
              <ServiceTile s={s} logo={logos[s.id]} />
            </div>
            <span className="text-[11px] font-medium text-white/70 group-hover:text-white md:text-xs">{s.name}</span>
          </Link>
        ))}
      </Scroller>
    </section>
  );
}
