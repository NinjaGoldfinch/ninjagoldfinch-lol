import { expect, test, type Page } from '@playwright/test';

// UN-01, the unslop brief's phase 1 (docs/design/unslop/BRIEF.md, ADR-081):
// what the brief's "done when" asks of every page, checked on the rendered
// page rather than its classes. Without JavaScript, so the server's HTML and
// its <noscript> controls are what is checked.
test.use({ javaScriptEnabled: false });

const ACCENT = 'oklch(0.79 0.12 302)';

const PAGES = [
	'/',
	'/champions',
	'/summoner/NinjaGoldfinch-OCENZ',
	'/champions/ahri',
	'/match/OC1_712351051',
	'/about',
	'/search'
];

/** Every element with text of its own: its weight, size and family, and a short label. */
function textStyles(page: Page) {
	return page.evaluate(() =>
		[...document.body.querySelectorAll('*')]
			.filter((el) =>
				[...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim())
			)
			.map((el) => {
				const style = getComputedStyle(el);
				return {
					what: `<${el.tagName.toLowerCase()}> ${el.textContent?.trim().slice(0, 40)}`,
					weight: Number(style.fontWeight),
					size: parseFloat(style.fontSize),
					family: style.fontFamily
				};
			})
	);
}

test('every page sets its text in IBM Plex, at weight 500 at most and 12px at least', async ({
	page
}) => {
	for (const path of PAGES) {
		await page.goto(path);
		const styles = await textStyles(page);
		expect(styles.length, path).toBeGreaterThan(10);
		for (const s of styles) {
			expect(s.weight, `${path} ${s.what}`).toBeLessThanOrEqual(500);
			expect(s.size, `${path} ${s.what}`).toBeGreaterThanOrEqual(12);
			expect(s.family, `${path} ${s.what}`).toMatch(/^"IBM Plex (Sans|Mono)"/);
		}
	}
});

test('the fonts are served by the site itself', async ({ page }) => {
	const fonts: string[] = [];
	page.on('requestfinished', (request) => {
		if (request.resourceType() === 'font') fonts.push(request.url());
	});
	await page.goto('/');
	await page.evaluate(() => document.fonts.ready);
	expect(fonts.length).toBeGreaterThan(0);
	for (const url of fonts) expect(new URL(url).origin).toBe(new URL(page.url()).origin);
});

test('lavender is only on the logo mark, the Search button, the win-rate bars and the LP', async ({
	page
}) => {
	for (const path of PAGES) {
		await page.goto(path);
		const found = await page.evaluate((accent) => {
			const props = [
				'color',
				'background-color',
				'border-top-color',
				'border-right-color',
				'border-bottom-color',
				'border-left-color',
				'box-shadow',
				'text-decoration-color',
				'fill',
				'stroke'
			];
			const allowed = (el: Element) =>
				// The logo mark: the diamond in the header's home link.
				(el.getAttribute('aria-hidden') === 'true' &&
					el.parentElement?.matches('header a[href="/"]')) ||
				// The primary action.
				(el.tagName === 'BUTTON' && el.textContent?.trim() === 'Search') ||
				// The win-rate bars' line at 50 %, and its key in their caption (UN-02).
				el.closest('[data-win-rate-bar], [data-win-rate-key]') !== null ||
				// The LP and the LP bar in the rank block (UN-05).
				el.closest('[data-lp]') !== null;
			return [...document.querySelectorAll('*')].flatMap((el) => {
				if (allowed(el)) return [];
				const style = getComputedStyle(el);
				return props
					.filter((p) => style.getPropertyValue(p).includes(accent))
					.map((p) => `<${el.tagName.toLowerCase()} class="${el.getAttribute('class')}"> ${p}`);
			});
		}, ACCENT);
		expect(found, path).toEqual([]);
	}
});

