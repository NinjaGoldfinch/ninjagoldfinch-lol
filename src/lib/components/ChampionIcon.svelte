<script lang="ts">
	import { championIconUrl } from '#lib/assets.ts';

	/**
	 * `priority` for the page's main image: loaded at once and fetched first
	 * (SPD-10). `class` replaces the corner radius, 6px by default.
	 */
	let {
		patch,
		id,
		name,
		size = 32,
		priority = false,
		class: radius = 'rounded-sm'
	}: {
		patch: string;
		id: string;
		name: string;
		size?: number;
		priority?: boolean;
		class?: string;
	} = $props();
</script>

<img
	src={championIconUrl(patch, id)}
	alt={name}
	title={name}
	width={size}
	height={size}
	loading={priority ? 'eager' : 'lazy'}
	fetchpriority={priority ? 'high' : 'auto'}
	decoding="async"
	class="{radius} bg-raised"
/>
