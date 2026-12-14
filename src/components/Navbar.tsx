import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Bookmark, Clapperboard, House, LogIn, MessageCircle, Search, Settings, Tv } from 'lucide-react';
import { getBrand } from '../lib/brand';

const LINKS = [
  { to: '/', label: 'Home', icon: House },
  { to: '/browse/movies', label: 'Movies', icon: Clapperboard },
  { to: '/browse/tv', label: 'Shows', icon: Tv },
  { to: '/library', label: 'My List', icon: Bookmark },
];

function activeIndex(path: string) {
  if (path === '/') return 0;
  if (path.startsWith('/browse/movies') || path.startsWith('/movie/')) return 1;
  if (path.startsWith('/browse/tv') || path.startsWith('/tv/')) return 2;
  if (path.startsWith('/library')) return 3;
  return -1;
}

export default function Navbar({ scrollRef }: { scrollRef: RefObject<HTMLDivElement | null> }) {
  const { pathname } = useLocation();
  const nav = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const idx = activeIndex(pathname);
  const isDetail = /^\/(movie|tv)\//.test(pathname);
  const brand = getBrand();

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const on = () => setScrolled(el.scrollTop > 40);
    el.addEventListener('scroll', on, { passive: true });
    return () => el.removeEventListener('scroll', on);
  }, [scrollRef]);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
        <div className={`absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/55 to-transparent transition-opacity duration-500 ${scrolled ? 'opacity-100' : 'opacity-70'}`} />
        <div className="v3-gutter relative flex items-center justify-between pt-4 md:pt-5">
          <div className="pointer-events-auto flex items-center gap-3">
            {isDetail && (
              <button
                type="button"
                onClick={() => (window.history.length > 1 ? nav(-1) : nav('/'))}
                aria-label="Go back"
                className="grid h-10 w-10 place-items-center rounded-full text-white/90 transition hover:bg-white/10"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            )}
            <Link to="/" aria-label={`${brand.name} home`} className="block">
              <img src="/logo.svg" alt={brand.name} className="h-[42px] w-auto drop-shadow-[0_4px_12px_rgba(0,0,0,0.4)] md:h-[50px]" />
            </Link>
          </div>

          <div className="pointer-events-auto flex items-center">
            <DesktopNav idx={idx} pathname={pathname} />
            {/* Mobile: search + settings only */}
            <div className="flex items-center gap-1 rounded-full border border-white/[0.09] bg-white/[0.06] p-1 shadow-[0_10px_40px_rgba(0,0,0,0.35)] backdrop-blur-2xl backdrop-saturate-150 md:hidden">
              <IconLink to="/search" label="Search" active={pathname === '/search'} icon={Search} />
              <SettingsMenu id="settings-menu-m" />
            </div>
          </div>
        </div>
      </header>

      {/* Mobile bottom nav */}
      <nav
        aria-label="Main mobile"
        className="fixed inset-x-3 bottom-3 z-50 flex items-center justify-around rounded-full border border-white/[0.09] bg-black/45 p-1.5 shadow-[0_10px_40px_rgba(0,0,0,0.35)] backdrop-blur-2xl backdrop-saturate-150 md:hidden"
      >
        {LINKS.map((l, i) => (
          <Link
            key={l.to}
            to={l.to}
            aria-current={i === idx ? 'page' : undefined}
            className={`flex flex-1 flex-col items-center gap-0.5 rounded-full py-1.5 text-[11px] font-semibold transition ${i === idx ? 'bg-white text-black' : 'text-white/75'}`}
          >
            <l.icon className="h-[18px] w-[18px]" />
            {l.label}
          </Link>
        ))}
      </nav>
    </>
  );
}

function DesktopNav({ idx, pathname }: { idx: number; pathname: string }) {
  const refs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const el = idx >= 0 ? refs.current[idx] : null;
      setPill(el ? { x: el.offsetLeft, w: el.offsetWidth } : null);
    };
    measure();
    const t = setTimeout(measure, 300); // after fonts settle
    window.addEventListener('resize', measure);
    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', measure);
    };
  }, [idx]);

  return (
    <nav
      aria-label="Main"
      className="relative hidden items-center gap-0.5 rounded-full border border-white/[0.09] bg-white/[0.06] p-1 shadow-[0_10px_40px_rgba(0,0,0,0.35)] backdrop-blur-2xl backdrop-saturate-150 md:flex"
    >
      <span
        aria-hidden
        className="v3-navpill absolute top-1 bottom-1 left-0 rounded-full bg-white"
        style={{ width: pill?.w ?? 0, transform: `translateX(${pill?.x ?? 0}px)`, opacity: pill ? 1 : 0 }}
      />
      {LINKS.map((l, i) => (
        <NavLink
          key={l.to}
          to={l.to}
          end={l.to === '/'}
          ref={(el) => {
            refs.current[i] = el;
          }}
          aria-current={i === idx ? 'page' : undefined}
          className={`relative z-10 flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold transition-colors duration-300 ${i === idx ? 'text-black' : 'text-white/75 hover:text-white'}`}
        >
          {i === idx && <l.icon className="h-4 w-4" />}
          {l.label}
        </NavLink>
      ))}
      <span className="mx-1.5 h-5 w-px bg-white/15" />
      <IconLink to="/search" label="Search" active={pathname === '/search'} icon={Search} />
      <SettingsMenu id="settings-menu" />
    </nav>
  );
}

function IconLink({ to, label, active, icon: Icon }: { to: string; label: string; active: boolean; icon: typeof Search }) {
  return (
    <Link
      to={to}
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      className={`relative z-10 grid h-9 w-9 place-items-center rounded-full transition ${active ? 'bg-white text-black shadow-[0_0_16px_1px_rgba(255,255,255,0.18)]' : 'text-white/80 hover:text-white'}`}
    >
      <Icon className="h-4 w-4" />
    </Link>
  );
}

function SettingsMenu({ id }: { id: string }) {
  const nav = useNavigate();
  const pop = useRef<HTMLDivElement>(null);
  const close = () => pop.current?.hidePopover();
  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        aria-label="Settings menu"
        className="relative z-10 grid h-9 w-9 place-items-center rounded-full text-white/80 transition hover:text-white"
      >
        <Settings className="h-4 w-4" />
      </button>
      <div
        ref={pop}
        id={id}
        popover="auto"
        className="fixed top-[72px] right-[var(--v3-gutter)] w-56 rounded-2xl border border-white/[0.09] bg-[#15171c]/80 p-1.5 text-white shadow-[0_10px_40px_rgba(0,0,0,0.5)] backdrop-blur-2xl backdrop-saturate-150"
      >
        <MenuItem icon={LogIn} label="Sign in" onClick={() => { close(); nav('/settings'); }} />
        <div className="my-1 h-px bg-white/[0.08]" />
        <MenuItem icon={Settings} label="Settings" onClick={() => { close(); nav('/settings'); }} />
        <MenuItem icon={MessageCircle} label="Join Discord" onClick={() => { close(); window.open('https://discord.com', '_blank', 'noopener'); }} />
      </div>
    </>
  );
}

function MenuItem({ icon: Icon, label, onClick }: { icon: typeof Search; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-white/85 transition hover:bg-white/[0.08] hover:text-white">
      <Icon className="h-4 w-4 text-white/60" />
      {label}
    </button>
  );
}
