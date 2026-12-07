import { expect, test } from '@playwright/test';

// /kage redirects to Kage on kagerec.gg, and the footer links there (ADR-085).
// The pages work without JavaScript, and so do these tests. The URL is written
// out, not imported, so changing the constant fails them.

test.use({ javaScriptEnabled: false });

const KAGE = 'https://kagerec.gg/';

// The fixed headers of security.test.ts. A redirect has no CSP: SvelteKit adds
// it only to rendered pages (ADR-055).
const HEADERS = {
	'strict-transport-security': 'max-age=31536000',
	'x-content-type-options': 'nosniff',
	'referrer-policy': 'strict-origin-when-cross-origin',
	'x-frame-options': 'DENY',
	'cross-origin-opener-policy': 'same-origin',
	'permissions-policy':
		'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()'
};

test('/kage redirects to Kage, uncached, with the security headers', async ({ request }) => {
	const response = await request.get('/kage', { maxRedirects: 0 });
	expect(response.status()).toBe(307);
	const headers = response.headers();
	expect(headers['location']).toBe(KAGE);
	expect(headers['cache-control']).toBe('no-store');
	for (const [name, value] of Object.entries(HEADERS)) expect(headers[name], name).toBe(value);
});

test('/kage drops the query string', async ({ request }) => {
	const response = await request.get('/kage?x=1', { maxRedirects: 0 });
	expect(response.status()).toBe(307);
	expect(response.headers()['location']).toBe(KAGE);
});

test('HEAD /kage answers the same', async ({ request }) => {
	const response = await request.head('/kage', { maxRedirects: 0 });
	expect(response.status()).toBe(307);
	expect(response.headers()['location']).toBe(KAGE);
});

// SvelteKit answers a trailing slash before the hooks run, so that hop has no
// cache-control or security headers, as on every route.
test('/kage/ goes to /kage, then to Kage', async ({ request }) => {
	const first = await request.get('/kage/', { maxRedirects: 0 });
	expect(first.status()).toBe(308);
	expect(first.headers()['location']).toBe('../kage');
	const second = await request.get('/kage', { maxRedirects: 0 });
	expect(second.status()).toBe(307);
	expect(second.headers()['location']).toBe(KAGE);
});

test('/kage/anything is the not-found page', async ({ request }) => {
	const response = await request.get('/kage/anything', { maxRedirects: 0 });
	expect(response.status()).toBe(404);
	expect(response.headers()['location']).toBeUndefined();
	expect(response.headers()['cache-control']).toBe('public, s-maxage=60');
	expect(await response.text()).toContain('Not found');
});

for (const path of ['/', '/about', '/no-such-page']) {
	test(`${path} has the Kage link and the legal notice in the footer`, async ({ page }) => {
		await page.goto(path);
		const footer = page.locator('footer');
		const link = footer.getByRole('link', { name: 'Kage', exact: true });
		await expect(link).toHaveAttribute('href', KAGE);
		await expect(footer).toContainText('Riot Games');
	});
}
