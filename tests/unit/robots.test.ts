import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(import.meta.dirname, '../..');

interface Group {
	agents: string[];
	rules: { allow: boolean; path: string }[];
}

/** The groups of a robots.txt (RFC 9309): consecutive `User-agent` lines, then their rules. */
function parseRobots(text: string): Group[] {
	const groups: Group[] = [];
	let current: Group | null = null;
	for (const raw of text.split('\n')) {
		const line = raw.replace(/#.*$/, '').trim();
		const colon = line.indexOf(':');
		if (colon === -1) continue;
		const field = line.slice(0, colon).trim().toLowerCase();
		const value = line.slice(colon + 1).trim();
		if (field === 'user-agent') {
			if (!current || current.rules.length > 0) {
				current = { agents: [], rules: [] };
				groups.push(current);
			}
			current.agents.push(value);
		} else if ((field === 'allow' || field === 'disallow') && current && value !== '') {
			current.rules.push({ allow: field === 'allow', path: value });
		}
	}
	return groups;
}

/** Whether a crawler the file names no group for may fetch `path`: the longest matching rule wins. */
function allowed(groups: Group[], path: string): boolean {
	const rules = groups.filter((g) => g.agents.includes('*')).flatMap((g) => g.rules);
	const match = rules
		.filter((r) => path.startsWith(r.path))
		.toSorted((a, b) => b.path.length - a.path.length || Number(b.allow) - Number(a.allow))[0];
	return match?.allow ?? true;
}

const groups = parseRobots(readFileSync(join(root, 'static/robots.txt'), 'utf8'));

describe('static/robots.txt', () => {
	it('keeps crawlers off profile and match pages, under every route they have', () => {
		for (const path of [
			'/summoner/Hide%20on%20bush-KR1',
			'/summoner/kr/Hide%20on%20bush-KR1',
			'/summoner/Hide%20on%20bush-KR1/__data.json',
			'/match/OC1_123456789',
			'/match/oc1/OC1_123456789'
		]) {
			expect(allowed(groups, path), path).toBe(false);
		}
	});

	it('leaves the rest of the site crawlable', () => {
		for (const path of ['/', '/about', '/champions', '/champions/jayce', '/search']) {
			expect(allowed(groups, path), path).toBe(true);
		}
	});

	it('has one group, for every crawler, so a named crawler is not left with rules of its own', () => {
		expect(groups.map((g) => g.agents)).toEqual([['*']]);
	});

	it('disallows the top-level directory of every route that takes a player or a match', () => {
		const routes = join(root, 'src/routes');
		const dynamic = readdirSync(routes, { withFileTypes: true })
			.filter((d) => d.isDirectory())
			.filter((d) =>
				readdirSync(join(routes, d.name), { recursive: true }).some((f) =>
					/\[(riotId|matchId)\]/.test(String(f))
				)
			)
			.map((d) => `/${d.name}/`);

		expect(dynamic.toSorted()).toEqual(['/match/', '/summoner/']);
		for (const path of dynamic) expect(allowed(groups, `${path}x`), path).toBe(false);
	});
});
