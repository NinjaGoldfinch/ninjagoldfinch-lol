import { KAGE_URL } from '#lib/domain/site.ts';
import { cacheControl } from '#lib/server/cache.ts';
import type { RequestHandler } from './$types';

// Kage is a separate web app (ADR-085). A 307, so a browser does not keep the
// redirect if the owner points /kage elsewhere; the query string is dropped.
export const GET: RequestHandler = () =>
	new Response(null, { status: 307, headers: { location: KAGE_URL, ...cacheControl('none') } });