test('every control the keyboard reaches shows the lavender focus ring', async ({ page }) => {
	for (const path of ['/', '/champions', '/summoner/NinjaGoldfinch-OCENZ']) {
		await page.goto(path);
		const kinds = new Set<string>();
		for (let i = 0; i < 30; i++) {
			await page.keyboard.press('Tab');
			const focused = await page.evaluate(() => {
				const el = document.activeElement;
				if (!el || el === document.body) return null;
				const style = getComputedStyle(el);
				return {
					what: `<${el.tagName.toLowerCase()}> ${el.textContent?.trim().slice(0, 30) || el.getAttribute('name')}`,
					tag: el.tagName.toLowerCase(),
					outline: `${style.outlineStyle} ${style.outlineWidth} ${style.outlineColor}`,
					offset: style.outlineOffset
				};
			});
			if (!focused) break;
			kinds.add(focused.tag);
			expect(focused.outline, `${path} ${focused.what}`).toBe(`solid 2px ${ACCENT}`);
			expect(focused.offset, `${path} ${focused.what}`).toBe('2px');
		}
		// The header's input and the page's links at least; selects where the page has them.
		expect([...kinds], path).toEqual(expect.arrayContaining(['input', 'a']));
		if (path !== '/') expect([...kinds], path).toContain('select');
	}
});

test('no page scrolls sideways at 390px', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	for (const path of ['/', '/champions', '/summoner/NinjaGoldfinch-OCENZ']) {
		await page.goto(path);
		const width = await page.evaluate(() => document.documentElement.scrollWidth);
		expect(width, path).toBeLessThanOrEqual(390);
	}
});

// UN-02, the brief's phase 2.

test('a win-rate bar grows from the middle, clamps at 46 and 54, and keeps its line at 50', async ({
	page
}) => {
	await page.goto('/champions');
	const bars = await page.locator('main tbody tr').evaluateAll((rows) =>
		rows.map((row) => {
			const track = row.querySelector('[data-win-rate-bar]');
			const fill = track?.firstElementChild;
			const mark = track?.lastElementChild;
			if (!track || !(fill instanceof HTMLElement) || !(mark instanceof HTMLElement)) return null;
			const t = track.getBoundingClientRect();
			const f = fill.getBoundingClientRect();
			const m = mark.getBoundingClientRect();
			return {
				value: Number(track.nextElementSibling?.textContent?.replace('%', '')),
				track: [t.width, t.height],
				fill: { left: f.left - t.left, right: t.right - f.right, width: f.width },
				mark: { centre: m.left + m.width / 2 - t.left, top: m.top - t.top, height: m.height },
				colour: getComputedStyle(mark).backgroundColor
			};
		})
	);
	expect(bars.length).toBeGreaterThan(100);
	for (const bar of bars) {
		if (!bar) throw new Error('a row without a bar');
		expect(bar.track).toEqual([160, 6]);
		expect(bar.mark).toEqual({ centre: 80, top: -4, height: 14 });
		expect(bar.colour).toBe(ACCENT);
		// The value shown is rounded to 0.1, up to a pixel of bar.
		const width = (Math.min(Math.abs(bar.value - 50) / 4, 1) * 160) / 2;
		expect(Math.abs(bar.fill.width - width), String(bar.value)).toBeLessThan(1.5);
		// Above 50 it starts at the middle and grows right; below, it ends there.
		const origin = bar.value >= 50 ? bar.fill.left : bar.fill.right;
		expect(Math.abs(origin - 80), String(bar.value)).toBeLessThan(1.5);
	}
	await expect(page.getByRole('main')).toContainText(
		'Bars run from 46% to 54% win rate, the lavender line marks 50%'
	);
});

