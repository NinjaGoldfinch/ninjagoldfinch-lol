<script lang="ts">
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import { onMount } from 'svelte';
	import { preloadData } from '$app/navigation';
	import { laneIconUrl } from '#lib/assets.ts';
	import { LANES } from '#lib/domain/champion-stats.ts';
	import { RESULTS, asMatchDetail, matchPath, type MatchDetail } from '#lib/domain/match-detail.ts';
	import { csPerMinute, formatDuration, kdaRatio, type MatchRow } from '#lib/domain/matches.ts';
	import ChampionIcon from './ChampionIcon.svelte';
	import ItemList from './ItemList.svelte';
	import Loadout from './Loadout.svelte';
	import MatchTeams from './MatchTeams.svelte';

	import type { RiotId } from '#lib/domain/riot-id.ts';

	/**
	 * `player` is the profile's Riot ID, for the link to the match page, which
	 * highlights that player.
	 */
	let { match, patch, player }: { match: MatchRow; patch: string; player: RiotId } = $props();

	/** The result stripe on the row's left edge (UN-02). */
	const STRIPE = { win: 'bg-win', loss: 'bg-loss', remake: 'bg-muted' } as const;
	const result = $derived(RESULTS[match.result]);
	// Icons as of this game's patch, when riot-proxy knows its Data Dragon version.
	const version = $derived(match.ddragonVersion ?? patch);
	const lane = $derived(match.position ? laneIconUrl(version, match.position) : undefined);
	const href = $derived(matchPath(match.matchId, { player }));

	// With JavaScript, a button shows both teams inside the row (ADR-030). Their
	// data is the match page's own load, run through SvelteKit's preloadData,
	// so the browser asks the site, never riot-proxy, and the answer is cached
	// like the match page. Without JavaScript there is only the Details link.
	let enhanced = $state(false);
	onMount(() => {
		enhanced = true;
	});
	let open = $state(false);
	let detail = $state<MatchDetail>();
	let failed = $state(false);
	const panelId = $derived(`teams-${match.matchId}`);

	async function toggle() {
		open = !open;
		if (!open || detail) return;
		failed = false;
		try {
			const result = await preloadData(href);
			detail =
				result.type === 'loaded' && result.status === 200
					? asMatchDetail(result.data, match.matchId)
					: undefined;
		} catch {
			detail = undefined;
		}
		failed = !detail;
	}
</script>

<!-- The brief's columns as a wrapping row: 112px or more for the result,
     56 the champion, 60 the spells and runes, 112 the score, then the items
     with Details beside them. When they don't fit, as a bot laner's eight
     slots don't at 768px (ADR-081), the items and Details wrap together. -->
<article
	class="relative flex min-h-22 flex-wrap items-center gap-3 card py-3 pr-3 pl-5"
	aria-label="{result.label} as {match.champion.name}"
>
	<span
		class="absolute top-3 bottom-3 left-0 w-[3px] rounded-r-[2px] {STRIPE[match.result]}"
		aria-hidden="true"
	></span>
	<div class="min-w-28 flex-1">
		<p class="font-medium {match.result === 'remake' ? 'text-text-2' : result.text}">
			{result.label}
		</p>
		<p class="text-text-2">{match.queue}</p>
		<p class="text-xs whitespace-nowrap text-muted tabular-nums">
			{[match.duration !== null && formatDuration(match.duration), match.playedAgo]
				.filter(Boolean)
				.join(' · ')}
		</p>
	</div>

	<!-- Champion with the lane on its lower-left corner and the level on its lower-right. -->
	<div class="relative size-14 shrink-0">
		{#if match.champion.key}
			<ChampionIcon
				patch={version}
				id={match.champion.key}
				name={match.champion.name}
				size={56}
				class="rounded-md"
			/>
		{:else}
			<span class="block size-14 rounded-md bg-raised"></span>
		{/if}
		{#if lane && match.position}
			<img
				src={lane}
				alt={LANES[match.position]}
				title={LANES[match.position]}
				width="24"
				height="24"
				decoding="async"
				class="absolute -bottom-2 -left-2 size-6 rounded-full bg-bg p-0.5 ring-1 ring-border-strong brightness-110 grayscale ring-inset"
			/>
		{/if}
		{#if match.champion.level !== null}
			<span
				title="Champion level {match.champion.level}"
				class="absolute -right-2 -bottom-2 flex h-5 min-w-5 items-center justify-center rounded-sm bg-bg px-1 font-mono text-xs font-medium ring-1 ring-border-strong ring-inset"
				><span class="sr-only">Level&nbsp;</span>{match.champion.level}</span
			>
		{/if}
	</div>

	<!-- Spells in the left column; the keystone over the secondary tree in the right. -->
	<div class="grid w-15 shrink-0 grid-cols-2 gap-1">
		<Loadout spells={match.spells} runes={match.runes} {version} />
	</div>

	<div class="w-28 shrink-0">
		<p class="text-15 font-medium tabular-nums">
			{match.kills} / <span class="text-loss">{match.deaths}</span> / {match.assists}
		</p>
		<p class="text-xs text-text-2 tabular-nums">
			{kdaRatio(match.kills, match.deaths, match.assists)} KDA
		</p>
		<p class="text-xs text-muted tabular-nums">
			{match.cs} CS{#if match.duration}{` (${csPerMinute(match.cs, match.duration)}/min)`}{/if}
		</p>
	</div>

	<!-- The items and Details wrap as one, so Details never sits on a line of its own. -->
	<div class="flex items-center gap-3">
		<ItemList items={match.items} roleBoundItem={match.roleBoundItem} {version} />

		<!-- Stacked, label over chevron, as a ghost button. -->
		<div class="flex flex-col items-center">
			<a
				{href}
				class="rounded-md px-2 py-1 text-xs text-text-2 transition-colors hover:bg-raised hover:text-text"
				>Details<span class="sr-only"> of this match</span></a
			>
			{#if enhanced}
				<button
					type="button"
					onclick={toggle}
					aria-expanded={open}
					aria-controls={open ? panelId : undefined}
					aria-label={open ? 'Hide the teams' : 'Show the teams'}
					title={open ? 'Hide the teams' : 'Show the teams'}
					class="rounded-md px-2 py-1 text-text-2 transition-colors hover:bg-raised hover:text-text"
					><ChevronDown class="block {open ? 'rotate-180' : ''}" /></button
				>
			{/if}
		</div>
	</div>

	{#if open}
		<div id={panelId} class="min-w-0 basis-full border-t border-border pt-3">
			{#if detail}
				<MatchTeams teams={detail.teams} version={detail.ddragonVersion} highlight={player} />
			{:else if failed}
				<p class="text-muted">
					The teams couldn't be loaded. <a
						{href}
						class="text-text-2 underline decoration-border-strong underline-offset-3 hover:text-text"
						>Open the match page</a
					>
				</p>
			{:else}
				<p role="status" class="text-muted">Loading the teams…</p>
			{/if}
		</div>
	{/if}
</article>
