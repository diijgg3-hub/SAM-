import { onAuthStateChanged, signInWithPopup, signOut } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import { useEffect, useMemo, useState } from 'https://esm.sh/react@19.1.0';
import { QrCodeCard } from '../components/QrCodeCard.js';
import { CURRENCIES, MAX_MENU_ITEMS } from '../config.js';
import { useAppSettings } from '../context.js';
import { auth, googleProvider } from '../firebase.js';
import {
  addMenuItem,
  checkSlugAvailability,
  createRestaurant,
  deleteMenuItem,
  getOwnerRestaurant,
  subscribeOwnerMenuItems,
  toggleMenuItemAvailable,
  toggleRestaurantPublished,
  updateMenuItem,
  updateRestaurant,
} from '../firestoreService.js';
import { html } from '../html.js';
import { CURRENCY_LABELS, t } from '../i18n.js';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  ImagePlus,
  Loader2,
  LogOut,
  Moon,
  Plus,
  Sun,
  Trash2,
  UtensilsCrossed,
  X,
} from '../icons.js';
import { estimateBase64Bytes, resizeImageToBase64 } from '../imageResize.js';
import {
  formatPrice,
  isValidSlug,
  normalizeSlugInput,
  validateMenuItemInput,
  validateRestaurantForm,
} from '../validation.js';

const EMPTY_FORM = {
  slug: '',
  name: '',
  description: '',
  city: '',
  currency: 'IQD',
  logo: '',
  contact: {
    phone: '',
    instagram: '',
    telegram: '',
    facebook: '',
    tiktok: '',
  },
  published: true,
};

