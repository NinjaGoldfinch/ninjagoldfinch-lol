<script lang="ts">
	import { summaryCaption, type ChampionSummary } from '#lib/domain/champion-summary.ts';
	import ChampionIcon from './ChampionIcon.svelte';

	let {
		champions,
		patch,
		matchCount
	}: { champions: ChampionSummary[]; patch: string; matchCount: number } = $props();
</script>

<section aria-labelledby="champions" class="card pt-4 pb-2">
	<div class="px-4 pb-2">
		<h2 id="champions" class="text-base font-medium">Champions</h2>
		<!-- Says what it covers: only the page of matches shown, not all-time stats. -->
		<p class="text-xs text-muted">{summaryCaption(champions, matchCount)}</p>
	</div>
	{#if champions.length === 0}
		<p class="px-4 pb-2 text-muted">No games to summarise.</p>
	{:else}
		<ul>
			{#each champions as c (c.id)}
				<li
					class="grid h-13 grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 px-4"
					aria-label={c.name}
				>
					{#if c.key}
						<ChampionIcon {patch} id={c.key} name={c.name} size={32} />
					{:else}
						<span class="block size-8 rounded-sm bg-raised"></span>
					{/if}
					<div class="min-w-0">
						<p class="truncate font-medium">{c.name}</p>
						<p class="truncate text-xs text-muted">{c.kda} KDA · {c.csPerMinute} CS/min</p>
					</div>
					<!-- No win or loss colour: one or two games make a 0 % or a 100 % (UN-02). -->
					<div class="text-right tabular-nums">
						<p class="text-text-2">{c.wins}W {c.losses}L</p>
						<p class="text-xs text-muted">{c.winRate}%</p>
					</div>
				</li>
			{/each}
		</ul>
	{/if}
</section>
