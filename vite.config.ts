import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function emitGoojaraHtml(): Plugin {
  return {
    name: 'emit-goojara-html',
    enforce: 'post',
    generateBundle(_, bundle) {
      const entry = bundle['index.html'];
      if (!entry || entry.type !== 'asset' || typeof entry.source !== 'string') return;
      const bfTitle = 'BoredFlix – Watch Movies &amp; TV Shows Online Free in HD';
      const gjTitle = 'Goojara – Watch Movies &amp; TV Series Online Free in HD';
      const bfDesc =
        'Watch trending movies, popular TV shows, and top-rated series online in HD on BoredFlix. Browse by genre, streaming service, or search thousands of titles with no signup required.';
      const gjDesc =
        'Stream the latest movies, trending TV series, and top-rated shows online in HD on Goojara. Discover titles by genre or streaming platform and watch instantly without registration.';
      const bfKw =
        'BoredFlix, watch movies online, watch TV shows free, stream HD movies, trending series, free streaming';
      const gjKw =
        'Goojara, goojara movies, watch movies online, watch TV series free, stream HD movies, free streaming';

      const goojaraSource = entry.source
        .replaceAll(bfTitle, gjTitle)
        .replaceAll('BoredFlix – Watch Movies & TV Shows Online Free in HD', 'Goojara – Watch Movies & TV Series Online Free in HD')
        .replaceAll(bfDesc, gjDesc)
        .replaceAll(bfKw, gjKw)
        .replaceAll('https://boredflix.mom', 'https://goojara.ink')
        .replaceAll('BoredFlix', 'Goojara');

      this.emitFile({
        type: 'asset',
        fileName: 'goojara.html',
        source: goojaraSource,
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), emitGoojaraHtml()],
});
