<script lang="ts">
	import '@fontsource/ibm-plex-sans/400.css';
	import '@fontsource/ibm-plex-sans/500.css';
	import '@fontsource/ibm-plex-mono/400.css';
	import '@fontsource/ibm-plex-mono/500.css';
	import { setLucideProps } from '@lucide/svelte/context';
	import { DDRAGON_ORIGIN } from '#lib/assets.ts';
	import '../app.css';
	import { page } from '$app/state';
	import { PUBLIC_SITE_NAME } from '$app/env/public';
	import favicon from '#lib/assets/favicon.svg';
	import SearchForm from '#lib/components/SearchForm.svelte';
	import { isCurrentSection, KAGE_URL, wordmark } from '#lib/domain/site.ts';
	import { LEGAL_NOTICE } from '#lib/legal.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// Every icon is lucide's at 16px with a 1.5 stroke, in the colour of the
	// text around it, unless it says otherwise (UN-01).
	setLucideProps({ size: 16, strokeWidth: 1.5 });

	const mark = wordmark(PUBLIC_SITE_NAME);
	const nav = [{ href: '/champions', label: 'Champions' }];

	// Pages that have Data Dragon's names pass them on, so the search suggests champions.
	const champions = $derived(
		Array.isArray(page.data.championNames)
			? page.data.championNames.filter((n: unknown): n is string => typeof n === 'string')
			: []
	);

	// Marks the document once hydrated, when the enhancements (filters that apply
	// on change, popups) are wired up. The browser tests wait for it before using them.
	$effect(() => {
		document.documentElement.dataset.hydrated = '';
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<link rel="preconnect" href={DDRAGON_ORIGIN} />
</svelte:head>

<div class="flex min-h-screen flex-col">
	<header class="border-b border-border bg-bg">
		<div
			class="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 sm:h-14 sm:flex-nowrap sm:px-8 sm:py-0"
		>
			<a href="/" class="flex items-center gap-2 text-base font-medium">
				<span class="size-2 shrink-0 rotate-45 rounded-[2px] bg-accent" aria-hidden="true"></span>
				<span>{mark.name}<span class="font-normal text-muted">{mark.tld}</span></span>
			</a>
			<nav aria-label="Site" class="flex gap-1">
				{#each nav as link (link.href)}
					{@const current = isCurrentSection(page.url.pathname, link.href)}
					<a
						href={link.href}
						aria-current={current ? 'page' : undefined}
						class="flex h-8 items-center px-3 {current ? 'rounded-md raised-ring' : 'chip'}"
						>{link.label}</a
					>
				{/each}
			</nav>
			<!-- The front page's hero has the search; one box at a time (UN-02). -->
			{#if page.url.pathname !== '/'}
				<div class="w-full sm:ml-auto sm:w-90">
					<SearchForm size="compact" {champions} />
				</div>
			{/if}
		</div>
	</header>

	<main class="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8">
		{@render children()}
	</main>

	<footer class="mt-16 border-t border-border pt-8 pb-12 text-13 text-muted">
		<div class="mx-auto flex max-w-6xl flex-col gap-2 px-4 sm:px-8">
			<nav class="flex gap-4">
				<a href="/about" class="font-medium text-text-2 hover:text-text">About</a>
				<a href={KAGE_URL} class="font-medium text-text-2 hover:text-text">Kage</a>
			</nav>
			<p class="max-w-[72ch]">{LEGAL_NOTICE}</p>
		</div>
	</footer>
</div>
