import { useEffect, useState } from 'react';
import { LogIn } from 'lucide-react';
import { setPalette } from '../lib/hooks';
import { actions, useStore, type Settings as S } from '../lib/store';
import { getBrand } from '../lib/brand';
import { useSeo } from '../lib/seo';

const TABS = ['Account', 'Appearance', 'Playback', 'Subtitles', 'Ads'] as const;
type Tab = (typeof TABS)[number];

export default function Settings() {
  const brand = getBrand();
  useSeo({
    title: `Settings – ${brand.name}`,
    description: `Customize appearance, playback, and subtitle preferences on ${brand.name}.`,
    path: '/settings',
    robots: 'noindex, nofollow',
  });
  const [tab, setTab] = useState<Tab>('Appearance');
  const s = useStore((x) => x.settings);
  useEffect(() => setPalette(['#2a2f3a', '#161a22', '#1f2430']), []);

  return (
    <div className="v3-gutter pt-28 md:pt-32">
      <div className="mx-auto max-w-[760px]">
        <h1 className="v3-display text-3xl font-extrabold tracking-tight md:text-[40px]">Settings</h1>
        <div role="tablist" aria-label="Settings sections" className="v3-hscroll mt-6 flex gap-6 overflow-x-auto border-b border-white/[0.08]">
          {TABS.map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`relative shrink-0 pb-3 text-sm font-semibold transition ${tab === t ? 'text-white' : 'text-white/50 hover:text-white/80'}`}
            >
              {t}
              {tab === t && <span className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-amber-300" />}
            </button>
          ))}
        </div>

        <div role="tabpanel" className="mt-6 space-y-3">
          {tab === 'Account' && (
            <Card>
              <div className="flex flex-col items-center gap-3 py-6 text-center">
                <p className="text-lg font-bold">Sign in to sync</p>
                <p className="max-w-sm text-sm text-white/60">Your list, history and settings are stored on this device. Accounts are not set up in this build.</p>
                <button type="button" disabled className="mt-2 flex items-center gap-2 rounded-full bg-white/80 px-5 py-2 text-sm font-semibold text-black opacity-60">
                  <LogIn className="h-4 w-4" /> Sign in
                </button>
              </div>
            </Card>
          )}
          {tab === 'Appearance' && (
            <>
              <Toggle k="trailers" s={s} title="Trailers" desc="Autoplay trailers in the background of detail pages." />
              <Toggle k="imageLogos" s={s} title="Use Image Logos" desc="Show title artwork instead of plain text titles." />
              <Toggle k="spoilerFree" s={s} title="Spoiler-Free Mode" desc="Blur thumbnails and descriptions of unwatched episodes." />
              <Toggle k="reduceMotion" s={s} title="Reduce Motion" desc="Turn off ambient animations and transitions." />
            </>
          )}
          {tab === 'Playback' && (
            <>
              <Toggle k="autoplayNext" s={s} title="Autoplay Next Episode" desc="Automatically start the next episode." />
              <Card>
                <Row title="Seek Time" desc="How far skip forward/back jumps.">
                  <Segmented options={[5, 10, 15, 30].map((n) => ({ v: n, l: `${n}s` }))} value={s.seekTime} onChange={(v) => actions.setSetting('seekTime', v)} />
                </Row>
              </Card>
              <Toggle k="autoSubtitles" s={s} title="Auto Subtitles" desc="Turn on subtitles automatically when available." />
            </>
          )}
          {tab === 'Subtitles' && (
            <>
              <Card>
                <Row title="Font">
                  <Segmented options={['Inter', 'Serif', 'Mono'].map((v) => ({ v, l: v }))} value={s.subFont} onChange={(v) => actions.setSetting('subFont', v)} />
                </Row>
              </Card>
              <Card>
                <Row title="Text Size">
                  <Segmented options={['Small', 'Medium', 'Large'].map((v) => ({ v, l: v }))} value={s.subSize} onChange={(v) => actions.setSetting('subSize', v)} />
                </Row>
              </Card>
              <Card>
                <Row title="Text Color">
                  <div className="flex gap-2">
                    {['#ffffff', '#fde047', '#67e8f9', '#86efac'].map((c) => (
                      <button
                        key={c}
                        type="button"
                        aria-label={`Color ${c}`}
                        aria-pressed={s.subColor === c}
                        onClick={() => actions.setSetting('subColor', c)}
                        className={`h-7 w-7 rounded-full ring-2 ring-offset-2 ring-offset-[#15171c] transition ${s.subColor === c ? 'ring-amber-300' : 'ring-transparent'}`}
                        style={{ background: c }}
                      />
                    ))}
                  </div>
                </Row>
              </Card>
              <Card>
                <Row title="Background">
                  <Segmented options={['None', 'Semi-transparent', 'Solid'].map((v) => ({ v, l: v }))} value={s.subBg} onChange={(v) => actions.setSetting('subBg', v)} />
                </Row>
              </Card>
              <div className="grid h-36 place-items-center rounded-xl bg-[url(https://image.tmdb.org/t/p/w780/8rpDcsfLJypbO6vREc0547VKqEv.jpg)] bg-cover bg-center">
                <span
                  className="rounded px-2 py-1"
                  style={{
                    color: s.subColor,
                    fontFamily: s.subFont === 'Serif' ? 'Georgia, serif' : s.subFont === 'Mono' ? 'ui-monospace, monospace' : 'Inter, sans-serif',
                    fontSize: s.subSize === 'Small' ? 14 : s.subSize === 'Large' ? 22 : 18,
                    background: s.subBg === 'None' ? 'transparent' : s.subBg === 'Solid' ? '#000' : 'rgba(0,0,0,.55)',
                  }}
                >
                  This is how subtitles will look.
                </span>
              </div>
            </>
          )}
          {tab === 'Ads' && (
            <Card>
              <p className="py-4 text-sm text-white/70">This build shows no ads. Nothing to configure here.</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <div className="rounded-xl border border-white/[0.06] bg-white/[0.04] px-4 py-3.5 backdrop-blur-sm">{children}</div>;
}
function Row({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="text-sm font-semibold">{title}</p>
        {desc && <p className="mt-0.5 text-xs text-white/55">{desc}</p>}
      </div>
      {children}
    </div>
  );
}
type BoolKeys = { [K in keyof S]: S[K] extends boolean ? K : never }[keyof S];
function Toggle({ k, s, title, desc }: { k: BoolKeys; s: S; title: string; desc: string }) {
  const on = s[k];
  return (
    <Card>
      <Row title={title} desc={desc}>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-label={title}
          onClick={() => actions.setSetting(k, !on)}
          className={`relative h-6 w-11 rounded-full transition ${on ? 'bg-amber-300' : 'bg-white/15'}`}
        >
          <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition ${on ? 'translate-x-5' : ''}`} />
        </button>
      </Row>
    </Card>
  );
}
function Segmented<T extends string | number>({ options, value, onChange }: { options: { v: T; l: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex rounded-full border border-white/10 bg-white/[0.05] p-0.5">
      {options.map((o) => (
        <button
          key={String(o.v)}
          type="button"
          aria-pressed={o.v === value}
          onClick={() => onChange(o.v)}
          className={`rounded-full px-3 py-1 text-xs font-semibold transition ${o.v === value ? 'bg-white text-black' : 'text-white/70 hover:text-white'}`}
        >
          {o.l}
        </button>
      ))}
    </div>
  );
}
