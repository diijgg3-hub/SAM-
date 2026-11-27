export const FIREBASE_CONFIG = {
  projectId: 'gen-lang-client-0549572224',
  appId: '1:208748923582:web:e212b73f28877beb1facef',
  apiKey: 'AIzaSyANaN7Wf0BShWbuu8sbvZ00FGdyVw5i5Rs',
  authDomain: 'gen-lang-client-0549572224.firebaseapp.com',
  firestoreDatabaseId: 'ai-studio-f99bade7-6813-4076-8646-a75f25664728',
  storageBucket: 'gen-lang-client-0549572224.firebasestorage.app',
  messagingSenderId: '208748923582',
  measurementId: '',
  oAuthClientId: '208748923582-qfhkjkpkqa8j2c71r92k1mcogb7mtprj.apps.googleusercontent.com',
  recaptchaSiteKey: '',
};

export const CURRENCIES = ['IQD', 'USD', 'AED', 'SAR', 'EGP', 'other'];

export const MAX_MENU_ITEMS = 100;
export const MAX_IMAGE_BASE64_LEN = 145000;
export const RESERVED_SLUGS = new Set(['dashboard', 'admin', 'login', 'api', 'app', 'settings']);

// Verbatim patterns synchronized with firebase-blueprint.json & firestore.rules
export const SLUG_REGEX = /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/;
export const PHONE_REGEX = /^\+[1-9][0-9]{6,14}$/;
export const INSTAGRAM_REGEX = /^[a-zA-Z0-9._]{1,30}$/;
export const TELEGRAM_REGEX = /^[a-zA-Z0-9_]{3,32}$/;
export const FACEBOOK_USERNAME_REGEX = /^[a-zA-Z0-9.]{3,50}$/;
export const FACEBOOK_URL_REGEX = /^https:\/\/([a-z0-9-]+\.)?facebook\.com\/[a-zA-Z0-9._/?=&%-]+$/;
export const TIKTOK_REGEX = /^[a-zA-Z0-9._]{2,24}$/;
