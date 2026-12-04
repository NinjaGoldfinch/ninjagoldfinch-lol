import { describe, expect, it } from 'vitest';
import { isCurrentSection, wordmark } from '#lib/domain/site.ts';

describe('wordmark', () => {
	it('mutes the part from the last dot', () => {
		expect(wordmark('ninjagoldfinch.lol')).toEqual({ name: 'ninjagoldfinch', tld: '.lol' });
		expect(wordmark('staging.ninjagoldfinch.lol')).toEqual({
			name: 'staging.ninjagoldfinch',
			tld: '.lol'
		});
	});

	it('keeps a name with no dot, or a dot at either end, whole', () => {
		expect(wordmark('ninjagoldfinch')).toEqual({ name: 'ninjagoldfinch', tld: '' });
		expect(wordmark('.lol')).toEqual({ name: '.lol', tld: '' });
		expect(wordmark('ninjagoldfinch.')).toEqual({ name: 'ninjagoldfinch.', tld: '' });
	});
});

describe('isCurrentSection', () => {
	it('matches the page and the pages under it', () => {
		expect(isCurrentSection('/champions', '/champions')).toBe(true);
		expect(isCurrentSection('/champions/ahri', '/champions')).toBe(true);
	});

	it('does not match another page that shares the prefix', () => {
		expect(isCurrentSection('/', '/champions')).toBe(false);
		expect(isCurrentSection('/championship', '/champions')).toBe(false);
	});
});
