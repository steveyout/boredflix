import { useEffect, useState } from 'react';

export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]): { data: T | undefined; loading: boolean; error: unknown } {
  const [s, setS] = useState<{ data: T | undefined; loading: boolean; error: unknown }>({ data: undefined, loading: true, error: null });
  useEffect(() => {
    let alive = true;
    setS((p) => ({ ...p, loading: true }));
    fn().then(
      (data) => alive && setS({ data, loading: false, error: null }),
      (error) => alive && setS({ data: undefined, loading: false, error }),
    );
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return s;
}

export function useDebounced<T>(v: T, ms = 300) {
  const [d, setD] = useState(v);
  useEffect(() => {
    const t = setTimeout(() => setD(v), ms);
    return () => clearTimeout(t);
  }, [v, ms]);
  return d;
}

/** Shared ambient palette – pages push colours, AmbientBackground reads them. */
type Palette = [string, string, string];
let palette: Palette = ['#1b3a4b', '#0f2a36', '#22303c'];
const subs = new Set<(p: Palette) => void>();
export const setPalette = (p: Palette) => {
  palette = p;
  subs.forEach((s) => s(p));
};
export function usePalette() {
  const [p, setP] = useState(palette);
  useEffect(() => {
    subs.add(setP);
    return () => {
      subs.delete(setP);
    };
  }, []);
  return p;
}

/** Sample an image's dominant tones (TMDB images are CORS-enabled). */
export function paletteFromImage(src: string): Promise<Palette> {
  return new Promise((resolve) => {
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = 24;
        c.height = 14;
        const ctx = c.getContext('2d')!;
        ctx.drawImage(im, 0, 0, 24, 14);
        const d = ctx.getImageData(0, 0, 24, 14).data;
        const avg = (x0: number, x1: number) => {
          let r = 0, g = 0, b = 0, n = 0;
          for (let y = 0; y < 14; y++)
            for (let x = x0; x < x1; x++) {
              const i = (y * 24 + x) * 4;
              r += d[i]; g += d[i + 1]; b += d[i + 2]; n++;
            }
          // darken for a moody backdrop
          const k = 0.55;
          return `rgb(${Math.round((r / n) * k)},${Math.round((g / n) * k)},${Math.round((b / n) * k)})`;
        };
        resolve([avg(0, 8), avg(8, 16), avg(16, 24)]);
      } catch {
        resolve(palette);
      }
    };
    im.onerror = () => resolve(palette);
    im.src = src;
  });
}
