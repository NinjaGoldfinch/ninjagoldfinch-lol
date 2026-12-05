import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import RankBlock from '#lib/components/RankBlock.svelte';
import type { RankView } from '#lib/domain/ranks.ts';

// UN-05: the profile's rank block, rendered on the server as the page sends it.

const emerald: RankView = {
	queue: 'Ranked Solo/Duo',
	tier: 'Emerald IV',
	tierKey: 'emerald',
	division: 'IV',
	leaguePoints: 63,
	wins: 568,
	losses: 564,
	winRate: 50
};

const text = (body: string) =>
	body
		.replace(/<!--[\s\S]*?-->/g, '')
		.replace(/<[^>]+>/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();

describe('RankBlock', () => {
	it("shows the tier's emblem from the site, the tier, its LP and the record", () => {
		const { body } = render(RankBlock, { props: { rank: emerald } });
		expect(body).toContain('src="/ranked-emblems/emblem-emerald.png"');
		expect(body).toContain('width="88"');
		expect(text(body)).toContain('Ranked Solo/Duo Emerald IV 63 LP');
		expect(text(body)).toContain('568W 564L 50% win rate');
	});

	it('fills the LP bar to the LP and names the next division', () => {
		const { body } = render(RankBlock, { props: { rank: emerald } });
		expect(body).toContain('aria-valuenow="63"');
		expect(body).toContain('width: 63%');
		expect(text(body)).toContain('0 37 LP to Emerald III');
	});

	it('has no LP bar from Master up, only the LP', () => {
		const master = {
			...emerald,
			tier: 'Master',
			tierKey: 'master',
			division: null,
			leaguePoints: 231
		};
		const { body } = render(RankBlock, { props: { rank: master } });
		expect(body).not.toContain('role="meter"');
		expect(text(body)).toContain('Master 231 LP');
		expect(text(body)).not.toContain('LP to');
		expect(body).toContain('src="/ranked-emblems/emblem-master.png"');
	});

	it('draws one cell per recent game, newest first, each named', () => {
		const { body } = render(RankBlock, {
			props: { rank: emerald, recent: ['win', 'loss', 'remake'] }
		});
		expect(text(body)).toContain('Last 3 games, newest first');
		const cells = [...body.matchAll(/<li[^>]*title="([^"]+)"/g)].map((m) => m[1]);
		expect(cells).toEqual(['Victory', 'Defeat', 'Remake']);
		expect(text(body)).toContain('Victory Defeat Remake');
	});

	it('leaves the strip out without recent games', () => {
		for (const recent of [null, []]) {
			const { body } = render(RankBlock, { props: { rank: emerald, recent } });
			expect(body).not.toContain('<ol');
			expect(text(body)).not.toContain('newest first');
		}
	});

	it('shows no emblem for a tier it has none for', () => {
		const odd = { ...emerald, tierKey: 'mithril', division: 'II' };
		const { body } = render(RankBlock, { props: { rank: odd } });
		expect(body).not.toContain('<img');
	});
});