export function DashboardPage() {
  const { lang, toggleLang, theme, toggleTheme } = useAppSettings();

  const [authLoading, setAuthLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState(null);

  const [dataLoading, setDataLoading] = useState(false);
  const [restaurant, setRestaurant] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [slugStatus, setSlugStatus] = useState('idle');

  const [activeTab, setActiveTab] = useState('settings');
  const [savingRest, setSavingRest] = useState(false);
  const [togglingPublish, setTogglingPublish] = useState(false);
  const [restError, setRestError] = useState(null);
  const [restSaved, setRestSaved] = useState(false);

  const [items, setItems] = useState([]);
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [itemName, setItemName] = useState('');
  const [itemCategory, setItemCategory] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemDescription, setItemDescription] = useState('');
  const [itemAvailable, setItemAvailable] = useState(true);
  const [itemImage, setItemImage] = useState('');
  const [itemError, setItemError] = useState(null);
  const [savingItem, setSavingItem] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user) {
      setRestaurant(null);
      setForm(EMPTY_FORM);
      setItems([]);
      return;
    }

    let active = true;
    setDataLoading(true);
    setRestError(null);

    getOwnerRestaurant(user.uid)
      .then((rest) => {
        if (!active) return;
        setRestaurant(rest);
        if (rest) {
          setForm({
            slug: rest.slug,
            name: rest.name,
            description: rest.description,
            city: rest.city,
            currency: rest.currency,
            logo: rest.logo,
            contact: { ...rest.contact },
            published: rest.published,
          });
        } else {
          setForm(EMPTY_FORM);
        }
      })
      .catch((err) => {
        if (!active) return;
        const msg = err && err.message ? err.message : '';
        setRestError(msg.toLowerCase().includes('quota') ? t(lang, 'errQuota') : t(lang, 'errGeneric'));
      })
      .finally(() => {
        if (active) setDataLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (!user || !restaurant || !restaurant.slug) {
      setItems([]);
      return;
    }

    const unsub = subscribeOwnerMenuItems(
      restaurant.slug,
      (list) => setItems(list),
      (err) => {
        const msg = (err && err.message) || '';
        setRestError(msg.toLowerCase().includes('quota') ? t(lang, 'errQuota') : t(lang, 'errGeneric'));
      }
    );
    return () => unsub();
  }, [user, restaurant && restaurant.slug]);

  useEffect(() => {
    if (restaurant || !user) {
      setSlugStatus('idle');
      return;
    }

    const candidate = form.slug;
    if (!candidate) {
      setSlugStatus('idle');
      return;
    }
    if (!isValidSlug(candidate)) {
      setSlugStatus('invalid');
      return;
    }

    setSlugStatus('checking');
    let active = true;
    const timer = setTimeout(() => {
      checkSlugAvailability(candidate, user.uid)
        .then((status) => {
          if (active) setSlugStatus(status);
        })
        .catch(() => {
          if (active) setSlugStatus('idle');
        });
    }, 350);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [form.slug, restaurant, user]);

  const existingCategories = useMemo(() => {
    const set = new Set();
    items.forEach((i) => {
      if (i.category) set.add(i.category);
    });
    return Array.from(set);
  }, [items]);

  const groupedItems = useMemo(() => {
    const groups = {};
    for (const item of items) {
      const cat = item.category || (lang === 'ar' ? 'عام' : 'General');
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
    }
    return Object.entries(groups);
  }, [items, lang]);

  const handleSignIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setAuthError(t(lang, 'errAuthPopup'));
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleLogoUpload = async (file) => {
    if (!file) return;
    setRestError(null);
    try {
      const base64 = await resizeImageToBase64(file);
      setForm((prev) => ({ ...prev, logo: base64 }));
    } catch (err) {
      const code = err && err.message ? err.message : '';
      if (code === 'INVALID_IMAGE_TYPE') setRestError(t(lang, 'errImageType'));
      else if (code === 'IMAGE_TOO_LARGE') setRestError(t(lang, 'errImageTooLarge'));
      else setRestError(t(lang, 'errGeneric'));
    }
  };

  const handleSaveRestaurant = async (e) => {
    e.preventDefault();
    if (!user) return;
    setRestError(null);
    setRestSaved(false);

    const isNew = !restaurant;
    const { cleaned, errorKey } = validateRestaurantForm(form, isNew);
    if (errorKey) {
      setRestError(t(lang, errorKey));
      return;
    }

    if (isNew) {
      const avail = await checkSlugAvailability(cleaned.slug, user.uid);
      if (avail === 'taken' || avail === 'invalid') {
        setRestError(t(lang, avail === 'taken' ? 'errSlugTaken' : 'errSlugInvalid'));
        setSlugStatus(avail);
        return;
      }
    }

    setSavingRest(true);
    try {
      if (isNew) {
        const created = await createRestaurant(user.uid, cleaned);
        setRestaurant(created);
        setForm({
          slug: created.slug,
          name: created.name,
          description: created.description,
          city: created.city,
          currency: created.currency,
          logo: created.logo,
          contact: { ...created.contact },
          published: created.published,
        });
      } else {
        await updateRestaurant(restaurant.slug, cleaned);
        setRestaurant((prev) =>
          prev
            ? {
                ...prev,
                name: cleaned.name,
                description: cleaned.description,
                city: cleaned.city,
                currency: cleaned.currency,
                logo: cleaned.logo,
                contact: cleaned.contact,
                published: cleaned.published,
              }
            : null
        );
        setForm(cleaned);
      }
      setRestSaved(true);
      setTimeout(() => setRestSaved(false), 3500);
    } catch (err) {
      const msg = err && err.message ? err.message : '';
      setRestError(msg.toLowerCase().includes('quota') ? t(lang, 'errQuota') : t(lang, 'errGeneric'));
    } finally {
      setSavingRest(false);
    }
  };

  const handleTogglePublished = async () => {
    if (!restaurant) return;
    setTogglingPublish(true);
    setRestError(null);
    const nextPublished = !restaurant.published;
    try {
      await toggleRestaurantPublished(restaurant.slug, nextPublished);
      setRestaurant((prev) => (prev ? { ...prev, published: nextPublished } : null));
      setForm((prev) => ({ ...prev, published: nextPublished }));
    } catch {
      setRestError(t(lang, 'errGeneric'));
    } finally {
      setTogglingPublish(false);
    }
  };

  const openAddItemModal = () => {
    if (items.length >= MAX_MENU_ITEMS) return;
    setEditingItem(null);
    setItemName('');
    setItemCategory(existingCategories[0] || '');
    setItemPrice('');
    setItemDescription('');
    setItemAvailable(true);
    setItemImage('');
    setItemError(null);
    setItemModalOpen(true);
  };

  const openEditItemModal = (item) => {
    setEditingItem(item);
    setItemName(item.name);
    setItemCategory(item.category);
    setItemPrice(String(item.price));
    setItemDescription(item.description);
    setItemAvailable(item.available);
    setItemImage(item.image);
    setItemError(null);
    setItemModalOpen(true);
  };

  const handleItemImageUpload = async (file) => {
    if (!file) return;
    setItemError(null);
    try {
      const base64 = await resizeImageToBase64(file);
      setItemImage(base64);
    } catch (err) {
      const code = err && err.message ? err.message : '';
      if (code === 'INVALID_IMAGE_TYPE') setItemError(t(lang, 'errImageType'));
      else if (code === 'IMAGE_TOO_LARGE') setItemError(t(lang, 'errImageTooLarge'));
      else setItemError(t(lang, 'errGeneric'));
    }
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    if (!restaurant) return;
    setItemError(null);

    const parsedPrice = itemPrice === '' ? NaN : Number(itemPrice);
    const { cleaned, errorKey } = validateMenuItemInput({
      name: itemName,
      category: itemCategory,
      price: parsedPrice,
      description: itemDescription,
      available: itemAvailable,
      image: itemImage,
      sortOrder: editingItem ? editingItem.sortOrder : items.length,
    });

    if (errorKey) {
      setItemError(t(lang, errorKey));
      return;
    }

    setSavingItem(true);
    try {
      if (editingItem) {
        await updateMenuItem(restaurant.slug, editingItem.id, cleaned);
      } else {
        await addMenuItem(restaurant.slug, cleaned, items.length);
      }
      setItemModalOpen(false);
    } catch (err) {
      const msg = err && err.message ? err.message : '';
      if (msg === 'MENU_LIMIT_REACHED') setItemError(t(lang, 'limitReachedMsg'));
      else if (msg.toLowerCase().includes('quota')) setItemError(t(lang, 'errQuota'));
      else setItemError(t(lang, 'errGeneric'));
    } finally {
      setSavingItem(false);
    }
  };

  const handleToggleItemAvailable = async (item) => {
    if (!restaurant) return;
    try {
      await toggleMenuItemAvailable(restaurant.slug, item.id, !item.available);
    } catch {
      setRestError(t(lang, 'errGeneric'));
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (!restaurant) return;
    try {
      await deleteMenuItem(restaurant.slug, itemId);
      setConfirmDeleteId(null);
    } catch {
      setRestError(t(lang, 'errGeneric'));
    }
  };

  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  const TopBar = html`
    <header className="sticky top-0 z-30 h-14 border-b border-stone-200 dark:border-stone-800 bg-stone-50/90 dark:bg-stone-950/90 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-4 h-full flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <a
            href="#/"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-stone-800 dark:text-stone-200 hover:text-emerald-700 dark:hover:text-emerald-400 whitespace-nowrap shrink-0"
          >
            <${BackIcon} className="w-4 h-4" />
            <span>${t(lang, 'brand')}</span>
          </a>
          ${restaurant && html`
            <span className="hidden sm:inline text-xs text-stone-500 dark:text-stone-400 truncate">
              · ${restaurant.name}
            </span>
          `}
        </div>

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
          ${user && html`
            <button
              type="button"
              onClick=${handleSignOut}
              title=${t(lang, 'signOut')}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 text-xs font-semibold text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
            >
              <${LogOut} className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">${t(lang, 'signOut')}</span>
            </button>
          `}
        </div>
      </div>
    </header>
  `;

  if (authLoading) {
    return html`
      <div className="min-h-screen bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100">
        ${TopBar}
        <div className="flex items-center justify-center py-24">
          <${Loader2} className="w-6 h-6 animate-spin text-emerald-700" />
        </div>
      </div>
    `;
  }

  if (!user) {
    return html`
      <div className="min-h-screen bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100">
        ${TopBar}
        <main className="max-w-md mx-auto px-4 py-16 sm:py-24">
          <div className="rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-7 sm:p-8 text-center space-y-5">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-700/10 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <${UtensilsCrossed} className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-extrabold">${t(lang, 'signInTitle')}</h1>
              <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                ${t(lang, 'signInSubtitle')}
              </p>
            </div>

            ${authError && html`
              <p className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-xl p-3">
                ${authError}
              </p>
            `}

            <button
              type="button"
              onClick=${handleSignIn}
              disabled=${signingIn}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 font-bold text-sm flex items-center justify-center gap-2.5 hover:opacity-90 transition-opacity disabled:opacity-60 cursor-pointer"
            >
              ${signingIn && html`<${Loader2} className="w-4 h-4 animate-spin" />`}
              <span>${signingIn ? t(lang, 'signingIn') : t(lang, 'signInWithGoogle')}</span>
            </button>
          </div>
        </main>
      </div>
    `;
  }

  return html`
    <div className="min-h-screen bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100 pb-16">
      ${TopBar}

      <main className="max-w-5xl mx-auto px-4 pt-6 space-y-6">
        ${dataLoading
          ? html`
              <div className="py-20 text-center space-y-3">
                <${Loader2} className="w-6 h-6 animate-spin text-emerald-700 mx-auto" />
                <p className="text-sm text-stone-500 dark:text-stone-400">${t(lang, 'loadingDashboard')}</p>
              </div>
            `
          : html`
              ${restaurant && html`
                <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
                      ${t(lang, 'publishStatusLabel')}
                    </div>
                    <div className="flex items-center gap-2 font-bold text-sm sm:text-base">
                      ${restaurant.published
                        ? html`<${Eye} className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />`
                        : html`<${EyeOff} className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />`}
                      <span>
                        ${restaurant.published ? t(lang, 'publishedBadge') : t(lang, 'unpublishedBadge')}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    ${restaurant.published && html`
                      <a
                        href=${`#/${restaurant.slug}`}
                        className="inline-flex items-center gap-1.5 min-h-[42px] px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-sm font-semibold hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                      >
                        <${ExternalLink} className="w-4 h-4" />
                        <span>${t(lang, 'viewPublicPage')}</span>
                      </a>
                    `}
                    <button
                      type="button"
                      onClick=${handleTogglePublished}
                      disabled=${togglingPublish}
                      className=${`inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl text-sm font-bold transition-colors cursor-pointer disabled:opacity-60 ${
                        restaurant.published
                          ? 'border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800'
                          : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                      }`}
                    >
                      ${togglingPublish && html`<${Loader2} className="w-4 h-4 animate-spin" />`}
                      <span>
                        ${restaurant.published ? t(lang, 'unpublishAction') : t(lang, 'publishAction')}
                      </span>
                    </button>
                  </div>
                </div>
              `}

              <div className="flex items-center gap-2 p-1 bg-stone-200/70 dark:bg-stone-900 rounded-xl w-fit">
                <button
                  type="button"
                  onClick=${() => setActiveTab('settings')}
                  className=${`min-h-[40px] px-4 py-2 rounded-lg text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'settings'
                      ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                  }`}
                >
                  ${t(lang, 'tabSettings')}
                </button>
                <button
                  type="button"
                  onClick=${() => setActiveTab('menu')}
                  className=${`min-h-[40px] px-4 py-2 rounded-lg text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'menu'
                      ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                      : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                  }`}
                >
                  ${t(lang, 'tabMenu')} (${items.length}/${MAX_MENU_ITEMS})
                </button>
              </div>

              ${activeTab === 'settings'
                ? html`
                    <div className="space-y-6">
                      ${restaurant && html`
                        <${QrCodeCard}
                          slug=${restaurant.slug}
                          restaurantName=${restaurant.name}
                          published=${restaurant.published}
                        />
                      `}

                      <form
                        onSubmit=${handleSaveRestaurant}
                        className="rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-5 sm:p-7 space-y-6"
                      >
                        ${restError && html`
                          <div
                            role="alert"
                            className="rounded-xl border border-red-300 dark:border-red-900 bg-red-50 dark:bg-red-950/60 p-3.5 text-sm font-semibold text-red-700 dark:text-red-300"
                          >
                            ${restError}
                          </div>
                        `}

                        ${restSaved && html`
                          <div className="rounded-xl border border-emerald-300 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/50 p-3.5 text-sm font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                            <${Check} className="w-4 h-4 shrink-0" />
                            <span>${t(lang, 'savedSuccess')}</span>
                          </div>
                        `}

                        <div className="grid sm:grid-cols-2 gap-5">
                          <div>
                            <label className="block text-sm font-semibold mb-1.5">
                              ${t(lang, 'restaurantNameLabel')}
                            </label>
                            <input
                              type="text"
                              required
                              maxLength=${80}
                              value=${form.name}
                              onChange=${(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                              placeholder=${t(lang, 'restaurantNamePlaceholder')}
                              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-semibold mb-1.5">
                              ${t(lang, 'slugLabel')}
                            </label>
                            <div className="relative">
                              <input
                                type="text"
                                required
                                dir="ltr"
                                disabled=${Boolean(restaurant)}
                                maxLength=${30}
                                value=${form.slug}
                                onChange=${(e) =>
                                  setForm((p) => ({ ...p, slug: normalizeSlugInput(e.target.value) }))
                                }
                                placeholder=${t(lang, 'slugPlaceholder')}
                                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 font-mono-tabular text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700 disabled:bg-stone-100 dark:disabled:bg-stone-800 disabled:text-stone-500"
                              />
                            </div>
                            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1.5">
                              ${restaurant ? t(lang, 'slugLockedHint') : t(lang, 'slugRulesHint')}
                            </p>
                            ${!restaurant && form.slug && html`
                              <p
                                className=${`text-xs font-semibold mt-1 ${
                                  slugStatus === 'available'
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : slugStatus === 'checking'
                                      ? 'text-stone-500'
                                      : 'text-red-600 dark:text-red-400'
                                }`}
                              >
                                ${slugStatus === 'checking' && t(lang, 'slugChecking')}
                                ${slugStatus === 'available' && t(lang, 'slugAvailable')}
                                ${slugStatus === 'taken' && t(lang, 'slugTaken')}
                                ${slugStatus === 'invalid' && t(lang, 'slugInvalid')}
                              </p>
                            `}
                          </div>

                          <div>
                            <label className="block text-sm font-semibold mb-1.5">
                              ${t(lang, 'cityLabel')}
                            </label>
                            <input
                              type="text"
                              required
                              maxLength=${60}
                              value=${form.city}
                              onChange=${(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                              placeholder=${t(lang, 'cityPlaceholder')}
                              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-semibold mb-1.5">
                              ${t(lang, 'currencyLabel')}
                            </label>
                            <select
                              value=${form.currency}
                              onChange=${(e) => setForm((p) => ({ ...p, currency: e.target.value }))}
                              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                            >
                              ${CURRENCIES.map((code) => html`
                                <option key=${code} value=${code}>
                                  ${lang === 'ar' ? CURRENCY_LABELS[code].ar : CURRENCY_LABELS[code].en}
                                </option>
                              `)}
                            </select>
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label className="text-sm font-semibold">${t(lang, 'descriptionLabel')}</label>
                            <span className="text-xs text-stone-400 tabular-nums">
                              ${form.description.length}/300
                            </span>
                          </div>
                          <textarea
                            rows=${3}
                            maxLength=${300}
                            value=${form.description}
                            onChange=${(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                            placeholder=${t(lang, 'descriptionPlaceholder')}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                          ></textarea>
                        </div>

                        <div className="space-y-2">
                          <label className="block text-sm font-semibold">${t(lang, 'logoLabel')}</label>
                          <div className="flex flex-wrap items-center gap-4">
                            ${form.logo && html`
                              <img
                                src=${form.logo}
                                alt="Logo preview"
                                className="w-16 h-16 rounded-2xl object-cover border border-stone-200 dark:border-stone-700"
                              />
                            `}
                            <label className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-sm font-semibold hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer">
                              <${ImagePlus} className="w-4 h-4" />
                              <span>${t(lang, 'uploadLogo')}</span>
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="sr-only"
                                onChange=${(e) => {
                                  void handleLogoUpload(e.target.files && e.target.files[0]);
                                  e.target.value = '';
                                }}
                              />
                            </label>
                            ${form.logo && html`
                              <button
                                type="button"
                                onClick=${() => setForm((p) => ({ ...p, logo: '' }))}
                                className="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                              >
                                ${t(lang, 'removeImage')}
                              </button>
                            `}
                          </div>
                          <p className="text-xs text-stone-500 dark:text-stone-400">
                            ${t(lang, 'logoHint')}
                            ${form.logo ? ` (${Math.round(estimateBase64Bytes(form.logo) / 1024)} KB)` : ''}
                          </p>
                        </div>

                        <div className="pt-5 border-t border-stone-200 dark:border-stone-800 space-y-4">
                          <div className="space-y-1">
                            <h2 className="text-base font-bold">${t(lang, 'contactSectionTitle')}</h2>
                            <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400">
                              ${t(lang, 'contactSectionHint')}
                            </p>
                          </div>

                          <div className="grid sm:grid-cols-2 gap-4">
                            <div className="sm:col-span-2">
                              <label className="block text-sm font-semibold mb-1.5">
                                ${t(lang, 'phoneLabel')}
                              </label>
                              <input
                                type="tel"
                                dir="ltr"
                                maxLength=${20}
                                value=${form.contact.phone}
                                onChange=${(e) =>
                                  setForm((p) => ({
                                    ...p,
                                    contact: { ...p.contact, phone: e.target.value },
                                  }))
                                }
                                placeholder=${t(lang, 'phonePlaceholder')}
                                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 font-mono-tabular text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                              />
                              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                                ${t(lang, 'phoneHint')}
                              </p>
                            </div>

                            <div>
                              <label className="block text-sm font-semibold mb-1.5">
                                ${t(lang, 'instagramLabel')}
                              </label>
                              <input
                                type="text"
                                dir="ltr"
                                maxLength=${60}
                                value=${form.contact.instagram}
                                onChange=${(e) =>
                                  setForm((p) => ({
                                    ...p,
                                    contact: { ...p.contact, instagram: e.target.value },
                                  }))
                                }
                                placeholder=${t(lang, 'instagramPlaceholder')}
                                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-semibold mb-1.5">
                                ${t(lang, 'telegramLabel')}
                              </label>
                              <input
                                type="text"
                                dir="ltr"
                                maxLength=${60}
                                value=${form.contact.telegram}
                                onChange=${(e) =>
                                  setForm((p) => ({
                                    ...p,
                                    contact: { ...p.contact, telegram: e.target.value },
                                  }))
                                }
                                placeholder=${t(lang, 'telegramPlaceholder')}
                                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-semibold mb-1.5">
                                ${t(lang, 'facebookLabel')}
                              </label>
                              <input
                                type="text"
                                dir="ltr"
                                maxLength=${120}
                                value=${form.contact.facebook}
                                onChange=${(e) =>
                                  setForm((p) => ({
                                    ...p,
                                    contact: { ...p.contact, facebook: e.target.value },
                                  }))
                                }
                                placeholder=${t(lang, 'facebookPlaceholder')}
                                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-semibold mb-1.5">
                                ${t(lang, 'tiktokLabel')}
                              </label>
                              <input
                                type="text"
                                dir="ltr"
                                maxLength=${60}
                                value=${form.contact.tiktok}
                                onChange=${(e) =>
                                  setForm((p) => ({
                                    ...p,
                                    contact: { ...p.contact, tiktok: e.target.value },
                                  }))
                                }
                                placeholder=${t(lang, 'tiktokPlaceholder')}
                                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="pt-2 flex items-center justify-end">
                          <button
                            type="submit"
                            disabled=${savingRest}
                            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold transition-colors disabled:opacity-60 cursor-pointer"
                          >
                            ${savingRest && html`<${Loader2} className="w-4 h-4 animate-spin" />`}
                            <span>
                              ${savingRest
                                ? t(lang, 'saving')
                                : restaurant
                                  ? t(lang, 'saveRestaurant')
                                  : t(lang, 'createRestaurantBtn')}
                            </span>
                          </button>
                        </div>
                      </form>
                    </div>
                  `
                : html`
                    <div className="space-y-6">
                      ${!restaurant
                        ? html`
                            <div className="rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-8 text-center space-y-4">
                              <p className="text-sm text-stone-600 dark:text-stone-400">
                                ${t(lang, 'createRestaurantFirst')}
                              </p>
                              <button
                                type="button"
                                onClick=${() => setActiveTab('settings')}
                                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-bold cursor-pointer"
                              >
                                ${t(lang, 'tabSettings')}
                              </button>
                            </div>
                          `
                        : html`
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                              <div>
                                <h2 className="text-xl font-bold">${t(lang, 'tabMenu')}</h2>
                                <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400">
                                  ${items.length} / ${MAX_MENU_ITEMS} · ${t(lang, 'menuLimitHint')}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick=${openAddItemModal}
                                disabled=${items.length >= MAX_MENU_ITEMS}
                                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap"
                              >
                                <${Plus} className="w-4 h-4" />
                                <span>${t(lang, 'addNewItem')}</span>
                              </button>
                            </div>

                            ${items.length >= MAX_MENU_ITEMS && html`
                              <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                                ${t(lang, 'limitReachedMsg')}
                              </p>
                            `}

                            ${items.length === 0
                              ? html`
                                  <div className="rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-10 text-center space-y-2">
                                    <${UtensilsCrossed} className="w-8 h-8 mx-auto text-stone-400" />
                                    <h3 className="font-bold text-base">${t(lang, 'noItemsYet')}</h3>
                                    <p className="text-sm text-stone-500 dark:text-stone-400">
                                      ${t(lang, 'noItemsHint')}
                                    </p>
                                  </div>
                                `
                              : html`
                                  <div className="space-y-8">
                                    ${groupedItems.map(([category, catItems]) => html`
                                      <section key=${category} className="space-y-3">
                                        <h3 className="text-base font-bold text-stone-800 dark:text-stone-200">
                                          ${category} ·${' '}
                                          <span className="text-stone-500 font-normal text-sm tabular-nums">
                                            ${catItems.length}
                                          </span>
                                        </h3>

                                        <div className="grid sm:grid-cols-2 gap-3.5">
                                          ${catItems.map((item) => html`
                                            <div
                                              key=${item.id}
                                              className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 flex items-start gap-3.5"
                                            >
                                              ${item.image
                                                ? html`
                                                    <img
                                                      src=${item.image}
                                                      alt=${item.name}
                                                      className="w-20 h-20 rounded-xl object-cover shrink-0 border border-stone-200 dark:border-stone-800"
                                                    />
                                                  `
                                                : html`
                                                    <div className="w-20 h-20 rounded-xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center text-stone-400 shrink-0">
                                                      <${UtensilsCrossed} className="w-6 h-6" />
                                                    </div>
                                                  `}

                                              <div className="flex-1 min-w-0 space-y-2">
                                                <div className="flex items-start justify-between gap-2">
                                                  <div className="min-w-0">
                                                    <h4 className="font-bold text-sm sm:text-base truncate">
                                                      ${item.name}
                                                    </h4>
                                                    <div className="text-sm font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                                                      ${formatPrice(item.price, restaurant.currency, lang)}
                                                    </div>
                                                  </div>
                                                </div>

                                                ${item.description && html`
                                                  <p className="text-xs text-stone-500 dark:text-stone-400 line-clamp-2">
                                                    ${item.description}
                                                  </p>
                                                `}

                                                <div className="flex flex-wrap items-center gap-2 pt-1">
                                                  <button
                                                    type="button"
                                                    onClick=${() => handleToggleItemAvailable(item)}
                                                    className=${`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                                                      item.available
                                                        ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                                                        : 'border-stone-200 dark:border-stone-700 bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400'
                                                    }`}
                                                  >
                                                    ${item.available
                                                      ? t(lang, 'availableText')
                                                      : t(lang, 'unavailableText')}
                                                  </button>

                                                  <button
                                                    type="button"
                                                    onClick=${() => openEditItemModal(item)}
                                                    className="inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1 rounded-lg border border-stone-200 dark:border-stone-700 text-xs font-semibold hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
                                                  >
                                                    <${Edit3} className="w-3.5 h-3.5" />
                                                    <span>${t(lang, 'edit')}</span>
                                                  </button>

                                                  ${confirmDeleteId === item.id
                                                    ? html`
                                                        <div className="flex items-center gap-1.5">
                                                          <button
                                                            type="button"
                                                            onClick=${() => handleDeleteItem(item.id)}
                                                            className="min-h-[36px] px-2.5 py-1 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                                                          >
                                                            ${t(lang, 'confirmDeleteItem')}
                                                          </button>
                                                          <button
                                                            type="button"
                                                            onClick=${() => setConfirmDeleteId(null)}
                                                            className="min-h-[36px] px-2 py-1 rounded-lg text-xs text-stone-500 hover:underline cursor-pointer"
                                                          >
                                                            ${t(lang, 'cancel')}
                                                          </button>
                                                        </div>
                                                      `
                                                    : html`
                                                        <button
                                                          type="button"
                                                          onClick=${() => setConfirmDeleteId(item.id)}
                                                          className="inline-flex items-center gap-1 min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                                                        >
                                                          <${Trash2} className="w-3.5 h-3.5" />
                                                          <span>${t(lang, 'delete')}</span>
                                                        </button>
                                                      `}
                                                </div>
                                              </div>
                                            </div>
                                          `)}
                                        </div>
                                      </section>
                                    `)}
                                  </div>
                                `}
                          `}
                    </div>
                  `}
            `}
      </main>

      ${itemModalOpen && html`
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs">
          <form
            onSubmit=${handleSaveItem}
            role="dialog"
            aria-modal="true"
            className="w-full sm:max-w-lg max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between">
              <h3 className="text-lg font-extrabold">
                ${editingItem ? t(lang, 'editItem') : t(lang, 'addNewItem')}
              </h3>
              <button
                type="button"
                onClick=${() => setItemModalOpen(false)}
                aria-label=${t(lang, 'cancel')}
                className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
              >
                <${X} className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              ${itemError && html`
                <p className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-xl p-3">
                  ${itemError}
                </p>
              `}

              <div>
                <label className="block text-sm font-semibold mb-1.5">
                  ${t(lang, 'itemNameLabel')}
                </label>
                <input
                  type="text"
                  required
                  maxLength=${80}
                  value=${itemName}
                  onChange=${(e) => setItemName(e.target.value)}
                  placeholder=${t(lang, 'itemNamePlaceholder')}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-sm font-semibold mb-1.5">
                    ${t(lang, 'itemCategoryLabel')}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength=${50}
                    list="qaimati-categories"
                    value=${itemCategory}
                    onChange=${(e) => setItemCategory(e.target.value)}
                    placeholder=${t(lang, 'itemCategoryPlaceholder')}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                  <datalist id="qaimati-categories">
                    ${existingCategories.map((c) => html`<option key=${c} value=${c} />`)}
                  </datalist>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-1.5">
                    ${t(lang, 'itemPriceLabel')}
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="any"
                    dir="ltr"
                    value=${itemPrice}
                    onChange=${(e) => setItemPrice(e.target.value)}
                    placeholder="0"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 font-mono-tabular text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1.5">
                  ${t(lang, 'itemDescriptionLabel')}
                </label>
                <textarea
                  rows=${2}
                  maxLength=${250}
                  value=${itemDescription}
                  onChange=${(e) => setItemDescription(e.target.value)}
                  placeholder=${t(lang, 'itemDescriptionPlaceholder')}
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-700"
                ></textarea>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold">${t(lang, 'itemImageLabel')}</label>
                <div className="flex flex-wrap items-center gap-3">
                  ${itemImage && html`
                    <img
                      src=${itemImage}
                      alt="Item preview"
                      className="w-16 h-16 rounded-xl object-cover border border-stone-200 dark:border-stone-700"
                    />
                  `}
                  <label className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-sm font-semibold hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer">
                    <${ImagePlus} className="w-4 h-4" />
                    <span>${t(lang, 'uploadItemImage')}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange=${(e) => {
                        void handleItemImageUpload(e.target.files && e.target.files[0]);
                        e.target.value = '';
                      }}
                    />
                  </label>
                  ${itemImage && html`
                    <button
                      type="button"
                      onClick=${() => setItemImage('')}
                      className="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                    >
                      ${t(lang, 'removeImage')}
                    </button>
                  `}
                </div>
                ${itemImage && html`
                  <p className="text-xs text-stone-500 tabular-nums">
                    ${Math.round(estimateBase64Bytes(itemImage) / 1024)} KB
                  </p>
                `}
              </div>

              <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked=${itemAvailable}
                  onChange=${(e) => setItemAvailable(e.target.checked)}
                  className="w-5 h-5 rounded accent-emerald-700"
                />
                <span className="text-sm font-semibold">${t(lang, 'itemAvailableLabel')}</span>
              </label>
            </div>

            <div className="p-5 border-t border-stone-200 dark:border-stone-800 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick=${() => setItemModalOpen(false)}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-sm font-semibold cursor-pointer"
              >
                ${t(lang, 'cancel')}
              </button>
              <button
                type="submit"
                disabled=${savingItem}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold disabled:opacity-60 cursor-pointer"
              >
                ${savingItem && html`<${Loader2} className="w-4 h-4 animate-spin" />`}
                <span>${editingItem ? t(lang, 'itemSaveBtn') : t(lang, 'itemAddBtn')}</span>
              </button>
            </div>
          </form>
        </div>
      `}
    </div>
  `;
}

export default DashboardPage;
