<script lang="ts">
	import { laneIconUrl } from '#lib/assets.ts';

	/**
	 * A segmented control of links (UN-02): the patch or role filters. Links,
	 * so every view has its URL and works without JavaScript. A role's item
	 * shows the client's position icon, kept grey as the profile shows it.
	 */
	let {
		label,
		items,
		version = null,
		keepScroll = false
	}: {
		/** The control's accessible name: `Role`, `Patch`. */
		label: string;
		items: {
			key: string;
			href: string;
			label: string;
			current: boolean;
			/** Riot's position (`TOP`, `UTILITY`), for the icon. */
			position?: string;
		}[];
		/** The Data Dragon version the icons follow; no icons without it. */
		version?: string | null;
		/** Keep the scroll and focus on navigation, as the front page's cards do (ADR-072). */
		keepScroll?: boolean;
	} = $props();
</script>

<nav aria-label={label}>
	<ul
		class="inline-flex flex-wrap gap-0.5 rounded-[10px] bg-surface p-0.5 ring-1 ring-border ring-inset"
	>
		{#each items as item (item.key)}
			{@const icon = version && item.position ? laneIconUrl(version, item.position) : undefined}
			<li>
				<a
					href={item.href}
					aria-current={item.current ? 'page' : undefined}
					data-sveltekit-reset={keepScroll ? 'false' : undefined}
					class="flex h-7 items-center gap-2 rounded-md px-3 {item.current
						? 'raised-ring'
						: 'text-text-2 transition-colors hover:text-text'}"
				>
					{#if icon}
						<img
							src={icon}
							alt=""
							width="14"
							height="14"
							decoding="async"
							class="size-3.5 brightness-110 grayscale {item.current ? '' : 'opacity-70'}"
						/>
					{/if}
					{item.label}
				</a>
			</li>
		{/each}
	</ul>
</nav>