test("rows are the brief's heights: 44px on the front page, 40px on /champions, 88px a match", async ({
	page
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	const heights = (selector: string) =>
		page.locator(selector).evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
	await page.goto('/');
	for (const h of await heights('main tbody tr')) expect(h).toBe(44);
	await page.goto('/champions');
	for (const h of await heights('main tbody tr')) expect(h).toBe(40);
	await page.goto('/summoner/NinjaGoldfinch-OCENZ');
	const matches = await heights('main article');
	expect(matches.length).toBe(10);
	for (const h of matches) expect(h).toBe(88);
});

test("/champions' header row stays at the top of the window as the table scrolls", async ({
	page
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/champions');
	await page.evaluate(() => window.scrollTo(0, 2000));
	const top = await page.locator('main thead').evaluate((el) => el.getBoundingClientRect().top);
	expect(top).toBe(0);
});

test('one search box at a time: the hero on the front page, the header elsewhere', async ({
	page
}) => {
	await page.goto('/');
	await expect(page.getByRole('search')).toHaveCount(1);
	await expect(page.getByRole('main').getByRole('search')).toHaveCount(1);
	for (const path of ['/champions', '/summoner/NinjaGoldfinch-OCENZ', '/about']) {
		await page.goto(path);
		await expect(page.getByRole('banner').getByRole('search'), path).toHaveCount(1);
	}
});

// UN-04, the brief's phase 3b.

test('the server status sits beside the hero, the board below at full width; stacked below 1024px', async ({
	page
}) => {
	const boxes = async () => {
		const box = async (locator: import('@playwright/test').Locator) => {
			const b = await locator.boundingBox();
			if (!b) throw new Error('not laid out');
			return b;
		};
		return {
			hero: await box(page.getByRole('heading', { level: 1 })),
			search: await box(page.getByRole('main').getByRole('search')),
			status: await box(page.getByRole('region', { name: 'Server status' })),
			board: await box(page.getByRole('region', { name: 'Highest win rate in Ranked Solo' })),
			main: await box(page.getByRole('main'))
		};
	};

	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/');
	let b = await boxes();
	// Side by side: the status card to the right of the hero, overlapping it vertically.
	expect(b.status.x).toBeGreaterThan(b.search.x + b.search.width);
	expect(b.status.y).toBeLessThan(b.search.y + b.search.height);
	// The board under both, across the page's content width (32px padding each side).
	expect(b.board.y).toBeGreaterThan(b.status.y + b.status.height);
	expect(b.board.width).toBe(b.main.width - 64);

	await page.setViewportSize({ width: 1000, height: 900 });
	await page.goto('/');
	b = await boxes();
	// Stacked: hero text, then status, then the board, each full width.
	expect(b.status.y).toBeGreaterThan(b.search.y + b.search.height);
	expect(b.board.y).toBeGreaterThan(b.status.y + b.status.height);
	expect(b.status.width).toBe(b.board.width);
});

// UN-05, the brief's phase 3c.

test("the rank block: the site's own emblem, the LP bar and the newest Solo/Duo games", async ({
	page
}) => {
	await page.goto('/summoner/NinjaGoldfinch-OCENZ');
	const rank = page.getByRole('region', { name: 'Rank' });
	const emblem = rank.locator('img');
	await expect(emblem).toHaveAttribute('src', '/ranked-emblems/emblem-emerald.png');
	expect(await emblem.evaluate((img) => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
	await expect(rank.getByRole('meter')).toHaveAttribute('aria-valuenow', '67');

	// Every match on the fixture's first page is Ranked Solo/Duo, newest first.
	const rows = page.getByRole('region', { name: 'Recent matches' }).getByRole('article');
	const results = await rows.evaluateAll((articles) =>
		articles.map((a) => a.getAttribute('aria-label')?.split(' as ')[0])
	);
	const strip = rank.getByRole('list', { name: /Ranked Solo\/Duo games, newest first/ });
	await expect(strip.getByRole('listitem')).toHaveText(results.slice(0, 10).map((r) => r ?? ''));
});

test('the strip is left out when the page does not hold the newest games', async ({ page }) => {
	for (const query of ['?page=2', '?champion=234', '?queue=440']) {
		await page.goto(`/summoner/NinjaGoldfinch-OCENZ${query}`);
		const rank = page.getByRole('region', { name: 'Rank' });
		await expect(rank, query).toContainText('Emerald III');
		await expect(rank.getByRole('list'), query).toHaveCount(0);
	}
});

// FIX-26: a long region name wrapped the status card's footer, and its link
// fell onto a line of its own.

test("the status card's link stays beside its caption, however long the region's name", async ({
	page
}) => {
	for (const width of [390, 1024, 1280, 1440]) {
		await page.setViewportSize({ width, height: 900 });
		await page.goto('/?region=kr');
		const status = page.getByRole('region', { name: 'Server status' });
		const caption = await status.getByText(/^Riot status feed for Korea/).boundingBox();
		const link = await status.getByRole('link', { name: 'Status page' }).boundingBox();
		if (!caption || !link) throw new Error('not laid out');
		// To the right of the caption, and not below its last line.
		expect(link.x, `${width}px`).toBeGreaterThanOrEqual(caption.x + caption.width);
		expect(link.y + link.height, `${width}px`).toBeLessThanOrEqual(caption.y + caption.height + 1);
	}
});
