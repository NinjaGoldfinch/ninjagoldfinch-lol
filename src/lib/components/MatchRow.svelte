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

	const BORDER = { win: 'border-l-win', loss: 'border-l-loss', remake: 'border-l-border' } as const;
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

<article
	class="flex flex-wrap items-center gap-x-4 gap-y-3 card border-l-4 px-4 py-3 {BORDER[
		match.result
	]}"
	aria-label="{result.label} as {match.champion.name}"
>
	<div class="w-28">
		<p class="font-medium {result.text}">{result.label}</p>
		<p class="text-text-2">{match.queue}</p>
		<p class="text-xs whitespace-nowrap text-muted tabular-nums">
			{[match.duration !== null && formatDuration(match.duration), match.playedAgo]
				.filter(Boolean)
				.join(' · ')}
		</p>
	</div>

	<div class="flex items-center gap-2">
		<!-- Champion with the lane on its lower-left corner and the level on its lower-right. -->
		<div class="relative">
			{#if match.champion.key}
				<ChampionIcon
					patch={version}
					id={match.champion.key}
					name={match.champion.name}
					size={56}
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
					class="absolute -bottom-2 -left-2 size-6 rounded-full border border-border-strong bg-bg p-0.5 brightness-110 grayscale"
				/>
			{/if}
			{#if match.champion.level !== null}
				<span
					title="Champion level {match.champion.level}"
					class="absolute -right-2 -bottom-2 flex h-5 min-w-5 items-center justify-center rounded-sm border border-border-strong bg-bg px-1 font-mono text-xs font-medium"
					><span class="sr-only">Level&nbsp;</span>{match.champion.level}</span
				>
			{/if}
		</div>
		<Loadout spells={match.spells} runes={match.runes} {version} />
	</div>

	<div class="w-28">
		<p class="font-medium tabular-nums">
			{match.kills} / <span class="text-loss">{match.deaths}</span> / {match.assists}
		</p>
		<p class="text-text-2">{kdaRatio(match.kills, match.deaths, match.assists)} KDA</p>
		<p class="text-xs text-muted">
			{match.cs} CS{#if match.duration}{` (${csPerMinute(match.cs, match.duration)}/min)`}{/if}
		</p>
	</div>

	<!-- The items and the links wrap as one, so the links never sit alone on a
	     line of their own. A bot laner's eighth slot, the role quest item, is
	     the widest a build gets. -->
	<div class="flex flex-auto items-center gap-x-3">
		<ItemList items={match.items} roleBoundItem={match.roleBoundItem} {version} />

		<!-- Stacked, so the button doesn't push the row onto another line. -->
		<div class="ml-auto flex flex-col items-end gap-1">
			<a {href} class="text-text-2 underline-offset-4 hover:text-text hover:underline"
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
					class="rounded-md p-1 text-text-2 transition-colors hover:bg-raised hover:text-text"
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
