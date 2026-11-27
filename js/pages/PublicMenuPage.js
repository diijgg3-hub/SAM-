import { useEffect, useMemo, useState } from 'https://esm.sh/react@19.1.0';
import { useAppSettings } from '../context.js';
import { getPublicMenuItems, getPublicRestaurant } from '../firestoreService.js';
import { html } from '../html.js';
import { CURRENCY_LABELS, t } from '../i18n.js';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Globe,
  Instagram,
  MapPin,
  MessageCircle,
  Minus,
  Moon,
  Phone,
  Plus,
  Send,
  ShoppingBag,
  Sun,
  Trash2,
  UtensilsCrossed,
  X,
} from '../icons.js';
import {
  buildArabicOrderMessage,
  buildSafeExternalUrl,
  formatPrice,
} from '../validation.js';

export function PublicMenuPage({ slug }) {
  const { lang, toggleLang, theme, toggleTheme } = useAppSettings();

  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const [restaurant, setRestaurant] = useState(null);
  const [items, setItems] = useState([]);

  const [selectedCategory, setSelectedCategory] = useState('__all__');
  const [cart, setCart] = useState({});
  const [cartOpen, setCartOpen] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [orderNote, setOrderNote] = useState('');
  const [checkoutError, setCheckoutError] = useState(null);
  const [preparedOrderText, setPreparedOrderText] = useState(null);
  const [orderCopied, setOrderCopied] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorMsg(null);
    setRestaurant(null);
    setItems([]);
    setCart({});
    setSelectedCategory('__all__');
    setPreparedOrderText(null);

    (async () => {
      try {
        const rest = await getPublicRestaurant(slug);
        if (!active) return;
        if (!rest) {
          setRestaurant(null);
          setLoading(false);
          return;
        }
        const menuItems = await getPublicMenuItems(slug);
        if (!active) return;
        setRestaurant(rest);
        setItems(menuItems);
      } catch (err) {
        if (!active) return;
        const msg = err && err.message ? err.message : '';
        if (msg.toLowerCase().includes('quota exceeded')) {
          setErrorMsg(t(lang, 'errQuota'));
        } else {
          setErrorMsg(t(lang, 'errGeneric'));
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [slug]);

  const categories = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const item of items) {
      if (item.category && !seen.has(item.category)) {
        seen.add(item.category);
        list.push(item.category);
      }
    }
    return list;
  }, [items]);

  const groupedSections = useMemo(() => {
    const activeCats =
      selectedCategory === '__all__' ? categories : categories.filter((c) => c === selectedCategory);
    return activeCats.map((cat) => ({
      category: cat,
      items: items.filter((item) => item.category === cat),
    }));
  }, [categories, items, selectedCategory]);

  const cartEntries = useMemo(() => {
    const list = [];
    for (const item of items) {
      const qty = cart[item.id] || 0;
      if (qty > 0 && item.available) {
        list.push({ item, quantity: qty });
      }
    }
    return list;
  }, [items, cart]);

  const totalItemsCount = useMemo(
    () => cartEntries.reduce((sum, entry) => sum + entry.quantity, 0),
    [cartEntries]
  );

  const cartTotal = useMemo(
    () => cartEntries.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0),
    [cartEntries]
  );

  const updateCartQty = (item, delta) => {
    if (!item.available) return;
    setPreparedOrderText(null);
    setCart((prev) => {
      const nextQty = Math.max(0, Math.min(99, (prev[item.id] || 0) + delta));
      if (nextQty === 0) {
        const copy = { ...prev };
        delete copy[item.id];
        return copy;
      }
      return { ...prev, [item.id]: nextQty };
    });
  };

  const clearCart = () => {
    setCart({});
    setPreparedOrderText(null);
    setCheckoutError(null);
  };

  const hasCustomerInfo = customerName.trim().length > 0 && customerAddress.trim().length > 0;

  const orderMessage = useMemo(() => {
    if (!restaurant || cartEntries.length === 0) return '';
    return buildArabicOrderMessage({
      restaurantName: restaurant.name,
      currency: restaurant.currency,
      cart: cartEntries,
      total: cartTotal,
      customerName: customerName.trim() || '---',
      customerAddress: customerAddress.trim() || '---',
      note: orderNote.trim(),
    });
  }, [restaurant, cartEntries, cartTotal, customerName, customerAddress, orderNote]);

  const whatsappOrderUrl = useMemo(() => {
    if (!restaurant || !restaurant.contact.phone || !hasCustomerInfo || cartEntries.length === 0) {
      return null;
    }
    return buildSafeExternalUrl('whatsapp', restaurant.contact.phone, orderMessage);
  }, [restaurant, hasCustomerInfo, cartEntries.length, orderMessage]);

  const handlePrepareSocialOrder = () => {
    if (!hasCustomerInfo) {
      setCheckoutError(t(lang, 'errCustomerRequired'));
      return;
    }
    setCheckoutError(null);
    setPreparedOrderText(orderMessage);
  };

  const handleCopyOrder = async () => {
    const text = preparedOrderText || orderMessage;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setOrderCopied(true);
    setTimeout(() => setOrderCopied(false), 2200);
  };

  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  const TopBar = html`
    <header className="sticky top-0 z-30 h-14 border-b border-stone-200 dark:border-stone-800 bg-stone-50/90 dark:bg-stone-950/90 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-4 h-full flex items-center justify-between gap-3">
        <a
          href="#/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-700 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100 whitespace-nowrap shrink-0"
        >
          <${BackIcon} className="w-4 h-4" />
          <span>${t(lang, 'brand')}</span>
        </a>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick=${toggleLang}
            className="inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-xs font-semibold hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
          >
            <${Globe} className="w-3.5 h-3.5" />
            <span>${t(lang, 'langSwitch')}</span>
          </button>
          <button
            type="button"
            onClick=${toggleTheme}
            aria-label=${theme === 'dark' ? t(lang, 'lightMode') : t(lang, 'darkMode')}
            className="inline-flex items-center justify-center min-h-[36px] min-w-[36px] rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
          >
            ${theme === 'dark' ? html`<${Sun} className="w-4 h-4" />` : html`<${Moon} className="w-4 h-4" />`}
          </button>
        </div>
      </div>
    </header>
  `;

  if (loading) {
    return html`
      <div className="min-h-screen bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100">
        ${TopBar}
        <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
          <div className="h-28 rounded-2xl bg-stone-200 dark:bg-stone-800 animate-pulse"></div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            ${[1, 2, 3, 4, 5, 6].map((n) => html`<div key=${n} className="h-44 rounded-2xl bg-stone-200 dark:bg-stone-800 animate-pulse"></div>`)}
          </div>
          <p className="text-center text-sm text-stone-500 dark:text-stone-400">
            ${t(lang, 'loadingMenu')}
          </p>
        </main>
      </div>
    `;
  }

  if (errorMsg) {
    return html`
      <div className="min-h-screen bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100">
        ${TopBar}
        <main className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="text-xl font-bold">${errorMsg}</h1>
          <a
            href="#/"
            className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-semibold"
          >
            ${t(lang, 'backHome')}
          </a>
        </main>
      </div>
    `;
  }

  if (!restaurant) {
    return html`
      <div className="min-h-screen bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100">
        ${TopBar}
        <main className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-stone-200 dark:bg-stone-800 flex items-center justify-center text-stone-500">
            <${UtensilsCrossed} className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-extrabold">${t(lang, 'notFoundTitle')}</h1>
          <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
            ${t(lang, 'notFoundDesc')}
          </p>
          <div className="pt-2">
            <a
              href="#/"
              className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors"
            >
              ${t(lang, 'backHome')}
            </a>
          </div>
        </main>
      </div>
    `;
  }

  const telUrl = buildSafeExternalUrl('tel', restaurant.contact.phone);
  const waUrl = buildSafeExternalUrl('whatsapp', restaurant.contact.phone);
  const igUrl = buildSafeExternalUrl('instagram', restaurant.contact.instagram);
  const tgUrl = buildSafeExternalUrl('telegram', restaurant.contact.telegram);
  const fbUrl = buildSafeExternalUrl('facebook', restaurant.contact.facebook);
  const ttUrl = buildSafeExternalUrl('tiktok', restaurant.contact.tiktok);

  const socialButtons = [
    igUrl ? { key: 'ig', label: t(lang, 'instagramBtn'), url: igUrl } : null,
    tgUrl ? { key: 'tg', label: t(lang, 'telegramBtn'), url: tgUrl } : null,
    fbUrl ? { key: 'fb', label: t(lang, 'facebookBtn'), url: fbUrl } : null,
    ttUrl ? { key: 'tt', label: t(lang, 'tiktokBtn'), url: ttUrl } : null,
  ].filter(Boolean);

  const currencyInfo = CURRENCY_LABELS[restaurant.currency] || CURRENCY_LABELS.other;

  return html`
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100 pb-28">
      ${TopBar}

      <main className="max-w-5xl mx-auto px-4 pt-6 space-y-6">
        <section className="rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-5 sm:p-7 space-y-5">
          <div className="flex items-start gap-4">
            ${restaurant.logo
              ? html`
                  <img
                    src=${restaurant.logo}
                    alt=${restaurant.name}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-stone-200 dark:border-stone-800 shrink-0"
                  />
                `
              : html`
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-emerald-700 text-white flex items-center justify-center text-2xl font-extrabold shrink-0">
                    ${restaurant.name.slice(0, 1)}
                  </div>
                `}

            <div className="flex-1 min-w-0 space-y-1.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 dark:text-stone-50 leading-tight">
                ${restaurant.name}
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-stone-500 dark:text-stone-400">
                <span className="inline-flex items-center gap-1">
                  <${MapPin} className="w-3.5 h-3.5" />
                  <span>${restaurant.city}</span>
                </span>
                ${restaurant.currency !== 'other' && html`
                  <span aria-hidden="true">·</span>
                  <span>${lang === 'ar' ? currencyInfo.ar : currencyInfo.en}</span>
                `}
              </div>
              ${restaurant.description && html`
                <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed pt-1">
                  ${restaurant.description}
                </p>
              `}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            ${waUrl && html`
              <a
                href=${waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <${MessageCircle} className="w-4 h-4" />
                <span>${t(lang, 'whatsappBtn')}</span>
              </a>
            `}
            ${telUrl && html`
              <a
                href=${telUrl}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <${Phone} className="w-4 h-4" />
                <span>${t(lang, 'callBtn')}</span>
              </a>
            `}
            ${igUrl && html`
              <a
                href=${igUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <${Instagram} className="w-4 h-4" />
                <span>${t(lang, 'instagramBtn')}</span>
              </a>
            `}
            ${tgUrl && html`
              <a
                href=${tgUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <${Send} className="w-4 h-4" />
                <span>${t(lang, 'telegramBtn')}</span>
              </a>
            `}
            ${fbUrl && html`
              <a
                href=${fbUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <${ExternalLink} className="w-4 h-4" />
                <span>${t(lang, 'facebookBtn')}</span>
              </a>
            `}
            ${ttUrl && html`
              <a
                href=${ttUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <${ExternalLink} className="w-4 h-4" />
                <span>${t(lang, 'tiktokBtn')}</span>
              </a>
            `}
          </div>
        </section>

        ${categories.length > 0 && html`
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            <button
              type="button"
              onClick=${() => setSelectedCategory('__all__')}
              className=${`min-h-[42px] px-4 py-2 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === '__all__'
                  ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
                  : 'bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              ${t(lang, 'allCategories')}
            </button>
            ${categories.map((cat) => html`
              <button
                key=${cat}
                type="button"
                onClick=${() => setSelectedCategory(cat)}
                className=${`min-h-[42px] px-4 py-2 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900'
                    : 'bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                ${cat}
              </button>
            `)}
          </div>
        `}

        ${items.length === 0
          ? html`
              <section className="rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-10 text-center space-y-2">
                <${UtensilsCrossed} className="w-8 h-8 mx-auto text-stone-400" />
                <h2 className="text-lg font-bold">${t(lang, 'emptyMenuTitle')}</h2>
                <p className="text-sm text-stone-500 dark:text-stone-400">${t(lang, 'emptyMenuDesc')}</p>
              </section>
            `
          : html`
              <div className="space-y-8">
                ${groupedSections.map((section) => html`
                  <section key=${section.category} className="space-y-4">
                    <h2 className="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100">
                      ${section.category}
                    </h2>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      ${section.items.map((item) => {
                        const qty = cart[item.id] || 0;
                        const isAvailable = item.available;

                        return html`
                          <article
                            key=${item.id}
                            className=${`rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 overflow-hidden flex flex-col ${
                              !isAvailable ? 'opacity-55 grayscale-[40%]' : ''
                            }`}
                          >
                            ${item.image && html`
                              <div className="aspect-[4/3] bg-stone-100 dark:bg-stone-800 overflow-hidden">
                                <img
                                  src=${item.image}
                                  alt=${item.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            `}

                            <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                              <div className="space-y-1.5">
                                <h3 className="font-bold text-base text-stone-900 dark:text-stone-100">
                                  ${item.name}
                                </h3>
                                ${item.description && html`
                                  <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 leading-relaxed line-clamp-2">
                                    ${item.description}
                                  </p>
                                `}
                              </div>

                              <div className="flex items-center justify-between gap-3 pt-2 border-t border-stone-100 dark:border-stone-800">
                                <span className="font-bold text-base text-emerald-700 dark:text-emerald-400 tabular-nums">
                                  ${formatPrice(item.price, restaurant.currency, lang)}
                                </span>

                                ${!isAvailable
                                  ? html`
                                      <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                                        ${t(lang, 'unavailableLabel')}
                                      </span>
                                    `
                                  : qty > 0
                                    ? html`
                                        <div className="flex items-center gap-1.5">
                                          <button
                                            type="button"
                                            onClick=${() => updateCartQty(item, -1)}
                                            aria-label="Remove one"
                                            className="w-10 h-10 rounded-xl border border-stone-200 dark:border-stone-700 flex items-center justify-center hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                                          >
                                            <${Minus} className="w-4 h-4" />
                                          </button>
                                          <span className="w-7 text-center font-bold text-sm tabular-nums">
                                            ${qty}
                                          </span>
                                          <button
                                            type="button"
                                            onClick=${() => updateCartQty(item, 1)}
                                            aria-label="Add one"
                                            className="w-10 h-10 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white flex items-center justify-center cursor-pointer"
                                          >
                                            <${Plus} className="w-4 h-4" />
                                          </button>
                                        </div>
                                      `
                                    : html`
                                        <button
                                          type="button"
                                          onClick=${() => updateCartQty(item, 1)}
                                          className="min-h-[42px] px-4 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs sm:text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
                                        >
                                          + ${t(lang, 'addToCart')}
                                        </button>
                                      `}
                              </div>
                            </div>
                          </article>
                        `;
                      })}
                    </div>
                  </section>
                `)}
              </div>
            `}

        <footer className="pt-8 pb-4 text-center text-xs text-stone-500 dark:text-stone-400">
          <a href="#/" className="hover:underline">
            ${t(lang, 'poweredBy')}
          </a>
        </footer>
      </main>

      ${totalItemsCount > 0 && !cartOpen && html`
        <div className="fixed bottom-0 left-0 right-0 z-40 p-3 bg-stone-50/95 dark:bg-stone-950/95 backdrop-blur-md border-t border-stone-200 dark:border-stone-800">
          <div className="max-w-3xl mx-auto">
            <button
              type="button"
              onClick=${() => setCartOpen(true)}
              className="w-full h-12 px-4 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white flex items-center justify-between gap-4 font-bold text-sm sm:text-base transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <${ShoppingBag} className="w-5 h-5" />
                <span>${t(lang, 'viewOrderBtn')} (${totalItemsCount})</span>
              </span>
              <span className="tabular-nums">
                ${formatPrice(cartTotal, restaurant.currency, lang)}
              </span>
            </button>
          </div>
        </div>
      `}

      ${cartOpen && html`
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-label=${t(lang, 'cartTitle')}
            className="w-full sm:max-w-lg max-h-[90vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between gap-4">
              <h2 className="text-lg font-extrabold">${t(lang, 'cartTitle')}</h2>
              <div className="flex items-center gap-2">
                ${cartEntries.length > 0 && html`
                  <button
                    type="button"
                    onClick=${clearCart}
                    className="inline-flex items-center gap-1 text-xs font-medium text-stone-500 hover:text-red-600 dark:hover:text-red-400 px-2 py-1.5 cursor-pointer"
                  >
                    <${Trash2} className="w-3.5 h-3.5" />
                    <span>${t(lang, 'clearCart')}</span>
                  </button>
                `}
                <button
                  type="button"
                  onClick=${() => setCartOpen(false)}
                  aria-label=${t(lang, 'close')}
                  className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                >
                  <${X} className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-5 overflow-y-auto space-y-5">
              ${cartEntries.length === 0
                ? html`
                    <p className="text-sm text-stone-500 dark:text-stone-400 text-center py-8">
                      ${t(lang, 'cartEmpty')}
                    </p>
                  `
                : html`
                    <div className="divide-y divide-stone-200 dark:divide-stone-800">
                      ${cartEntries.map(({ item, quantity }) => html`
                        <div key=${item.id} className="py-3 first:pt-0 flex items-center justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="font-semibold text-sm text-stone-900 dark:text-stone-100 truncate">
                              ${item.name}
                            </div>
                            <div className="text-xs text-stone-500 dark:text-stone-400 tabular-nums mt-0.5">
                              ${formatPrice(item.price * quantity, restaurant.currency, lang)}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick=${() => updateCartQty(item, -1)}
                              aria-label="Decrease"
                              className="w-9 h-9 rounded-lg border border-stone-200 dark:border-stone-700 flex items-center justify-center hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                            >
                              <${Minus} className="w-4 h-4" />
                            </button>
                            <span className="w-6 text-center text-sm font-bold tabular-nums">
                              ${quantity}
                            </span>
                            <button
                              type="button"
                              onClick=${() => updateCartQty(item, 1)}
                              aria-label="Increase"
                              className="w-9 h-9 rounded-lg bg-emerald-700 text-white flex items-center justify-center hover:bg-emerald-800 cursor-pointer"
                            >
                              <${Plus} className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      `)}
                    </div>

                    <div className="flex items-center justify-between py-3 px-4 rounded-xl bg-stone-100 dark:bg-stone-800/80 font-bold">
                      <span>${t(lang, 'subtotalLabel')}</span>
                      <span className="text-emerald-700 dark:text-emerald-400 tabular-nums">
                        ${formatPrice(cartTotal, restaurant.currency, lang)}
                      </span>
                    </div>

                    <div className="space-y-3.5">
                      <div>
                        <label className="block text-xs font-semibold mb-1.5">
                          ${t(lang, 'customerNameLabel')}
                        </label>
                        <input
                          type="text"
                          maxLength=${80}
                          value=${customerName}
                          onChange=${(e) => {
                            setCustomerName(e.target.value);
                            setCheckoutError(null);
                            setPreparedOrderText(null);
                          }}
                          placeholder=${t(lang, 'customerNamePlaceholder')}
                          className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold mb-1.5">
                          ${t(lang, 'customerAddressLabel')}
                        </label>
                        <input
                          type="text"
                          maxLength=${160}
                          value=${customerAddress}
                          onChange=${(e) => {
                            setCustomerAddress(e.target.value);
                            setCheckoutError(null);
                            setPreparedOrderText(null);
                          }}
                          placeholder=${t(lang, 'customerAddressPlaceholder')}
                          className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold mb-1.5">
                          ${t(lang, 'orderNoteLabel')}
                        </label>
                        <textarea
                          rows=${2}
                          maxLength=${200}
                          value=${orderNote}
                          onChange=${(e) => {
                            setOrderNote(e.target.value);
                            setPreparedOrderText(null);
                          }}
                          placeholder=${t(lang, 'orderNotePlaceholder')}
                          className="w-full px-3.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                        ></textarea>
                      </div>
                    </div>

                    ${checkoutError && html`
                      <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                        ${checkoutError}
                      </p>
                    `}

                    ${restaurant.contact.phone
                      ? html`
                          <div className="space-y-2.5 pt-1">
                            ${whatsappOrderUrl
                              ? html`
                                  <a
                                    href=${whatsappOrderUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                                  >
                                    <${MessageCircle} className="w-5 h-5" />
                                    <span>${t(lang, 'placeOrderWhatsapp')}</span>
                                  </a>
                                `
                              : html`
                                  <button
                                    type="button"
                                    onClick=${() => setCheckoutError(t(lang, 'errCustomerRequired'))}
                                    className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                                  >
                                    <${MessageCircle} className="w-5 h-5" />
                                    <span>${t(lang, 'placeOrderWhatsapp')}</span>
                                  </button>
                                `}
                          </div>
                        `
                      : html`
                          <div className="space-y-3 pt-1">
                            ${!preparedOrderText
                              ? html`
                                  <button
                                    type="button"
                                    onClick=${handlePrepareSocialOrder}
                                    className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                                  >
                                    <span>${t(lang, 'placeOrderSocial')}</span>
                                  </button>
                                `
                              : html`
                                  <div className="rounded-2xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-950 p-4 space-y-3">
                                    <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                                      ${t(lang, 'socialOrderHint')}
                                    </p>
                                    <pre className="whitespace-pre-wrap text-xs font-sans bg-white dark:bg-stone-900 p-3 rounded-xl border border-stone-200 dark:border-stone-800 text-stone-800 dark:text-stone-200 max-h-44 overflow-y-auto">
                                      ${preparedOrderText}
                                    </pre>
                                    <button
                                      type="button"
                                      onClick=${handleCopyOrder}
                                      className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                                    >
                                      ${orderCopied ? html`<${Check} className="w-4 h-4" />` : html`<${Copy} className="w-4 h-4" />`}
                                      <span>${orderCopied ? t(lang, 'copied') : t(lang, 'copyOrderBtn')}</span>
                                    </button>

                                    <div className="flex flex-wrap gap-2">
                                      ${socialButtons.map((sb) => html`
                                        <a
                                          key=${sb.key}
                                          href=${sb.url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="flex-1 min-w-[130px] min-h-[42px] px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                                        >
                                          <${ExternalLink} className="w-3.5 h-3.5" />
                                          <span>${t(lang, 'openProfilePrefix')} ${sb.label}</span>
                                        </a>
                                      `)}
                                    </div>
                                  </div>
                                `}
                          </div>
                        `}
                  `}
            </div>
          </div>
        </div>
      `}
    </div>
  `;
}
