import { lazy, Suspense, useEffect, useState } from 'https://esm.sh/react@19.1.0';
import { createRoot } from 'https://esm.sh/react-dom@19.1.0/client';
import { ErrorBoundary } from './components/ErrorBoundary.js';
import { AppSettingsProvider } from './context.js';
import { html } from './html.js';
import { Loader2 } from './icons.js';
import { LandingPage } from './pages/LandingPage.js';
import { PublicMenuPage } from './pages/PublicMenuPage.js';

const DashboardPage = lazy(() => import('./pages/DashboardPage.js'));

function parseHashRoute(rawHash) {
  const stripped = String(rawHash || '').replace(/^#\/?/, '').replace(/\/+$/, '').trim();
  if (!stripped) {
    return { type: 'landing' };
  }
  if (stripped === 'dashboard') {
    return { type: 'dashboard' };
  }
  const slug = stripped.split('/')[0].toLowerCase();
  return { type: 'public', slug };
}

function RouterView() {
  const [route, setRoute] = useState(() => parseHashRoute(window.location.hash));

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  if (route.type === 'landing') {
    return html`<${LandingPage} />`;
  }

  if (route.type === 'dashboard') {
    return html`
      <${Suspense}
        fallback=${html`
          <div className="min-h-screen flex items-center justify-center bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100">
            <${Loader2} className="w-7 h-7 animate-spin text-emerald-700" />
          </div>
        `}
      >
        <${DashboardPage} />
      </${Suspense}>
    `;
  }

  return html`<${PublicMenuPage} slug=${route.slug} />`;
}

function App() {
  return html`
    <${ErrorBoundary}>
      <${AppSettingsProvider}>
        <${RouterView} />
      </${AppSettingsProvider}>
    </${ErrorBoundary}>
  `;
}

const rootEl = document.getElementById('root');
if (rootEl && window.location.protocol !== 'file:') {
  createRoot(rootEl).render(html`<${App} />`);
}
