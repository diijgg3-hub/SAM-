import React from 'https://esm.sh/react@19.1.0';
import { html } from '../html.js';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: (error && error.message) || 'Unexpected error',
    };
  }

  render() {
    if (this.state.hasError) {
      const isQuota = this.state.message.toLowerCase().includes('quota exceeded');
      const isArabic = document.documentElement.lang !== 'en';
      return html`
        <div className="min-h-screen flex items-center justify-center p-6 bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-stone-100">
          <div className="max-w-md w-full rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-6 space-y-4 text-center">
            <h1 className="text-xl font-bold">
              ${isArabic ? 'حدث خطأ أثناء تحميل الصفحة' : 'Something went wrong'}
            </h1>
            <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
              ${isQuota
                ? isArabic
                  ? 'تم الوصول للحد اليومي المجاني لقاعدة البيانات، يرجى المحاولة غداً.'
                  : 'Daily free database quota reached. It resets tomorrow.'
                : isArabic
                  ? 'يرجى تحديث الصفحة أو العودة إلى الرئيسية.'
                  : 'Please refresh the page or return to the home page.'}
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick=${() => window.location.reload()}
                className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                ${isArabic ? 'تحديث الصفحة' : 'Reload'}
              </button>
              <a
                href="#/"
                onClick=${() => this.setState({ hasError: false, message: '' })}
                className="px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-sm font-medium hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
              >
                ${isArabic ? 'الرئيسية' : 'Home'}
              </a>
            </div>
          </div>
        </div>
      `;
    }

    return this.props.children;
  }
}
