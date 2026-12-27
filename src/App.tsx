import { lazy, Suspense, useEffect } from 'react';
import { HashRouter, MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { tr, useLang } from './i18n';
import Toasts from './components/common/Toasts';
import Navbar from './components/navigation/Navbar';
import AccountSession from './pages/Authentication/AccountSession';
import Auth from './pages/Authentication/Auth';
import { Forgot, Reset } from './pages/Authentication/Password';
import Dashboard from './pages/Dashboard/Dashboard';
import Home from './pages/Home/Home';
import { useStore } from './store/useStore';

const Builder = lazy(() => import('./pages/Builder/Builder'));
const Templates = lazy(() => import('./pages/Templates/Templates'));

function Pages() {
  const lang = useLang((s) => s.lang);
  const location = useLocation();
  useEffect(() => {
    // Links to a homepage section do their own scrolling.
    if (!(location.state as { section?: string } | null)?.section) window.scrollTo(0, 0);
  }, [location.pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <main key={`${location.pathname}:${lang}`} className="page">
      <Suspense fallback={<div className="center"><span className="spinner" aria-label={tr('Loading', 'Chargement')} /></div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/templates" element={<Templates />} />
          <Route path="/builder" element={<Builder />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/login" element={<Auth mode="login" />} />
          <Route path="/signup" element={<Auth mode="signup" />} />
          <Route path="/forgot" element={<Forgot />} />
          <Route path="/reset" element={<Reset />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </Suspense>
    </main>
  );
}

// Sandboxed artifact hosts do not pass "#/path" addresses through, so routes stay in memory there.
const Router = 'claude' in window ? MemoryRouter : HashRouter;

export default function App() {
  const theme = useStore((s) => s.theme);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  const lang = useLang((s) => s.lang);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = tr('CVCraft – CV Builder', 'CVCraft – Créateur de CV', lang);
  }, [lang]);
  return (
    <Router>
      <Navbar />
      <AccountSession />
      <Pages />
      <Toasts />
    </Router>
  );
}
