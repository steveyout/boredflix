import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import AmbientBackground from './AmbientBackground';
import { useStore } from '../lib/store';

export default function Layout() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();
  const rm = useStore((s) => s.settings.reduceMotion);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className={`v3-root relative h-screen w-full overflow-hidden text-white ${rm ? 'v3-rm' : ''}`}>
      <AmbientBackground />
      <Navbar scrollRef={scrollRef} />
      <div ref={scrollRef} id="v3-scroll" className="v3-scroll relative z-10 h-full overflow-y-auto overflow-x-hidden overscroll-contain">
        <main className="pb-28 md:pb-16">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
