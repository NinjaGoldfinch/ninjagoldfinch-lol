import { describe, expect, it } from 'vitest';
import { GET } from '../../src/routes/kage/+server.ts';

// The literal URL, not KAGE_URL, so changing the constant fails these.
describe('/kage', () => {
	for (const path of ['/kage', '/kage?x=1']) {
		it(`${path} redirects to Kage, uncached, without the query`, async () => {
			const event = { url: new URL(`http://localhost${path}`) } as Parameters<typeof GET>[0];
			const response = await GET(event);
			expect(response.status).toBe(307);
			expect(response.headers.get('location')).toBe('https://kagerec.gg/');
			expect(response.headers.get('cache-control')).toBe('no-store');
		});
	}
});
