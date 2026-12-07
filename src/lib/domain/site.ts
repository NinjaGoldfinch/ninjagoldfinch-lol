// The site's own chrome, from its configured name (PUBLIC_SITE_NAME).

// Kage's front door, a separate web app (ADR-085; Kage ADR 0014). `/kage` and the footer link go here.
export const KAGE_URL = 'https://kagerec.gg/';

/**
 * The header's wordmark: the name before its last dot, and the rest muted
 * (`ninjagoldfinch` and `.lol`). A name without a dot, or with nothing on one
 * side of it, is all name.
 */
export function wordmark(siteName: string): { name: string; tld: string } {
	const dot = siteName.lastIndexOf('.');
	if (dot <= 0 || dot === siteName.length - 1) return { name: siteName, tld: '' };
	return { name: siteName.slice(0, dot), tld: siteName.slice(dot) };
}

/** Whether `href` is the page shown or a page under it, for the nav's current link. */
export function isCurrentSection(pathname: string, href: string): boolean {
	return pathname === href || pathname.startsWith(`${href}/`);
}
