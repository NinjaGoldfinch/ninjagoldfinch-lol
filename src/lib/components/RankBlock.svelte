<script lang="ts">
	import { rankEmblemUrl } from '#lib/assets.ts';
	import type { MatchRow } from '#lib/domain/matches.ts';
	import { lpProgress, type RankView } from '#lib/domain/ranks.ts';

	/**
	 * A ranked queue as the profile shows it (UN-05): the tier's emblem, the
	 * tier and LP, the LP through the division, the record, and for Solo/Duo
	 * the newest games' results. Riot's official rank only: nothing estimated.
	 */
	let {
		rank,
		recent = null
	}: {
		rank: RankView;
		/** The newest Ranked Solo/Duo results on the page, newest first; null to leave the strip out. */
		recent?: MatchRow['result'][] | null;
	} = $props();

	const emblem = $derived(rankEmblemUrl(rank.tierKey));
	const progress = $derived(lpProgress(rank));

	const CELL = {
		win: {
			label: 'Victory',
			class: 'bg-[color-mix(in_oklab,var(--color-win)_70%,var(--color-surface))]'
		},
		loss: {
			label: 'Defeat',
			class: 'bg-[color-mix(in_oklab,var(--color-loss)_65%,var(--color-surface))]'
		},
		remake: { label: 'Remake', class: 'bg-raised ring-1 ring-border-strong ring-inset' }
	} as const;
</script>

<div class="overflow-hidden card p-5">
	<p class="text-13 text-muted">{rank.queue}</p>
	<div class="mt-2 flex items-center gap-3">
		{#if emblem}
			<!-- The emblem overlaps its box a little, as the brief draws it. -->
			<img
				src={emblem}
				alt=""
				width="88"
				height="88"
				decoding="async"
				class="-my-2 -mr-2 -ml-3 size-22 shrink-0"
			/>
		{/if}
		<div>
			<p class="text-2xl font-medium">{rank.tier}</p>
			<p data-lp class="font-mono text-sm font-medium text-accent tabular-nums">
				{rank.leaguePoints} LP
			</p>
		</div>
	</div>

	{#if progress}
		<div class="mt-4">
			<div
				class="h-1 overflow-hidden rounded-[2px] bg-text/8"
				role="meter"
				aria-label="League points in this division"
				aria-valuemin={0}
				aria-valuemax={100}
				aria-valuenow={progress.percent}
			>
				<div data-lp class="h-full rounded-[2px] bg-accent" style:width="{progress.percent}%"></div>
			</div>
			<p class="mt-2 flex justify-between font-mono text-xs text-muted tabular-nums">
				<span>0</span>
				<span>{progress.toNext} LP to {progress.next}</span>
			</p>
		</div>
	{/if}

	<p class="mt-4 flex justify-between border-t border-border pt-4 text-text-2 tabular-nums">
		<span>{rank.wins}W {rank.losses}L</span>
		<span>{rank.winRate}% win rate</span>
	</p>

	{#if recent && recent.length > 0}
		<p class="mt-4 text-xs text-muted">Last {recent.length} games, newest first</p>
		<ol
			class="mt-2 grid grid-cols-10 gap-1"
			aria-label="Last {recent.length} Ranked Solo/Duo games, newest first"
		>
			{#each recent as result, i (i)}
				<li class="h-5 rounded {CELL[result].class}" title={CELL[result].label}>
					<span class="sr-only">{CELL[result].label}</span>
				</li>
			{/each}
		</ol>
	{/if}
</div>
