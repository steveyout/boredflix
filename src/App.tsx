import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { pageView } from './lib/analytics';
import Layout from './components/Layout';
import Home from './pages/Home';
import Browse from './pages/Browse';
import Provider from './pages/Provider';
import Search from './pages/Search';
import Detail from './pages/Detail';
import Library from './pages/Library';
import Settings from './pages/Settings';
import Watch from './pages/Watch';

export default function App() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    pageView(pathname + search);
  }, [pathname, search]);

  return (
    <Routes>
      <Route path="/watch/movie/:id" element={<Watch type="movie" />} />
      <Route path="/watch/tv/:id/:season/:episode" element={<Watch type="tv" />} />
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="/browse/movies" element={<Browse type="movie" />} />
        <Route path="/browse/tv" element={<Browse type="tv" />} />
        <Route path="/browse/provider/:slug" element={<Provider />} />
        <Route path="/search" element={<Search />} />
        <Route path="/movie/:id/:slug?" element={<Detail type="movie" />} />
        <Route path="/tv/:id/:slug?" element={<Detail type="tv" />} />
        <Route path="/library" element={<Library />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Home />} />
      </Route>
    </Routes>
  );
}
