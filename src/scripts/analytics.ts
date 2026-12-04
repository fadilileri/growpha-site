// GA4 event helpers. All events go through the Google tag installed in BaseHead.astro
// (G-DXWSC1BWQ3). With consent denied, Consent Mode sends cookieless pings only.
// Never pass personal data (names, emails, phone numbers, message text, URLs typed by the visitor).

type EventParams = Record<string, string | number>;

export function track(name: string, params: EventParams = {}): void {
	const g = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
	if (typeof g === 'function') g('event', name, params);
}

const clean = (value: string | null | undefined): string => (value ?? '').replace(/\s+/g, ' ').trim().slice(0, 100);

const AUDIT_PATH = '/request-audit';
const AUDIT_FORM_ANCHOR = '#audit-form';

const trimSlash = (path: string): string => path.replace(/\/+$/, '');

function isSiteUrl(url: URL): boolean {
	return url.origin === location.origin || url.hostname.replace(/^www\./, '') === 'growpha.com';
}

/** True for links to /request-audit/ (relative or absolute, any hash or query), and for in-page jumps to the audit form. */
function isAuditCta(href: string): boolean {
	let url: URL;
	try {
		url = new URL(href, location.href);
	} catch {
		return false;
	}
	if (!isSiteUrl(url)) return false;
	return trimSlash(url.pathname) === AUDIT_PATH;
}

document.addEventListener('click', (event) => {
	const target = event.target;
	if (!(target instanceof Element)) return;
	const link = target.closest('a[href]');
	if (!link) return;

	const text = clean(link.textContent) || clean(link.getAttribute('aria-label'));

	if (link.matches('a[href*="wa.me"]')) {
		track('whatsapp_click', { link_location: location.pathname, link_text: text });
		return;
	}

	const href = link.getAttribute('href') ?? '';
	if (isAuditCta(href)) {
		track('cta_click', { cta_text: text, cta_location: location.pathname });
	}
});
