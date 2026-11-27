import { useState } from 'https://esm.sh/react@19.1.0';
import { useAppSettings } from '../context.js';
import { html } from '../html.js';
import { t } from '../i18n.js';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Globe,
  Minus,
  Moon,
  Plus,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sun,
  UtensilsCrossed,
} from '../icons.js';
import { formatPrice } from '../validation.js';

const HERO_IMG = './assets/images/hero_home_kitchen_1795746693872.jpg';
const BAKERY_IMG = './assets/images/showcase_bakery_tray_1795746694018.jpg';
const GRILL_IMG = './assets/images/showcase_grill_platter_1795746697152.jpg';

function ResilientPhoto({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return html`
      <div className=${`flex flex-col items-center justify-center bg-stone-200 dark:bg-stone-800 text-stone-500 dark:text-stone-400 p-6 ${className}`}>
        <${UtensilsCrossed} className="w-8 h-8 mb-2 opacity-60" />
        <span className="text-xs font-medium text-center">${alt}</span>
      </div>
    `;
  }

  return html`
    <img
      src=${src}
      alt=${alt}
      referrerPolicy="no-referrer"
      onError=${() => setFailed(true)}
      className=${className}
    />
  `;
}

export function LandingPage() {
  const { lang, toggleLang, theme, toggleTheme } = useAppSettings();
  const [sampleCart, setSampleCart] = useState({ dolma: 1, kubba: 2 });

  const sampleDishes = [
    {
      id: 'dolma',
      name: t(lang, 'previewSampleDish1'),
      desc: t(lang, 'previewSampleDish1Desc'),
      price: 18000,
      image: HERO_IMG,
    },
    {
      id: 'kubba',
      name: t(lang, 'previewSampleDish2'),
      desc: t(lang, 'previewSampleDish2Desc'),
      price: 12000,
      image: BAKERY_IMG,
    },
    {
      id: 'tapsi',
      name: t(lang, 'previewSampleDish3'),
      desc: t(lang, 'previewSampleDish3Desc'),
      price: 15000,
      image: GRILL_IMG,
    },
  ];

  const sampleTotal = sampleDishes.reduce(
    (sum, dish) => sum + (sampleCart[dish.id] || 0) * dish.price,
    0
  );

  const sampleQty = Object.values(sampleCart).reduce((a, b) => a + b, 0);

  const updateSampleQty = (id, delta) => {
    setSampleCart((prev) => {
      const next = Math.max(0, Math.min(10, (prev[id] || 0) + delta));
      return { ...prev, [id]: next };
    });
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const DirArrow = lang === 'ar' ? ArrowLeft : ArrowRight;

  return html`
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100">
      <header className="border-b border-stone-200 dark:border-stone-800 bg-stone-50/90 dark:bg-stone-950/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#/"
            className="text-xl font-extrabold tracking-tight text-stone-900 dark:text-stone-100 whitespace-nowrap shrink-0"
          >
            ${t(lang, 'brand')}
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600 dark:text-stone-400">
            <button
              type="button"
              onClick=${() => scrollToSection('how')}
              className="hover:text-stone-900 dark:hover:text-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              ${t(lang, 'navHow')}
            </button>
            <button
              type="button"
              onClick=${() => scrollToSection('preview')}
              className="hover:text-stone-900 dark:hover:text-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              ${t(lang, 'navPreview')}
            </button>
            <button
              type="button"
              onClick=${() => scrollToSection('features')}
              className="hover:text-stone-900 dark:hover:text-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              ${t(lang, 'navFeatures')}
            </button>
            <button
              type="button"
              onClick=${() => scrollToSection('faq')}
              className="hover:text-stone-900 dark:hover:text-stone-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              ${t(lang, 'navFaq')}
            </button>
          </nav>

          <div className="shrink-0">
            <a
              href="#/dashboard"
              className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              ${t(lang, 'openDashboard')}
            </a>
          </div>
        </div>
      </header>

      <main>
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-14 lg:py-16">
          <div className="flex items-center justify-between gap-4 pb-8">
            <div className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">
              <span>${t(lang, 'brand')}</span>
              <span aria-hidden="true" className="mx-2">·</span>
              <span>${t(lang, 'brandEn')}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick=${toggleLang}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-xs font-semibold text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <${Globe} className="w-3.5 h-3.5" />
                <span>${t(lang, 'langSwitch')}</span>
              </button>
              <button
                type="button"
                onClick=${toggleTheme}
                aria-label=${theme === 'dark' ? t(lang, 'lightMode') : t(lang, 'darkMode')}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-xs font-semibold text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                ${theme === 'dark' ? html`<${Sun} className="w-3.5 h-3.5" />` : html`<${Moon} className="w-3.5 h-3.5" />`}
                <span>${theme === 'dark' ? t(lang, 'lightMode') : t(lang, 'darkMode')}</span>
              </button>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <h1
                className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-stone-900 dark:text-stone-50 leading-[1.2]"
                style=${{ textWrap: 'balance' }}
              >
                ${t(lang, 'heroTitle')}
              </h1>

              <p className="text-base sm:text-lg text-stone-600 dark:text-stone-400 leading-relaxed max-w-xl">
                ${t(lang, 'heroSubtitle')}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#/dashboard"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm sm:text-base font-bold transition-colors whitespace-nowrap shrink-0"
                >
                  <span>${t(lang, 'heroPrimaryCta')}</span>
                  <${DirArrow} className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick=${() => scrollToSection('preview')}
                  className="inline-flex items-center justify-center min-h-[48px] px-5 py-3 rounded-xl border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 text-sm sm:text-base font-semibold hover:bg-stone-100 dark:hover:bg-stone-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  ${t(lang, 'heroSecondaryCta')}
                </button>
              </div>

              <div className="pt-4 border-t border-stone-200 dark:border-stone-800 space-y-2.5 text-sm text-stone-700 dark:text-stone-300">
                <div className="flex items-center gap-2.5">
                  <${Check} className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span>${t(lang, 'heroProof1')}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <${Check} className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span>${t(lang, 'heroProof2')}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <${Check} className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span>${t(lang, 'heroProof3')}</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[260px] sm:min-h-[360px] rounded-3xl overflow-hidden border border-stone-200 dark:border-stone-800 bg-stone-200 dark:bg-stone-900">
                <${ResilientPhoto}
                  src=${HERO_IMG}
                  alt=${t(lang, 'previewSampleKitchen')}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        <section id="how" className="border-t border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900/50 py-14 lg:py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100">
                ${t(lang, 'howTitle')}
              </h2>
              <p className="text-stone-600 dark:text-stone-400">${t(lang, 'howSubtitle')}</p>
            </div>

            <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
              <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 p-6 space-y-3">
                <span className="text-sm font-mono-tabular font-bold text-emerald-700 dark:text-emerald-400">
                  ${t(lang, 'step1Num')}
                </span>
                <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100">
                  ${t(lang, 'step1Title')}
                </h3>
                <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                  ${t(lang, 'step1Desc')}
                </p>
              </div>

              <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 p-6 space-y-3">
                <span className="text-sm font-mono-tabular font-bold text-emerald-700 dark:text-emerald-400">
                  ${t(lang, 'step2Num')}
                </span>
                <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100">
                  ${t(lang, 'step2Title')}
                </h3>
                <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                  ${t(lang, 'step2Desc')}
                </p>
              </div>

              <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 p-6 space-y-3">
                <span className="text-sm font-mono-tabular font-bold text-emerald-700 dark:text-emerald-400">
                  ${t(lang, 'step3Num')}
                </span>
                <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100">
                  ${t(lang, 'step3Title')}
                </h3>
                <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                  ${t(lang, 'step3Desc')}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="preview" className="border-t border-stone-200 dark:border-stone-800 py-14 lg:py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5 space-y-5">
              <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
                ${t(lang, 'previewSampleNote')}
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100">
                ${t(lang, 'previewTitle')}
              </h2>
              <p className="text-stone-600 dark:text-stone-400 leading-relaxed">
                ${t(lang, 'previewDesc')}
              </p>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-800 aspect-[4/3]">
                  <${ResilientPhoto}
                    src=${BAKERY_IMG}
                    alt=${t(lang, 'previewSampleDish2')}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-800 aspect-[4/3]">
                  <${ResilientPhoto}
                    src=${GRILL_IMG}
                    alt=${t(lang, 'previewSampleDish3')}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-5 sm:p-7 space-y-5">
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-stone-200 dark:border-stone-800">
                  <div>
                    <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100">
                      ${t(lang, 'previewSampleKitchen')}
                    </h3>
                    <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                      ${t(lang, 'previewSampleCity')}
                    </p>
                  </div>
                  <span className="text-xs font-mono-tabular text-stone-500 dark:text-stone-400" dir="ltr">
                    /#/baghdad-kitchen
                  </span>
                </div>

                <div className="divide-y divide-stone-200 dark:divide-stone-800">
                  ${sampleDishes.map((dish) => {
                    const qty = sampleCart[dish.id] || 0;
                    return html`
                      <div key=${dish.id} className="py-4 first:pt-0 last:pb-0 flex items-center gap-4">
                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden shrink-0 bg-stone-100 dark:bg-stone-800">
                          <${ResilientPhoto}
                            src=${dish.image}
                            alt=${dish.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-sm sm:text-base text-stone-900 dark:text-stone-100 truncate">
                            ${dish.name}
                          </h4>
                          <p className="text-xs text-stone-500 dark:text-stone-400 line-clamp-1 mt-0.5">
                            ${dish.desc}
                          </p>
                          <div className="text-sm font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-1.5">
                            ${formatPrice(dish.price, 'IQD', lang)}
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          ${qty > 0
                            ? html`
                                <button
                                  type="button"
                                  onClick=${() => updateSampleQty(dish.id, -1)}
                                  aria-label="Decrease"
                                  className="w-9 h-9 rounded-lg border border-stone-200 dark:border-stone-700 flex items-center justify-center hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                                >
                                  <${Minus} className="w-4 h-4" />
                                </button>
                                <span className="w-6 text-center text-sm font-bold tabular-nums">
                                  ${qty}
                                </span>
                                <button
                                  type="button"
                                  onClick=${() => updateSampleQty(dish.id, 1)}
                                  aria-label="Increase"
                                  className="w-9 h-9 rounded-lg bg-emerald-700 text-white flex items-center justify-center hover:bg-emerald-800 cursor-pointer"
                                >
                                  <${Plus} className="w-4 h-4" />
                                </button>
                              `
                            : html`
                                <button
                                  type="button"
                                  onClick=${() => updateSampleQty(dish.id, 1)}
                                  className="min-h-[38px] px-3 rounded-lg bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap"
                                >
                                  + ${t(lang, 'addToCart')}
                                </button>
                              `}
                        </div>
                      </div>
                    `;
                  })}
                </div>

                <div className="pt-4 border-t border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-sm">
                    <span className="text-stone-500 dark:text-stone-400">
                      ${sampleQty} ${t(lang, 'itemsCountLabel')} · ${t(lang, 'subtotalLabel')}:${' '}
                    </span>
                    <strong className="text-stone-900 dark:text-stone-100 tabular-nums">
                      ${formatPrice(sampleTotal, 'IQD', lang)}
                    </strong>
                  </div>
                  <a
                    href="#/dashboard"
                    className="inline-flex items-center justify-center min-h-[42px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    ${t(lang, 'createMenuNow')}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="border-t border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900/50 py-14 lg:py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-14">
            <div className="space-y-8">
              <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100">
                ${t(lang, 'featuresTitle')}
              </h2>

              <div className="grid md:grid-cols-3 gap-8">
                <div className="space-y-2.5">
                  <${ShieldCheck} className="w-6 h-6 text-emerald-700 dark:text-emerald-400" />
                  <h3 className="text-lg font-bold">${t(lang, 'feat1Title')}</h3>
                  <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                    ${t(lang, 'feat1Desc')}
                  </p>
                </div>
                <div className="space-y-2.5">
                  <${QrCode} className="w-6 h-6 text-emerald-700 dark:text-emerald-400" />
                  <h3 className="text-lg font-bold">${t(lang, 'feat2Title')}</h3>
                  <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                    ${t(lang, 'feat2Desc')}
                  </p>
                </div>
                <div className="space-y-2.5">
                  <${Smartphone} className="w-6 h-6 text-emerald-700 dark:text-emerald-400" />
                  <h3 className="text-lg font-bold">${t(lang, 'feat3Title')}</h3>
                  <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                    ${t(lang, 'feat3Desc')}
                  </p>
                </div>
              </div>
            </div>

            <div id="faq" className="pt-10 border-t border-stone-200 dark:border-stone-800 space-y-6">
              <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-100">
                ${t(lang, 'faqTitle')}
              </h2>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 p-5 space-y-2">
                  <h3 className="font-bold text-stone-900 dark:text-stone-100">${t(lang, 'faq1Q')}</h3>
                  <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">${t(lang, 'faq1A')}</p>
                </div>
                <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 p-5 space-y-2">
                  <h3 className="font-bold text-stone-900 dark:text-stone-100">${t(lang, 'faq2Q')}</h3>
                  <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">${t(lang, 'faq2A')}</p>
                </div>
                <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-900 p-5 space-y-2">
                  <h3 className="font-bold text-stone-900 dark:text-stone-100">${t(lang, 'faq3Q')}</h3>
                  <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">${t(lang, 'faq3A')}</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-stone-200 dark:border-stone-800 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-stone-500 dark:text-stone-400">
          <p>${t(lang, 'footerText')}</p>
          <div className="flex items-center gap-4">
            <a href="#/dashboard" className="hover:text-stone-900 dark:hover:text-stone-100 font-medium">
              ${t(lang, 'openDashboard')}
            </a>
            <button type="button" onClick=${toggleLang} className="hover:text-stone-900 dark:hover:text-stone-100 cursor-pointer">
              ${t(lang, 'langSwitch')}
            </button>
            <button type="button" onClick=${toggleTheme} className="hover:text-stone-900 dark:hover:text-stone-100 cursor-pointer">
              ${theme === 'dark' ? t(lang, 'lightMode') : t(lang, 'darkMode')}
            </button>
          </div>
        </div>
      </footer>
    </div>
  `;
}
