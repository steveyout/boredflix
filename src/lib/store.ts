import { useSyncExternalStore } from 'react';
import type { Media, MediaType } from './tmdb';

export interface SavedItem {
  id: number;
  type: MediaType;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  date: string;
  vote_average: number;
  addedAt: number;
}
export interface ProgressItem extends SavedItem {
  season?: number;
  episode?: number;
}

export interface Settings {
  trailers: boolean;
  imageLogos: boolean;
  spoilerFree: boolean;
  reduceMotion: boolean;
  autoplayNext: boolean;
  seekTime: number;
  autoSubtitles: boolean;
  subFont: string;
  subSize: string;
  subColor: string;
  subBg: string;
}

interface State {
  saved: SavedItem[];
  watched: SavedItem[];
  progress: ProgressItem[];
  watchedEpisodes: Record<string, true>; // `${tvId}:${s}:${e}`
  settings: Settings;
}

const DEFAULT: State = {
  saved: [],
  watched: [],
  progress: [],
  watchedEpisodes: {},
  settings: {
    trailers: false,
    imageLogos: true,
    spoilerFree: false,
    reduceMotion: false,
    autoplayNext: true,
    seekTime: 10,
    autoSubtitles: false,
    subFont: 'Inter',
    subSize: 'Medium',
    subColor: '#ffffff',
    subBg: 'Semi-transparent',
  },
};

const KEY = 'boredflix:v1';
let state: State = load();
const listeners = new Set<() => void>();

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT, ...parsed, settings: { ...DEFAULT.settings, ...parsed.settings } };
  } catch {
    return DEFAULT;
  }
}

function set(next: Partial<State>) {
  state = { ...state, ...next };
  localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
}

export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => sel(state),
  );
}

export const toItem = (m: Media & { title?: string; name?: string }, type: MediaType): SavedItem => ({
  id: m.id,
  type,
  title: m.title ?? m.name ?? '',
  poster_path: m.poster_path,
  backdrop_path: m.backdrop_path,
  date: m.release_date || m.first_air_date || '',
  vote_average: m.vote_average,
  addedAt: Date.now(),
});

const same = (a: { id: number; type: MediaType }, id: number, type: MediaType) => a.id === id && a.type === type;

export const actions = {
  toggleSaved(item: SavedItem) {
    const exists = state.saved.some((x) => same(x, item.id, item.type));
    set({ saved: exists ? state.saved.filter((x) => !same(x, item.id, item.type)) : [item, ...state.saved] });
  },
  isSaved: (id: number, type: MediaType) => (s: State) => s.saved.some((x) => same(x, id, type)),
  markWatched(item: SavedItem) {
    set({
      watched: [item, ...state.watched.filter((x) => !same(x, item.id, item.type))],
      progress: state.progress.filter((x) => !same(x, item.id, item.type)),
    });
  },
  removeWatched(id: number, type: MediaType) {
    set({ watched: state.watched.filter((x) => !same(x, id, type)) });
  },
  trackProgress(item: ProgressItem) {
    set({ progress: [item, ...state.progress.filter((x) => !same(x, item.id, item.type))].slice(0, 40) });
  },
  removeProgress(id: number, type: MediaType) {
    set({ progress: state.progress.filter((x) => !same(x, id, type)) });
  },
  toggleEpisode(tv: number, s: number, e: number) {
    const k = `${tv}:${s}:${e}`;
    const next = { ...state.watchedEpisodes };
    if (next[k]) delete next[k];
    else next[k] = true;
    set({ watchedEpisodes: next });
  },
  setEpisodes(tv: number, s: number, eps: number[], value: boolean) {
    const next = { ...state.watchedEpisodes };
    for (const e of eps) {
      const k = `${tv}:${s}:${e}`;
      if (value) next[k] = true;
      else delete next[k];
    }
    set({ watchedEpisodes: next });
  },
  setSetting<K extends keyof Settings>(k: K, v: Settings[K]) {
    set({ settings: { ...state.settings, [k]: v } });
  },
};
