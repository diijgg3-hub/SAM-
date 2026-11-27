import QRCode from 'https://esm.sh/qrcode@1.5.4';
import { useEffect, useState } from 'https://esm.sh/react@19.1.0';
import { useAppSettings } from '../context.js';
import { html } from '../html.js';
import { t } from '../i18n.js';
import { Check, Copy, Download, ExternalLink, MessageCircle } from '../icons.js';

export function QrCodeCard({ slug, restaurantName, published }) {
  const { lang } = useAppSettings();
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  const basePath = `${window.location.origin}${window.location.pathname}`;
  const publicUrl = `${basePath}#/${slug}`;
  const whatsappShareText =
    lang === 'ar'
      ? `تصفح قائمة (${restaurantName}) واطلب مباشرة من هنا:\n${publicUrl}`
      : `Browse (${restaurantName}) menu and order directly:\n${publicUrl}`;
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(whatsappShareText)}`;

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(publicUrl, {
      width: 512,
      margin: 2,
      color: {
        dark: '#1c1917',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [publicUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
    } catch {
      const input = document.createElement('input');
      input.value = publicUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `qaimati-${slug}-qr.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return html`
    <div className="rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
            ${t(lang, 'shareCardTitle')}
          </h3>
          <p className="text-sm text-stone-600 dark:text-stone-400">
            ${t(lang, 'shareCardSubtitle')}
          </p>
          ${!published && html`
            <p className="text-xs font-medium text-amber-700 dark:text-amber-400 pt-1">
              ${t(lang, 'publishToggleHint')}
            </p>
          `}
        </div>
        ${published && html`
          <a
            href=${`#/${slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0"
          >
            <span>${t(lang, 'viewPublicPage')}</span>
            <${ExternalLink} className="w-4 h-4" />
          </a>
        `}
      </div>

      <div className="flex flex-col md:flex-row items-center gap-6">
        <div className="shrink-0 p-3 rounded-2xl bg-white border border-stone-200 shadow-xs">
          ${qrDataUrl
            ? html`<img src=${qrDataUrl} alt=${`QR Code for ${restaurantName}`} className="w-36 h-36 object-contain" />`
            : html`<div className="w-36 h-36 bg-stone-100 animate-pulse rounded-xl"></div>`}
        </div>

        <div className="flex-1 w-full space-y-3">
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-stone-100 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700">
            <input
              type="text"
              readOnly
              value=${publicUrl}
              dir="ltr"
              aria-label="Public URL"
              className="w-full bg-transparent text-xs sm:text-sm font-mono-tabular text-stone-800 dark:text-stone-200 focus:outline-none select-all"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick=${handleCopy}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-sm font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              ${copied ? html`<${Check} className="w-4 h-4" />` : html`<${Copy} className="w-4 h-4" />`}
              <span>${copied ? t(lang, 'copied') : t(lang, 'copyLink')}</span>
            </button>

            <a
              href=${whatsappShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <${MessageCircle} className="w-4 h-4" />
              <span>${t(lang, 'shareWhatsApp')}</span>
            </a>

            <button
              type="button"
              onClick=${handleDownloadQr}
              disabled=${!qrDataUrl}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 text-sm font-semibold hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <${Download} className="w-4 h-4" />
              <span>${t(lang, 'downloadQr')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}
