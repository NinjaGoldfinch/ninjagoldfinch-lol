<script lang="ts">
	import ArrowUpRight from '@lucide/svelte/icons/arrow-up-right';
	import RegionPicker from '#lib/components/RegionPicker.svelte';
	import { formatAge } from '#lib/domain/age.ts';
	import {
		allRunning,
		statusHeadline,
		type StatusEntry,
		type StatusTone,
		type StatusView
	} from '#lib/domain/front-page.ts';

	/**
	 * Riot's status feed for a region: what is open, worst first, each with its
	 * newest update, and a link to Riot's own status page (ADR-071, ADR-075).
	 */
	let {
		status,
		statusPage,
		checkedSeconds,
		region,
		keep = []
	}: {
		/** null when riot-proxy's status was unavailable or unreadable. */
		status: StatusView | null;
		/** Riot's own status page for the region. */
		statusPage: string;
		/** Seconds since riot-proxy read the feed from Riot, when it said. */
		checkedSeconds: number | null;
		region: { slug: string; label: string };
		/** The page's other controls' fields, kept by the region picker. */
		keep?: [string, string][];
	} = $props();

	const id = $props.id();

	const DOT: Record<StatusTone, string> = {
		critical: 'bg-loss',
		warning: 'bg-warn',
		info: 'bg-muted',
		// Scheduled: a hollow dot, the least of the four. Lavender is kept for
		// the primary action, the logo mark and the focus ring (ADR-081).
		maintenance: 'ring-1 ring-muted ring-inset'
	};

	/** `Incident · warning · updated 3 hours ago`, with the parts the entry has. */
	function detail(entry: StatusEntry): string {
		return [
			entry.kind,
			...(entry.state ? [entry.state] : []),
			...(entry.age ? [`${entry.age.event} ${formatAge(entry.age.seconds)}`] : [])
		].join(' · ');
	}
</script>

<section aria-labelledby={id} class="flex flex-col card p-5">
	<div class="flex items-center justify-between gap-3">
		<h2 {id} class="text-base font-medium">Server status</h2>
		<RegionPicker {region} {keep} />
	</div>
	{#if status === null}
		<p class="mt-4 text-muted">Server status is unavailable right now.</p>
	{:else if allRunning(status)}
		<div class="flex flex-col items-center py-6 text-center">
			<span
				class="flex size-10 items-center justify-center rounded-full bg-ok/15"
				aria-hidden="true"
			>
				<span class="size-3 rounded-full bg-ok"></span>
			</span>
			<p class="mt-3 font-medium">{statusHeadline(status)}</p>
			<p class="mt-1 text-xs text-muted">No open incidents or maintenance on {region.label}.</p>
		</div>
	{:else}
		{@const worst = status.entries[0]}
		<p class="mt-4 flex items-center gap-2">
			{#if worst}
				<span class="size-2 shrink-0 rounded-full {DOT[worst.tone]}" aria-hidden="true"></span>
			{/if}
			<span class="text-text-2">{statusHeadline(status)}</span>
		</p>
		<ul class="mt-3 space-y-2" aria-label="Open incidents and maintenances">
			{#each status.entries as entry (entry.key)}
				<li class="rounded-md bg-raised p-4 ring-1 ring-border ring-inset">
					<span class="flex items-center gap-2">
						{#if status.entries.length > 1}
							<span class="size-2 shrink-0 rounded-full {DOT[entry.tone]}" aria-hidden="true"
							></span>
						{/if}
						<span class="text-15 font-medium">{entry.title}</span>
					</span>
					<span class="mt-1 block text-xs text-muted">{detail(entry)}</span>
					{#if entry.update !== null}
						<span class="mt-2 line-clamp-3 text-text-2">{entry.update}</span>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
	<!-- The caption wraps in its own column, so a long region name never pushes
	     the link onto a line of its own; the link sits level with its last line (FIX-26). -->
	<div class="mt-4 flex items-end justify-between gap-3">
		{#if status !== null}
			<span class="min-w-0 text-xs text-muted">
				Riot status feed for {region.label}{checkedSeconds !== null
					? `, checked ${formatAge(checkedSeconds)}`
					: ''}
			</span>
		{/if}
		<a
			href={statusPage}
			rel="external noreferrer"
			class="ml-auto inline-flex shrink-0 items-center gap-1 text-text-2 transition-colors hover:text-text"
			>Status page<ArrowUpRight /></a
		>
	</div>
</section>
