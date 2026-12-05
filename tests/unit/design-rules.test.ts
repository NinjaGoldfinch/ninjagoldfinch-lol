import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

// UN-01: the unslop brief's phase 1 "done when" (docs/design/unslop/BRIEF.md,
// ADR-081), as a search of src/. The browser tests check the rendered pages;
// this keeps the classes from coming back.

const root = join(import.meta.dirname, '../..');
const src = join(root, 'src');

function files(dir: string): string[] {
	return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) return files(path);
		return /\.(svelte|ts|css)$/.test(entry.name) && !entry.name.endsWith('.d.ts') ? [path] : [];
	});
}

const sources = files(src).map((path) => ({
	path: relative(root, path),
	text: readFileSync(path, 'utf8')
}));

/** `file:line: text` for every line of src/ that matches. */
function hits(pattern: RegExp, only?: (path: string) => boolean): string[] {
	return sources
		.filter(({ path }) => !only || only(path))
		.flatMap(({ path, text }) =>
			text
				.split('\n')
				.flatMap((line, i) => (pattern.test(line) ? [`${path}:${i + 1}: ${line.trim()}`] : []))
		);
}

describe('src/ keeps to the brief', () => {
	it('reads every source file', () => {
		expect(sources.length).toBeGreaterThan(50);
	});

	it.each([
		['no weight above 500', /\bfont-(semibold|bold|extrabold|black)\b/],
		['no text below 12px', /\btext-\[(\d|1[01])px\]/],
		['no fixed line heights', /\bleading-\[/],
		['no tracked labels', /\btracking-wide\b/],
		['no uppercase labels', /\buppercase\b/],
		['no focus that hides the ring', /\bfocus:outline-none\b/],
		['no transition-all', /\btransition-all\b/],
		['no hover scaling', /\bhover:scale/]
	])('%s', (_rule, pattern) => {
		expect(hits(pattern)).toEqual([]);
	});

	it('uses the lavender utilities only for the logo mark, the win-rate bars and the shared styles', () => {
		// The layout's logo mark, the bars' line at 50 % and its key in their
		// caption (UN-02), the LP and its bar (UN-05), and the primary button and focus ring in src/app.css.
		const allowed = new Set([
			'src/routes/+layout.svelte',
			'src/lib/components/WinRateBar.svelte',
			'src/lib/components/WinRateCaption.svelte',
			'src/lib/components/RankBlock.svelte',
			'src/app.css'
		]);
		expect(
			hits(
				/\b(text|bg|border|ring|outline|fill|stroke|decoration)-accent\b|--color-accent\)/,
				(p) => !allowed.has(p)
			)
		).toEqual([]);
	});
});
