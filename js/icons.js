import { html } from './html.js';

function Svg({ className = 'w-4 h-4', children }) {
  return html`
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className=${className}
      aria-hidden="true"
    >
      ${children}
    </svg>
  `;
}

export const ArrowLeft = ({ className }) => html`<${Svg} className=${className}><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></${Svg}>`;
export const ArrowRight = ({ className }) => html`<${Svg} className=${className}><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></${Svg}>`;
export const Check = ({ className }) => html`<${Svg} className=${className}><path d="M20 6 9 17l-5-5"/></${Svg}>`;
export const Copy = ({ className }) => html`<${Svg} className=${className}><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></${Svg}>`;
export const Download = ({ className }) => html`<${Svg} className=${className}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></${Svg}>`;
export const Edit3 = ({ className }) => html`<${Svg} className=${className}><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></${Svg}>`;
export const ExternalLink = ({ className }) => html`<${Svg} className=${className}><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></${Svg}>`;
export const Eye = ({ className }) => html`<${Svg} className=${className}><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></${Svg}>`;
export const EyeOff = ({ className }) => html`<${Svg} className=${className}><path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/></${Svg}>`;
export const Globe = ({ className }) => html`<${Svg} className=${className}><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></${Svg}>`;
export const ImagePlus = ({ className }) => html`<${Svg} className=${className}><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7"/><line x1="16" x2="22" y1="5" y2="5"/><line x1="19" x2="19" y1="2" y2="8"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></${Svg}>`;
export const Instagram = ({ className }) => html`<${Svg} className=${className}><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></${Svg}>`;
export const Loader2 = ({ className }) => html`<${Svg} className=${className}><path d="M21 12a9 9 0 1 1-6.219-8.56"/></${Svg}>`;
export const LogOut = ({ className }) => html`<${Svg} className=${className}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></${Svg}>`;
export const MapPin = ({ className }) => html`<${Svg} className=${className}><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></${Svg}>`;
export const MessageCircle = ({ className }) => html`<${Svg} className=${className}><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></${Svg}>`;
export const Minus = ({ className }) => html`<${Svg} className=${className}><path d="M5 12h14"/></${Svg}>`;
export const Moon = ({ className }) => html`<${Svg} className=${className}><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></${Svg}>`;
export const Phone = ({ className }) => html`<${Svg} className=${className}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></${Svg}>`;
export const Plus = ({ className }) => html`<${Svg} className=${className}><path d="M5 12h14"/><path d="M12 5v14"/></${Svg}>`;
export const QrCode = ({ className }) => html`<${Svg} className=${className}><rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/></${Svg}>`;
export const Send = ({ className }) => html`<${Svg} className=${className}><path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/></${Svg}>`;
export const ShieldCheck = ({ className }) => html`<${Svg} className=${className}><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></${Svg}>`;
export const ShoppingBag = ({ className }) => html`<${Svg} className=${className}><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></${Svg}>`;
export const Smartphone = ({ className }) => html`<${Svg} className=${className}><rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/></${Svg}>`;
export const Sun = ({ className }) => html`<${Svg} className=${className}><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></${Svg}>`;
export const Trash2 = ({ className }) => html`<${Svg} className=${className}><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></${Svg}>`;
export const UtensilsCrossed = ({ className }) => html`<${Svg} className=${className}><path d="m16 2-2.3 2.3a3 3 0 0 0 0 4.2l1.8 1.8a3 3 0 0 0 4.2 0L22 8"/><path d="M15 15 3.3 3.3a4.2 4.2 0 0 0 0 6l7.3 7.3c.7.7 2 .7 2.8 0L15 15Zm0 0 7 7"/><path d="m2.1 21.8 6.4-6.3"/><path d="m19 5-7 7"/></${Svg}>`;
export const X = ({ className }) => html`<${Svg} className=${className}><path d="M18 6 6 18"/><path d="m6 6 12 12"/></${Svg}>`;
