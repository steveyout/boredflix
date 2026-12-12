declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export const GA_ID = 'G-PQEDR9JBYK';

export function track(event: string, params: Record<string, unknown> = {}) {
  window.gtag?.('event', event, params);
}

export function pageView(path: string) {
  track('page_view', { page_path: path, page_location: window.location.href, page_title: document.title });
}
