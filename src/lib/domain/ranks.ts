import type { LeagueEntry } from '#lib/api/riot.ts';
import type { MatchRow } from '#lib/domain/matches.ts';

/** A ranked queue as the profile shows it. Official rank only: no MMR estimates. */
export interface RankView {
	queue: string;
	/** e.g. `Emerald III`, or `Master` (apex tiers have no division). */
	tier: string;
	/** Riot's tier in lower case, `emerald`, for its emblem. */
	tierKey: string;
	/** `IV` to `I`; null for the apex tiers, which have none. */
	division: string | null;
	leaguePoints: number;
	wins: number;
	losses: number;
	/** Whole percent. */
	winRate: number;
}

const QUEUES: Record<string, string> = {
	RANKED_SOLO_5x5: 'Ranked Solo/Duo',
	RANKED_FLEX_SR: 'Ranked Flex'
};
const QUEUE_ORDER = Object.keys(QUEUES);
const APEX = new Set(['MASTER', 'GRANDMASTER', 'CHALLENGER']);
/** Riot's tiers with divisions, lowest first. Above Diamond I is Master. */
const DIVIDED = ['IRON', 'BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'EMERALD', 'DIAMOND'];
const DIVISIONS = ['IV', 'III', 'II', 'I'];

/** Solo/Duo first, then Flex; other queues are left out. */
export function describeRanks(entries: LeagueEntry[]): RankView[] {
	return entries
		.filter((e) => e.queueType in QUEUES)
		.sort((a, b) => QUEUE_ORDER.indexOf(a.queueType) - QUEUE_ORDER.indexOf(b.queueType))
		.map((e) => {
			const tier = titleCase(e.tier);
			const games = e.wins + e.losses;
			return {
				queue: QUEUES[e.queueType],
				tier: APEX.has(e.tier) ? tier : `${tier} ${e.rank}`,
				tierKey: e.tier.toLowerCase(),
				division: APEX.has(e.tier) ? null : e.rank,
				leaguePoints: e.leaguePoints,
				wins: e.wins,
				losses: e.losses,
				winRate: games > 0 ? Math.round((e.wins * 100) / games) : 0
			};
		});
}

/** `EMERALD` → `Emerald`. */
export function titleCase(word: string): string {
	return word.charAt(0) + word.slice(1).toLowerCase();
}

/** The Solo/Duo rank as the profile shows it (`Emerald III`), for recent searches; undefined when unranked or unknown. */
export function soloRankLabel(entries: LeagueEntry[] | null): string | undefined {
	return entries
		? describeRanks(entries).find((r) => r.queue === QUEUES.RANKED_SOLO_5x5)?.tier
		: undefined;
}

/**
 * How far a rank is through its division (UN-05): its LP out of 100, the LP
 * still to go, and the division that follows: `Emerald II` after `Emerald
 * III`, `Diamond IV` after `Emerald I`, `Master` after `Diamond I`. Riot's own
 * numbers, nothing estimated. null for the apex tiers, which have no
 * divisions, and for a tier or division the site does not know.
 */
export function lpProgress(
	rank: Pick<RankView, 'tierKey' | 'division' | 'leaguePoints'>
): { percent: number; toNext: number; next: string } | null {
	const tier = DIVIDED.indexOf(rank.tierKey.toUpperCase());
	const division = rank.division === null ? -1 : DIVISIONS.indexOf(rank.division);
	if (tier === -1 || division === -1) return null;
	const percent = Math.min(100, Math.max(0, rank.leaguePoints));
	const next =
		division < DIVISIONS.length - 1
			? `${titleCase(DIVIDED[tier])} ${DIVISIONS[division + 1]}`
			: tier < DIVIDED.length - 1
				? `${titleCase(DIVIDED[tier + 1])} ${DIVISIONS[0]}`
				: 'Master';
	return { percent, toNext: 100 - percent, next };
}

/** Riot's queue id for Ranked Solo/Duo. */
export const RANKED_SOLO_QUEUE = 420;

/**
 * The results of the newest Ranked Solo/Duo games among `matches` (newest
 * first, as the profile lists them), at most `limit` (UN-05). Only the games
 * already on the page: fewer than ten when the page has fewer.
 */
export function recentSoloResults(
	matches: Pick<MatchRow, 'queueId' | 'result'>[],
	limit = 10
): MatchRow['result'][] {
	return matches
		.filter((m) => m.queueId === RANKED_SOLO_QUEUE)
		.slice(0, limit)
		.map((m) => m.result);
}
