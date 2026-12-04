<script lang="ts">
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import type { HTMLSelectAttributes } from 'svelte/elements';

	/**
	 * A native `<select>` with lucide's chevron in place of the browser's arrow
	 * (UN-01). Every attribute and handler passes through; `class` adds to the
	 * select's own.
	 */
	let { class: className = '', children, ...rest }: HTMLSelectAttributes = $props();
</script>

<span class="relative inline-flex max-w-full align-middle">
	<select {...rest} class="h-8 max-w-full appearance-none control pr-8 pl-3 {className}">
		{@render children?.()}
	</select>
	<ChevronDown class="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-muted" />
</span>
