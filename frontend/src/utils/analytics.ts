// Analytics + conversion tracking entry point.
// IDs come from Vite env vars (VITE_GA_MEASUREMENT_ID, VITE_GTM_ID) — nothing
// is hardcoded, and no script loads when the variables are absent, so local
// development and staging stay clean. Every lead event is also recorded in the
// INMY backend (/api/analytics/lead) so conversion data does not depend on a
// third-party account existing.
type EnvLike = Record<string, string | undefined>;
const env: EnvLike = (import.meta as unknown as { env: EnvLike }).env || {};
const GA_ID = env.VITE_GA_MEASUREMENT_ID;
const GTM_ID = env.VITE_GTM_ID;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function injectScript(src: string): void {
  if (document.querySelector(`script[src="${src}"]`)) return;
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

function loadGoogle(): void {
  if (GTM_ID) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    injectScript(`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`);
  } else if (GA_ID) {
    injectScript(`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer!.push(args);
    };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, { send_page_view: true });
  }
}

function gtagEvent(name: string, params: Record<string, unknown>): void {
  if (typeof window.gtag === 'function') {
    window.gtag('event', name, params);
  } else if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({ event: name, ...params });
  }
}

const FIRE_ONCE = new Set<string>();
function fireLeadEvent(type: string, detail: string): void {
  if (FIRE_ONCE.has(type + detail)) return; // per pageload dedupe
  FIRE_ONCE.add(type + detail);
  gtagEvent(type, { detail, page: window.location.pathname });
  // Backend logging is best-effort; conversion UX must never block on it.
  import('./api')
    .then(({ trackLeadEvent }) => trackLeadEvent(type, detail))
    .catch(() => {});
}

function classifyLink(href: string): string | null {
  if (href.startsWith('tel:')) return 'phone_cta';
  if (href.startsWith('mailto:')) return 'email_cta';
  if (/wa\.me|whatsapp/i.test(href)) return 'whatsapp_cta';
  return null;
}

function initLeadClickTracking(): void {
  document.addEventListener(
    'click',
    (e) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';
      const kind = classifyLink(href);
      if (kind) {
        fireLeadEvent(kind, href.slice(0, 120));
        return;
      }
      // Any link to /contact from a service/project/blog page is an enquiry intent.
      if ((href === '/contact' || href.endsWith('/contact')) && window.location.pathname !== '/contact') {
        const from = window.location.pathname;
        const type =
          from.startsWith('/services/') || from === '/services'
            ? 'service_enquiry'
            : from.startsWith('/projects/') || from === '/projects'
              ? 'project_enquiry'
              : 'service_enquiry';
        fireLeadEvent(type, `${type} from ${from}`);
      }
    },
    true
  );
}

export function initAnalytics(): void {
  loadGoogle();
  initLeadClickTracking();
}

export { fireLeadEvent, gtagEvent };
