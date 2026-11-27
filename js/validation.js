import {
  CURRENCIES,
  FACEBOOK_URL_REGEX,
  FACEBOOK_USERNAME_REGEX,
  INSTAGRAM_REGEX,
  PHONE_REGEX,
  RESERVED_SLUGS,
  SLUG_REGEX,
  TELEGRAM_REGEX,
  TIKTOK_REGEX,
} from './config.js';
import { CURRENCY_LABELS } from './i18n.js';

export function stripControlChars(value) {
  return String(value || '').replace(/[\u0000-\u001F\u007F]/g, '').trim();
}

export function normalizeSlugInput(raw) {
  return String(raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')
    .slice(0, 30);
}

export function isValidSlug(slug) {
  return SLUG_REGEX.test(slug) && !RESERVED_SLUGS.has(slug);
}

export function cleanPhone(raw) {
  let cleaned = stripControlChars(raw).replace(/[\s\-().]/g, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('00')) {
    cleaned = '+' + cleaned.slice(2);
  }
  return cleaned;
}

export function cleanInstagram(raw) {
  let val = stripControlChars(raw);
  if (!val) return '';
  val = val
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, '')
    .replace(/^@+/, '')
    .split(/[/?#]/)[0]
    .trim();
  return val;
}

export function cleanTelegram(raw) {
  let val = stripControlChars(raw);
  if (!val) return '';
  val = val
    .replace(/^https?:\/\/(www\.)?(t\.me|telegram\.me)\//i, '')
    .replace(/^(t\.me|telegram\.me)\//i, '')
    .replace(/^@+/, '')
    .split(/[/?#]/)[0]
    .trim();
  return val;
}

export function cleanFacebook(raw) {
  let val = stripControlChars(raw);
  if (!val) return '';
  if (/^https?:\/\//i.test(val) || /^(www\.|m\.)?facebook\.com\//i.test(val)) {
    if (!/^https?:\/\//i.test(val)) {
      val = 'https://' + val;
    } else if (/^http:\/\//i.test(val)) {
      val = 'https://' + val.slice(7);
    }
    return val.replace(/\/+$/, '');
  }
  return val.replace(/^@+/, '').trim();
}

export function cleanTiktok(raw) {
  let val = stripControlChars(raw);
  if (!val) return '';
  val = val
    .replace(/^https?:\/\/(www\.)?tiktok\.com\/@?/i, '')
    .replace(/^@+/, '')
    .split(/[/?#]/)[0]
    .trim();
  return val;
}

export function cleanContact(contact) {
  const c = contact || {};
  return {
    phone: cleanPhone(c.phone),
    instagram: cleanInstagram(c.instagram),
    telegram: cleanTelegram(c.telegram),
    facebook: cleanFacebook(c.facebook),
    tiktok: cleanTiktok(c.tiktok),
  };
}

export function hasAtLeastOneContact(contact) {
  return Boolean(
    contact.phone ||
      contact.instagram ||
      contact.telegram ||
      contact.facebook ||
      contact.tiktok
  );
}

export function validateRestaurantForm(values, isNew) {
  const cleanedSlug = normalizeSlugInput(values.slug);
  const cleanedName = stripControlChars(values.name);
  const cleanedDescription = stripControlChars(values.description);
  const cleanedCity = stripControlChars(values.city);
  const cleanedContact = cleanContact(values.contact);
  const currency = CURRENCIES.includes(values.currency) ? values.currency : 'IQD';

  if (isNew && !isValidSlug(cleanedSlug)) {
    return { cleaned: values, errorKey: 'errSlugInvalid' };
  }
  if (cleanedName.length < 2 || cleanedName.length > 80) {
    return { cleaned: values, errorKey: 'errNameRequired' };
  }
  if (cleanedCity.length < 2 || cleanedCity.length > 60) {
    return { cleaned: values, errorKey: 'errCityRequired' };
  }
  if (cleanedContact.phone && !PHONE_REGEX.test(cleanedContact.phone)) {
    return { cleaned: values, errorKey: 'errPhoneFormat' };
  }
  if (cleanedContact.instagram && !INSTAGRAM_REGEX.test(cleanedContact.instagram)) {
    return { cleaned: values, errorKey: 'errInstagramFormat' };
  }
  if (cleanedContact.telegram && !TELEGRAM_REGEX.test(cleanedContact.telegram)) {
    return { cleaned: values, errorKey: 'errTelegramFormat' };
  }
  if (
    cleanedContact.facebook &&
    !FACEBOOK_USERNAME_REGEX.test(cleanedContact.facebook) &&
    !FACEBOOK_URL_REGEX.test(cleanedContact.facebook)
  ) {
    return { cleaned: values, errorKey: 'errFacebookFormat' };
  }
  if (cleanedContact.tiktok && !TIKTOK_REGEX.test(cleanedContact.tiktok)) {
    return { cleaned: values, errorKey: 'errTiktokFormat' };
  }
  if (!hasAtLeastOneContact(cleanedContact)) {
    return { cleaned: values, errorKey: 'errContactRequired' };
  }

  return {
    cleaned: {
      slug: cleanedSlug,
      name: cleanedName,
      description: cleanedDescription.slice(0, 300),
      city: cleanedCity,
      currency,
      logo: values.logo || '',
      contact: cleanedContact,
      published: Boolean(values.published),
    },
    errorKey: null,
  };
}

export function validateMenuItemInput(input) {
  const name = stripControlChars(input.name);
  const category = stripControlChars(input.category);
  const description = stripControlChars(input.description);
  const price = Number(input.price);

  if (name.length < 1 || name.length > 80) {
    return { cleaned: input, errorKey: 'errItemName' };
  }
  if (category.length < 1 || category.length > 50) {
    return { cleaned: input, errorKey: 'errItemCategory' };
  }
  if (!Number.isFinite(price) || price < 0 || price > 100000000) {
    return { cleaned: input, errorKey: 'errItemPrice' };
  }

  return {
    cleaned: {
      name,
      category,
      price: Math.round(price * 100) / 100,
      description: description.slice(0, 250),
      available: Boolean(input.available),
      image: input.image || '',
      sortOrder: Math.max(0, Math.min(10000, Math.floor(input.sortOrder || 0))),
    },
    errorKey: null,
  };
}

export function formatPrice(price, currency, lang) {
  const formattedNumber = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: currency === 'IQD' ? 0 : 2,
  }).format(price);

  const info = CURRENCY_LABELS[currency] || CURRENCY_LABELS.other;
  const symbol = lang === 'ar' ? info.symbolAr : info.symbolEn;
  if (!symbol) return formattedNumber;
  if (symbol === '$') return `$${formattedNumber}`;
  return `${formattedNumber} ${symbol}`;
}

export function buildSafeExternalUrl(type, value, text) {
  if (!value) return null;
  switch (type) {
    case 'tel':
      return PHONE_REGEX.test(value) ? `tel:${value}` : null;
    case 'whatsapp': {
      if (!PHONE_REGEX.test(value)) return null;
      const digits = value.replace(/^\+/, '');
      const base = `https://wa.me/${digits}`;
      return text ? `${base}?text=${encodeURIComponent(text)}` : base;
    }
    case 'instagram':
      return INSTAGRAM_REGEX.test(value)
        ? `https://instagram.com/${encodeURIComponent(value)}`
        : null;
    case 'telegram':
      return TELEGRAM_REGEX.test(value)
        ? `https://t.me/${encodeURIComponent(value)}`
        : null;
    case 'facebook':
      if (FACEBOOK_URL_REGEX.test(value)) return value;
      if (FACEBOOK_USERNAME_REGEX.test(value)) {
        return `https://facebook.com/${encodeURIComponent(value)}`;
      }
      return null;
    case 'tiktok':
      return TIKTOK_REGEX.test(value)
        ? `https://www.tiktok.com/@${encodeURIComponent(value)}`
        : null;
    default:
      return null;
  }
}

export function buildArabicOrderMessage(params) {
  const lines = [
    `السلام عليكم، طلب جديد من (${params.restaurantName}):`,
    '',
    'الطلبات:',
  ];

  for (const entry of params.cart) {
    const lineTotal = formatPrice(entry.item.price * entry.quantity, params.currency, 'ar');
    lines.push(`• ${entry.quantity} × ${entry.item.name} — ${lineTotal}`);
  }

  lines.push('');
  lines.push(`المجموع الكلي: ${formatPrice(params.total, params.currency, 'ar')}`);

  if (params.note && params.note.trim()) {
    lines.push(`ملاحظات: ${stripControlChars(params.note)}`);
  }

  lines.push('');
  lines.push(`الاسم: ${stripControlChars(params.customerName)}`);
  lines.push(`العنوان: ${stripControlChars(params.customerAddress)}`);

  return lines.join('\n');
}
