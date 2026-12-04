// Cookie banner behaviour (Google Consent Mode v2). The default state and any stored choice are
// applied by the inline script in BaseHead.astro before the Google tag loads. This file handles
// the Accept / Reject buttons and the "Cookie settings" link in the footer.

const STORAGE_KEY = 'growpha_consent';

type Choice = 'granted' | 'denied';

function gtag(...args: unknown[]): void {
	// `gtag` is defined by the inline script in BaseHead.astro.
	const g = (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag;
	if (typeof g === 'function') g(...args);
}

function deleteAnalyticsCookies(): void {
	const names = document.cookie
		.split(';')
		.map((c) => c.split('=')[0].trim())
		.filter((n) => n === '_ga' || n.startsWith('_ga_'));
	const parts = location.hostname.split('.');
	const domains = ['', location.hostname];
	for (let i = 1; i < parts.length - 1; i++) domains.push('.' + parts.slice(i).join('.'));
	for (const name of names) {
		for (const domain of domains) {
			document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain ? `; domain=${domain}` : ''}`;
		}
	}
}

function setChoice(choice: Choice): void {
	try {
		localStorage.setItem(STORAGE_KEY, choice);
	} catch {
		/* storage unavailable: the choice applies to this page view only */
	}
	gtag('consent', 'update', { analytics_storage: choice });
	if (choice === 'denied') deleteAnalyticsCookies();
	document.documentElement.dataset.consent = choice;
}

function reopen(): void {
	try {
		localStorage.removeItem(STORAGE_KEY);
	} catch {
		/* ignore */
	}
	document.documentElement.dataset.consent = 'unset';
	const accept = document.querySelector<HTMLElement>('[data-consent-accept]');
	accept?.focus();
}

document.addEventListener('click', (event) => {
	const target = event.target;
	if (!(target instanceof Element)) return;
	if (target.closest('[data-consent-accept]')) setChoice('granted');
	else if (target.closest('[data-consent-reject]')) setChoice('denied');
	else if (target.closest('[data-cookie-settings]')) reopen();
});
