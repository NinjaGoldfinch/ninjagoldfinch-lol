import { expect, test } from '@playwright/test';

// SPD-10: connections to the image hosts open early, and a page's main icon
// loads at once and first. Checked without JavaScript, as the server sends it.
test.use({ javaScriptEnabled: false });

const preconnects = (page: import('@playwright/test').Page) =>
	page
		.locator('head link[rel="preconnect"]')
		.evaluateAll((links) => links.map((l) => l.getAttribute('href')));

test('every page preconnects to Data Dragon; profile and match pages to CommunityDragon too', async ({
	page
}) => {
	await page.goto('/champions/ahri');
	expect(await preconnects(page)).toEqual(['https://ddragon.leagueoflegends.com']);

	for (const path of ['/summoner/NinjaGoldfinch-OCENZ', '/match/OC1_712351051']) {
		await page.goto(path);
		expect((await preconnects(page)).toSorted(), path).toEqual([
			'https://ddragon.leagueoflegends.com',
			'https://raw.communitydragon.org'
		]);
	}
});

test("the champion page's header icon and the profile icon load first", async ({ page }) => {
	await page.goto('/champions/ahri');
	const champion = page.locator('main img[src$="/champion/Ahri.png"]').first();
	await expect(champion).toHaveAttribute('loading', 'eager');
	await expect(champion).toHaveAttribute('fetchpriority', 'high');

	await page.goto('/summoner/NinjaGoldfinch-OCENZ');
	const profile = page.locator('header img[src*="/profileicon/"]');
	await expect(profile).not.toHaveAttribute('loading', 'lazy');
	await expect(profile).toHaveAttribute('fetchpriority', 'high');
});

test('every image keeps its size and decodes off the main thread', async ({ page }) => {
	// The fewest images each page shows from the fixtures. The front page's
	// are the top win rates the trimmed static data can name (ADR-076).
	for (const [path, least] of [
		['/', 2],
		['/?region=kr', 2],
		['/summoner/NinjaGoldfinch-OCENZ', 6],
		['/match/OC1_712351051?tab=builds&build=1', 6],
		['/champions/ahri', 6]
	] as const) {
		await page.goto(path);
		const images = await page.locator('img').evaluateAll((imgs) =>
			imgs.map((i) => ({
				src: i.getAttribute('src'),
				width: i.getAttribute('width'),
				height: i.getAttribute('height'),
				decoding: i.getAttribute('decoding')
			}))
		);
		expect(images.length, path).toBeGreaterThanOrEqual(least);
		for (const image of images) {
			expect(image.width, `${path} ${image.src}`).toBeTruthy();
			expect(image.height, `${path} ${image.src}`).toBeTruthy();
			expect(image.decoding, `${path} ${image.src}`).toBe('async');
		}
	}
});

test("/champions loads the first screen's icons at once and the rest lazily", async ({ page }) => {
	// UN-03: the first 15 rows are eager and fetched first, so none paints as a
	// blank tile; later rows stay lazy. Rows the trimmed static data cannot name
	// have no icon, so each icon is matched to its row's number.
	await page.goto('/champions');
	const icons = await page.locator('main tbody tr').evaluateAll((rows) =>
		rows.flatMap((row, i) => {
			const img = row.querySelector('img');
			return img
				? [
						{
							row: i + 1,
							loading: img.getAttribute('loading'),
							fetchpriority: img.getAttribute('fetchpriority'),
							width: img.getAttribute('width'),
							height: img.getAttribute('height')
						}
					]
				: [];
		})
	);
	expect(icons.some((icon) => icon.row <= 15)).toBe(true);
	expect(icons.some((icon) => icon.row > 15)).toBe(true);
	for (const icon of icons) {
		const first = icon.row <= 15;
		expect(icon, `row ${icon.row}`).toEqual({
			row: icon.row,
			loading: first ? 'eager' : 'lazy',
			fetchpriority: first ? 'high' : 'auto',
			width: '28',
			height: '28'
		});
	}
});
