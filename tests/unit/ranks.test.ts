import { describe, expect, it } from 'vitest';
import type { LeagueEntry } from '#lib/api/riot.ts';
import type { components } from '#lib/api/schema.d.ts';
import { toLeagueEntries } from '#lib/api/riot.ts';
import {
	describeRanks,
	lpProgress,
	recentSoloResults,
	soloRankLabel,
	titleCase
} from '#lib/domain/ranks.ts';
import { PROFILE_PATH, fixtureBody } from './fixtures.ts';

const entry = (over: Partial<LeagueEntry>): LeagueEntry => ({
	queueType: 'RANKED_SOLO_5x5',
	tier: 'EMERALD',
	rank: 'III',
	leaguePoints: 67,
	wins: 475,
	losses: 464,
	...over
});

describe('describeRanks', () => {
	it('names the queue and tier, with a whole-percent win rate', () => {
		expect(describeRanks([entry({})])).toEqual([
			{
				queue: 'Ranked Solo/Duo',
				tier: 'Emerald III',
				tierKey: 'emerald',
				division: 'III',
				leaguePoints: 67,
				wins: 475,
				losses: 464,
				winRate: 51
			}
		]);
	});

	it('shows no division for apex tiers', () => {
		expect(describeRanks([entry({ tier: 'GRANDMASTER', rank: 'I' })])[0].tier).toBe('Grandmaster');
		expect(describeRanks([entry({ tier: 'GRANDMASTER', rank: 'I' })])[0]).toMatchObject({
			tierKey: 'grandmaster',
			division: null
		});
	});

	it('puts Solo/Duo before Flex and leaves other queues out', () => {
		const ranks = describeRanks([
			entry({ queueType: 'RANKED_FLEX_SR' }),
			entry({ queueType: 'CHERRY' }),
			entry({})
		]);
		expect(ranks.map((r) => r.queue)).toEqual(['Ranked Solo/Duo', 'Ranked Flex']);
	});

	it('gives 0% before any games', () => {
		expect(describeRanks([entry({ wins: 0, losses: 0 })])[0].winRate).toBe(0);
	});
});

describe('titleCase', () => {
	it('keeps the first letter and lowers the rest', () => {
		expect(titleCase('EMERALD')).toBe('Emerald');
		expect(titleCase('GRANDMASTER')).toBe('Grandmaster');
	});
});

describe('soloRankLabel', () => {
	it('is the Solo/Duo rank as the profile shows it', () => {
		const profile = fixtureBody(PROFILE_PATH) as components['schemas']['ProfileBody'];
		expect(soloRankLabel(toLeagueEntries(profile.league))).toBe('Emerald III');
		expect(soloRankLabel([entry({ queueType: 'RANKED_FLEX_SR' }), entry({ tier: 'MASTER' })])).toBe(
			'Master'
		);
	});

	it('is undefined when unranked in Solo/Duo or unknown', () => {
		expect(soloRankLabel([])).toBeUndefined();
		expect(soloRankLabel(null)).toBeUndefined();
		expect(soloRankLabel([entry({ queueType: 'RANKED_FLEX_SR' })])).toBeUndefined();
	});
});

describe('lpProgress', () => {
	const at = (tierKey: string, division: string | null, leaguePoints: number) =>
		lpProgress({ tierKey, division, leaguePoints });

	it('counts the LP to the next division within the tier', () => {
		expect(at('emerald', 'IV', 63)).toEqual({ percent: 63, toNext: 37, next: 'Emerald III' });
		expect(at('gold', 'II', 0)).toEqual({ percent: 0, toNext: 100, next: 'Gold I' });
	});

	it('goes up a tier from division I, and to Master from Diamond I', () => {
		expect(at('emerald', 'I', 90)?.next).toBe('Diamond IV');
		expect(at('iron', 'I', 10)?.next).toBe('Bronze IV');
		expect(at('diamond', 'I', 50)?.next).toBe('Master');
	});

	it('keeps the bar within 0 and 100 LP', () => {
		expect(at('silver', 'III', 120)).toEqual({ percent: 100, toNext: 0, next: 'Silver II' });
		expect(at('silver', 'III', -5)).toEqual({ percent: 0, toNext: 100, next: 'Silver II' });
	});

	it('has none for the apex tiers or a rank it does not know', () => {
		expect(at('master', null, 230)).toBeNull();
		expect(at('challenger', null, 1200)).toBeNull();
		expect(at('mithril', 'II', 40)).toBeNull();
		expect(at('gold', 'V', 40)).toBeNull();
	});
});

describe('recentSoloResults', () => {
	const game = (queueId: number | null, result: 'win' | 'loss' | 'remake') => ({ queueId, result });

	it('keeps the Ranked Solo/Duo games in order, at most ten', () => {
		const games = [
			game(420, 'win'),
			game(440, 'loss'),
			game(420, 'remake'),
			game(null, 'loss'),
			...Array.from({ length: 12 }, (_, i) => game(420, i % 2 ? 'loss' : 'win'))
		];
		const results = recentSoloResults(games);
		expect(results).toHaveLength(10);
		expect(results.slice(0, 4)).toEqual(['win', 'remake', 'win', 'loss']);
	});

	it('shows fewer when the page has fewer', () => {
		expect(recentSoloResults([game(420, 'loss'), game(450, 'win')])).toEqual(['loss']);
		expect(recentSoloResults([])).toEqual([]);
	});
});
