// Creates a Ziina payment intent for the fixed-price SEO audit and returns the hosted payment page URL.
//
// Needs the ZIINA_API_KEY environment variable (Netlify > Site configuration > Environment variables,
// scope: Functions). The key stays on the server and is never sent to the browser or written to logs.
// Set ZIINA_TEST_MODE=true to create test payments that charge nothing.
//
// The amount is fixed here on purpose: the browser cannot choose or change what is charged.

const AMOUNT_FILS = 99900; // 999 AED, VAT included. Ziina amounts are in fils (1 AED = 100 fils).
const ZIINA_URL = 'https://api-v2.ziina.com/api/payment_intent';

const json = (body, status = 200, headers = {}) =>
	new Response(JSON.stringify(body), {
		status,
		headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers },
	});

export default async (req) => {
	if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405, { Allow: 'POST' });

	const apiKey = process.env.ZIINA_API_KEY;
	if (!apiKey) return json({ error: 'not_configured' }, 503);

	const site = (process.env.URL || 'https://growpha.com').replace(/\/+$/, '');
	const payload = {
		amount: AMOUNT_FILS,
		currency_code: 'AED',
		message: 'Growpha SEO audit (999 AED, VAT included)',
		success_url: `${site}/pay-audit/thanks/`,
		cancel_url: `${site}/pay-audit/?status=cancelled`,
		failure_url: `${site}/pay-audit/?status=failed`,
	};
	if (process.env.ZIINA_TEST_MODE === 'true') payload.test = true;

	let res;
	try {
		res = await fetch(ZIINA_URL, {
			method: 'POST',
			headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
			body: JSON.stringify(payload),
			signal: AbortSignal.timeout(8000),
		});
	} catch {
		return json({ error: 'upstream_unreachable' }, 502);
	}

	if (!res.ok) {
		console.error('Ziina payment_intent failed with HTTP', res.status);
		return json({ error: 'upstream_error' }, 502);
	}

	const data = await res.json().catch(() => null);
	let url;
	try {
		url = new URL(data?.redirect_url);
	} catch {
		url = null;
	}
	if (!url || url.protocol !== 'https:') return json({ error: 'bad_upstream_response' }, 502);

	return json({ url: url.href });
};

export const config = { path: '/api/create-payment' };
