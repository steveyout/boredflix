export interface Brand {
  id: 'boredflix' | 'goojara';
  name: string;
  domain: string;
  origin: string;
  title: string;
  description: string;
  keywords: string;
}

export const BRANDS: Record<Brand['id'], Brand> = {
  boredflix: {
    id: 'boredflix',
    name: 'BoredFlix',
    domain: 'boredflix.mom',
    origin: 'https://boredflix.mom',
    title: 'BoredFlix – Watch Movies & TV Shows Online Free in HD',
    description:
      'Watch trending movies, popular TV shows, and top-rated series online in HD on BoredFlix. Browse by genre, streaming service, or search thousands of titles with no signup required.',
    keywords:
      'BoredFlix, watch movies online, watch TV shows free, stream HD movies, trending series, free streaming',
  },
  goojara: {
    id: 'goojara',
    name: 'Goojara',
    domain: 'goojara.ink',
    origin: 'https://goojara.ink',
    title: 'Goojara – Watch Movies & TV Series Online Free in HD',
    description:
      'Stream the latest movies, trending TV series, and top-rated shows online in HD on Goojara. Discover titles by genre or streaming platform and watch instantly without registration.',
    keywords:
      'Goojara, goojara movies, watch movies online, watch TV series free, stream HD movies, free streaming',
  },
};

export function getBrand(hostname = typeof window !== 'undefined' ? window.location.hostname : ''): Brand {
  return hostname.toLowerCase().includes('goojara') ? BRANDS.goojara : BRANDS.boredflix;
}
