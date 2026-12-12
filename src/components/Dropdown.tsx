import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface Option {
  value: string;
  label: string;
}

export default function Dropdown({
  label,
  value,
  options,
  onChange,
  dot,
}: {
  label: string;
  value: string;
  options: Option[];
  onChange: (v: string) => void;
  dot?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = options.find((o) => o.value === value);
  const active = value !== '' && current;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`flex min-w-[100px] items-center justify-between gap-3 rounded-full border px-3.5 py-2 text-[13px] font-medium transition md:min-w-[124px] ${
          active ? 'border-white/25 bg-white/[0.13] text-white' : 'border-white/15 bg-white/[0.07] text-white/85 hover:bg-white/[0.13]'
        }`}
      >
        <span className="flex items-center gap-2 truncate">
          {dot && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
          {active ? current.label : label}
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-white/60 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label={label}
          className="absolute right-0 z-40 mt-2 max-h-72 w-52 overflow-y-auto rounded-2xl border border-white/[0.09] bg-[#15171c]/90 p-1.5 shadow-[0_10px_40px_rgba(0,0,0,0.5)] backdrop-blur-2xl"
        >
          {options.map((o) => (
            <li key={o.value} role="option" aria-selected={o.value === value}>
              <button
                type="button"
                onClick={() => {
                  onChange(o.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition hover:bg-white/[0.08] ${o.value === value ? 'text-white' : 'text-white/75'}`}
              >
                {o.label}
                {o.value === value && <Check className="h-4 w-4 text-amber-300" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
