# ninjagoldfinch.lol polish: implementation brief

A design review ("unslop" pass) of ninjagoldfinch.lol found the site clean but generic: 17 small craft issues and no loud AI tells. This brief turns that review into three PRs. The mockups in this folder are the spec. Build the real Svelte components to match them.

**Keep:** the dark theme, the lavender accent, every feature, every piece of data, the order of sections (except the one move in phase 3), and the copy (except the few lines listed below).
**Change:** how much lavender is used, type, spacing, borders, radius, and how win rate is drawn.

---

## 0. Before you start

### Put the reference material in the repo

Copy this whole folder into the repo at `docs/design/unslop/` and commit it with the first PR. SvelteKit only builds `src/` and `static/`, so nothing here ships.

| Path | What it is | How to use it |
| --- | --- | --- |
| `reference/after-home.png` | Full-page target for `/`, 1440px wide at 2× | **The look to match.** Open it next to your own screenshot. |
| `reference/after-champions.png` | Full-page target for `/champions` | Same |
| `reference/after-profile.png` | Full-page target for `/summoner/NinjaGoldfinch-OCENZ` | Same |
| `reference/before-*.png` | The live site on 5 Dec 2026, same size | What it looked like before, so you can see what changed |
| `home.html`, `champions.html`, `profile.html`, `site.css` | The mockups as static HTML | **The exact values.** Open them in a browser and inspect any element for its size, colour, padding or radius. `site.css` holds every token. |
| `index.html` | The review page: findings, direction, before/after viewer | Background on why each change is made |
| `img/` | Champion, item, rune and rank images used by the mockups | Mockup-only. The real site keeps loading these from Data Dragon. |

**What wins when sources disagree:** the reference PNGs decide the look. `site.css` and this brief decide the exact values. The live data decides the numbers. The PNGs were taken with 5 Dec 2026 data, so expect different champions, win rates and matches, and compare structure, not figures.

### How to check your work (every PR)

1. Run the dev server. At a **1440 × 900** viewport, take full-page screenshots of `/`, `/champions` and `/summoner/NinjaGoldfinch-OCENZ`.
2. Put each one next to the matching `reference/after-*.png` and list every visible difference in spacing, size, weight, colour, radius or alignment.
3. Fix them and screenshot again. Stop after three rounds and note anything left in the PR description.
4. Check at **390px** wide. The mockups cover desktop only, so use judgement: nothing may scroll the page sideways, the hero stacks (headline, search, then status), wide tables scroll inside their own wrapper, and a match row may wrap its items onto a second line.
5. Tab through each page. Every input, button, segmented control and select must show the focus ring.
6. Put before and after screenshots of each page in the PR description.

---

## Phase 1: Theme, type and global details

One PR. It's mostly mechanical: tokens in the Tailwind `@theme` block (probably `src/app.css`) plus find-and-replace across components. This is the phase that suits a headless agent, as long as it can still take the screenshots above.

### Tokens

Existing names are the ones the live site uses (`--color-*` in Tailwind v4 `@theme`). Values come from `site.css`.

| Token | Now | Change to |
| --- | --- | --- |
| `--color-bg` | `oklch(17% .01 260)` | unchanged |
| `--color-surface` | `oklch(22% .012 260)` | `oklch(20% .011 260)`, the card background |
| `--color-raised` (new) | none | `oklch(24% .012 260)`, for active segments, inputs and empty item slots |
| `--color-border` | `oklch(32% .012 260)` | `color-mix(in oklab, var(--color-text) 9%, transparent)`, a hairline |
| `--color-border-strong` (new) | none | `color-mix(in oklab, var(--color-text) 14%, transparent)`, for inputs, selects and secondary buttons |
| `--color-text` | `oklch(93% .005 260)` | unchanged |
| `--color-text-2` (new) | none | `oklch(78% .01 260)`, secondary text and table values |
| `--color-muted` | `oklch(70% .01 260)` | `oklch(66% .012 260)`, labels, meta and captions only |
| `--color-accent` | `oklch(79% .12 302)` | **unchanged (lavender stays)** |
| `--color-accent-ink` (new) | none | `oklch(20% .04 302)`, text on lavender |
| `--color-win` | `oklch(72% .13 240)` | `oklch(74% .1 218)`, nudged toward teal so it never blurs into the lavender |
| `--color-loss` | `oklch(66% .17 25)` | `oklch(67% .15 22)` |
| `--color-warn` | `oklch(80% .14 80)` | unchanged (amber) |
| `--font-sans` | system stack | `"IBM Plex Sans", system-ui, sans-serif` |
| `--font-mono` | default | `"IBM Plex Mono", ui-monospace, monospace` |
| `--radius-sm` | `.25rem` | `6px`, for small things like champion icons and tags |
| `--radius-md` | Tailwind default | `8px`, for controls (buttons, inputs, selects, rows) |
| `--radius-lg` | `.5rem` | `12px`, for cards |
| `--ease` (new) | none | `cubic-bezier(.22, 1, .36, 1)` |

Leave `--color-ok`, `--color-team-blue` and `--color-team-red` as they are. Check team blue next to the lavender in the match details and nudge it the same way as win only if they blur together.

Load IBM Plex Sans and IBM Plex Mono at weights **400 and 500 only**, ideally self-hosted (`@fontsource/ibm-plex-sans`, `@fontsource/ibm-plex-mono`).

### Global find-and-fix

- [ ] **Uppercase labels go.** Remove `uppercase` and `tracking-wide` from section labels: "Top win rate · Ranked Solo", "Server status", "Rank", "Ranked Solo/Duo", "Champions", "Recent matches". Section headings become sentence case at 16px / 24px line height, weight 500, primary text. Small labels like "Ranked Solo/Duo" become 13px muted.
- [ ] **No weight above 500.** Replace `font-semibold` (600) everywhere with `font-medium` (500). That covers the H1, the profile name, the KDA lines and the level badges. Hierarchy comes from size and colour.
- [ ] **12px minimum.** Remove `text-[10px]`, `text-[11px]`, `leading-[14px]` and `leading-[18px]`. Use 12/16 for meta and badges.
- [ ] **Type scale.** Only these sizes: 12/16, 13/20, 14/20 (body), 15/20, 16/24, 20/28 (mono figures), 24/32, 32/40 (page titles), 44/48 (Home H1 only, letter-spacing -0.02em).
- [ ] **Numbers.** Keep `tabular-nums` on every figure. Durations and other meta are Plex Mono 12px muted. The exception is the match-row timestamp ("38:43 · 1 day ago"), which uses the regular font so it fits its column.
- [ ] **Radius.** Plain `rounded` (4px) on controls becomes 8px, cards become 12px, champion icons in rows 6px. Keep `rounded-full` only for status dots and the round trinket and secondary-rune icons. The patch and games pills go away in phase 2.
- [ ] **Borders.** Every card, row divider and table line uses the hairline `--color-border`. Inputs, selects and secondary buttons use `--color-border-strong`.
- [ ] **Lavender only where it means something.** After phase 2 it appears only on the primary action (Search), the 50% line on win-rate bars, the LP bar, LP text, the logo mark and the focus ring. In this phase, take it off filter chips, the wordmark text and the patch pill.
- [ ] **Active filter state.** A raised surface (`--color-raised`) with a `--color-border-strong` inset ring and `inset 0 1px 0 rgba(255,255,255,.06)`, primary text. No lavender fill.
- [ ] **Buttons.**
  - Primary: lavender background, `--color-accent-ink` text, `inset 0 1px 0 rgba(255,255,255,.25)`. On hover the background becomes `oklch(83% .11 302)`.
  - Secondary: raised background, strong-border ring, primary text.
  - Ghost: transparent with text-2 text, raised on hover.
  - Height 36px (48px in the Home hero), radius 8px, weight 500, and `scale(.98)` when pressed.
- [ ] **Focus.** Replace `focus:outline-none` + border-colour change with a `:focus-visible` outline: 2px solid `--color-accent`, 2px offset (Tailwind v4: `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)`). Apply it to inputs, buttons, segmented items and selects.
- [ ] **Transitions.** Hovers change only colour and background: `transition-colors`, 150ms, `--ease`. No `transition-all`, no hover scaling.
- [ ] **Icons.** Replace the text arrows ("↓" on sorted columns, "→" on links) and native select arrows with lucide (`@lucide/svelte`) at 16px, stroke 1.5, in the text colour around them. Sort arrow 12px. Use `search`, `arrow-down`, `arrow-right`, `arrow-up-right`, `chevron-down` and `refresh-cw`.
- [ ] **Header.** 56px tall with a hairline bottom border. The wordmark is "ninjagoldfinch" (16px, 500) plus ".lol" in muted 400, after an 8px lavender square rotated 45° with 2px corners. Nav links are 32px tall with 12px side padding and 8px radius, text-2, raised on hover, and the current page gets the active-filter treatment. The header search is 360px wide and 36px tall with a search icon inside.
- [ ] **Spacing on the 4px grid.** Replace the 6px and 10px steps (`py-1.5`, `gap-1.5`, `mt-1.5`, `px-2.5`) with 4 or 8 and 8 or 12. Card padding is 20 (16 for compact lists), page side padding 32, the gap between cards 16, the gap between sections 48.

**Done when:** a search of `src/` finds no `font-semibold`, `text-[10px]`, `text-[11px]`, `leading-[`, `tracking-wide` or `focus:outline-none`; every page renders in Plex; and the only lavender left is on Search, the logo mark and focus rings.

---

## Phase 2: Pages and the win-rate bar

One PR. Compare against `reference/after-*.png` throughout.

### New component: `WinRateBar`

This is the site's signature detail. Use it everywhere a champion win rate is shown (the Home board and the Champions table).

- Props: `value` (a win rate in %) and `spread = 4` (percentage points shown either side of 50).
- Track: 160 × 6px, radius 3, background text at 6%.
- The bar grows from the centre. Above 50 it fills to the right in `--color-text-2`; below 50 it fills to the left in text at 30%. Its width is `min(|value − 50| / spread, 1) × 50%` of the track, so values clamp at 46% and 54%.
- The 50% mark is a 2px lavender line in the middle of the track, reaching 4px above and below it. It's always there, even when the bar has no width.
- The value sits to the right of the bar in a 48px column, weight 500, primary text, one decimal ("52.6%").
- The column header reads "Win rate vs 50%". Under each table, a muted caption reads "Bars run from 46% to 54% win rate, the lavender line marks 50%".
- Why: the current bars run from 0 to 100%, so 52.6% and 52.1% look identical.

### Tables (Home board and Champions)

- Header row: 36px tall, 12px muted, sentence case, numbers right-aligned. The sorted column's header is primary text with a 12px `arrow-down`.
- Cells: 16px side padding, `tabular-nums`, text-2. The sorted column is primary text. The rank (#) column is Plex Mono 12px muted.
- Champion cell: a 28px icon with 6px radius, a 12px gap, then the name at weight 500 in primary text.
- Row hover: text at 3% as the background, `transition-colors`.
- Row height: **44px** on the Home board and **40px** on Champions. Today they render about 40.5 to 41px.

### Segmented control (role and patch filters)

- Container: card background, a hairline ring, radius 10, padding 2, 2px between items.
- Items: 28px tall, 12px side padding, radius 8, text-2. The active item uses the active-filter treatment from phase 1.
- Role items show League's position icons at 14px before the label (the same CommunityDragon icons the profile already uses). **Keep them grey, as the live site does:** `grayscale` plus `brightness-110`, never League's raw gold. 70% opacity when inactive, 100% when active.
- Selects (patch, tier, region, queue, champion): 32px tall, radius 8, strong-border, card background, and a lucide `chevron-down` in place of the native arrow.

### Home `/`

Match `reference/after-home.png`.

- **Hero:** left-aligned, not centred, 72px of space above and 48px below.
  - H1 "Look up any League player" at 44/48, weight 500, -0.02em.
  - Subhead at 18/28 in text-2, max 36rem wide.
  - The search row is 32px below the subhead and up to 560px wide: a 48px input (16px text, icon inside) plus the 48px primary Search button.
  - The "Try …" line stays as it is: 14px muted, links in text-2 with a hairline underline.
- **Hide the header search on `/`.** Today the page shows two search boxes at once.
- **Pills become figures.** Remove the "Patch 16.23" and "3,264,777 ranked games analysed" pills above the H1. Show them 32px under the "Try" line as two figures 24px apart: a 12px muted label ("Current patch", "Ranked games analysed") above a 20/28 Plex Mono 500 figure.
- **Server status:** in this phase it stays where it is, but the card ends at its own content (`self-start`), so the ~180px empty band goes. Inside, with 20px padding:
  - A header row with the "Server status" heading and the region select.
  - A summary line: an 8px amber dot, then "1 maintenance in progress" (was "1 maintenance") in text-2.
  - The incident in a raised block with 8px radius and 16px padding: the title at 15px/500, the meta line in 12px muted, the description in text-2.
  - A footer with "Riot status feed for Oceania, checked 3 minutes ago" in muted and a "Status page" link with `arrow-up-right`.
- **Board:**
  - Header: the heading "Highest win rate in Ranked Solo" (was "Top win rate · Ranked Solo") with "All patches · min. 800 games" in mono muted on the right.
  - The filters row is 16px below: the patch control, then the role control, with the tier select pushed right.
  - Then the table with `WinRateBar`.
  - Footer row: a hairline above, the bar caption on the left, the "All champions" link with `arrow-right` on the right.

### Champions `/champions`

Match `reference/after-champions.png`.

- **Header:** 40px above and 24px below.
  - H1 "Champions" at 32/40, weight 500.
  - Subtitle "Ranked Solo/Duo across every region and tier, all patches" in text-2. The patch part follows the selected patch filter.
  - On the right, a mono muted line: "{count} champions · sorted by {column}".
- **Filters:** the role segmented control on the left; the patch and tier selects on the right, 8px apart.
- **Table:** in a card with 12px radius. The header row sticks inside the card (one sticky row, not per cell). 40px rows, `WinRateBar` in the win-rate column, the sort indicator on whichever column is sorted.
- Under the card, the bar caption on the left and "Showing {n} of {total}" on the right if the list is paginated or truncated.

### Profile `/summoner/[riotId]`

Match `reference/after-profile.png`. The rank block is phase 3. In this phase, restyle the existing rank card with the new type only.

- **Identity row:** 40px above and 32px below.
  - Profile icon 72px with 12px radius and a strong-border ring.
  - Name at 32/40, weight 500, with the tag ("#OCENZ") in muted at weight 400.
  - "Oceania · Level 483" in text-2.
  - On the right: "Updated 7 minutes ago" in 12px muted, 16px gap, then a secondary Refresh button with `refresh-cw`.
- **Grid:** a 288px left column, a fluid right column, 32px gap.
- **Champions card** (left):
  - Heading "Champions" at 16/500, then the caption "9 matches (1 remake excluded)" in 12px muted.
  - Rows 52px tall: a 32px icon with 6px radius, the name at 500, "3.87 KDA · 7.6 CS/min" in 12px muted.
  - On the right, the record ("2W 2L") in text-2 with the percentage below it in 12px muted.
  - **Drop the red and blue on 0% and 100%.** Those come from one or two games.
- **Recent matches header:** the heading on the left; the queue and champion selects on the right.
- **Match rows:** one card per match, 8px apart, 12px radius, **88px tall**. **Icon sizes match the live site's match cards**: do not shrink them.
  - Grid columns `minmax(112px,1fr) 56px 60px 112px auto auto`, 12px gap, padding `0 12px 0 20px`. These widths fit the ~768px right column at 1440 wide.
  - The result stripe is a 3px bar on the left edge, inset 12px from the top and bottom, with rounded right corners: win, loss, or muted for a remake. It replaces `border-l-4`.
  - Column 1: the result ("Victory", "Defeat", "Remake") at 500 in win, loss or text-2; "Ranked Solo" in text-2; "38:43 · 1 day ago" in 12px muted with tabular numbers (not mono, which is too wide for the column), never wrapping.
  - Column 2: the champion at 56px with 8px radius.
    - Level badge bottom-right, offset -8px: 20px tall, minimum 20px wide, 6px radius, page background, strong-border ring, mono 12/500.
    - Role badge bottom-left: a round 24px badge, offset -8px (page background, strong-border ring) with a 20px position icon, **grey as on the live site** (`grayscale` plus `brightness-110`).
  - Column 3: a 2 × 2 grid of 28px icons with 4px radius and a 4px gap. Spells in the left column; the keystone (round) top right and the secondary rune tree (20px, centred in its cell) below it.
  - Column 4: K / D / A at 15/500 tabular with deaths in the loss colour; the KDA ratio in 12px text-2; the CS line in 12px muted.
  - Column 5: six item slots at 34px with 4px radius and 4px gaps. Empty slots are raised with a hairline ring. Then the trinket, also square, 4px further away.
  - Column 6: a ghost "Details" button with the label stacked above a `chevron-down`, as on the live site. Keep the screen-reader label "Details of this match".
- **Pager:** "Page 1" in 12px muted on the left, a secondary "Older" button on the right.

**Done when:** each page sits next to its `reference/after-*.png` with no differences in structure, spacing, type or colour (data aside), the 390px check passes, and focus is visible everywhere.

---

## Phase 3: The three decisions (agreed)

These are the items the review marked as calls for the owner. Each can be its own small PR.

### 3a. Ship first: blank icons on Champions (bug)

All 173 champion icons on `/champions` use `loading="lazy"`, including the first screen. On first paint, Jhin, Yone and Yunara showed as blank tiles. Give the first 15 rows `loading="eager"` and `fetchpriority="high"`, keep `lazy` for the rest, and give every icon `width` and `height` attributes. This is a one-line change and doesn't depend on the other phases.

### 3b. Server status beside the hero (Home)

The hero becomes a two-column grid, `minmax(0,7fr) minmax(0,5fr)` with a 48px gap and items vertically centred. The headline, search, "Try" line and figures go on the left, the status card on the right. The board moves below the hero at full width. See `reference/after-home.png`. Below about 1024px wide, stack them: hero text, then status, then the board.

### 3c. Rank block (Profile)

Replace the rank card with the block shown in `reference/after-profile.png`. Every value in it is already on the page.

- Card with 20px padding. "Ranked Solo/Duo" in 13px muted.
- Tier row, 8px below: the tier emblem at 88px (negative margins let it overlap its box a little), then "Emerald IV" at 24/32 weight 500 with "63 LP" below it in mono 14/500 lavender.
  - Emblems: CommunityDragon `…/rcp-fe-lol-static-assets/global/default/images/ranked-emblem/emblem-{tier}.png`. The raw files are 2560 × 1440 with the emblem in the middle, so crop the centre square and put one per tier in `static/`. Don't hotlink.
- LP bar, 16px below: a 4px track in text at 8%, filled with lavender to `LP%`. Under it, in mono 12px muted: "0" on the left and "{100 − LP} LP to {next division}" on the right.
  - For Master and above there are no divisions: hide the bar and show the LP only.
- A hairline divider with 16px above and below, then "568W 564L" on the left and "50% win rate" on the right, both in text-2.
- "Last 10 games, newest first" in 12px muted, then a 10-column strip of 20px cells with 4px radius and a 4px gap.
  - A win is `color-mix(in oklab, var(--color-win) 70%, var(--color-surface))`.
  - A loss is `color-mix(in oklab, var(--color-loss) 65%, var(--color-surface))`.
  - A remake is raised with a strong-border ring.
  - Build it from the Ranked Solo/Duo matches already loaded on the page. If there are fewer than 10, show fewer cells. Give each cell a `title` ("Victory", "Defeat", "Remake").
- Unranked players keep today's unranked state, restyled.

---

## Don't

- Don't add features, data, claims or sections that aren't listed here.
- Don't change copy beyond the lines listed: "Highest win rate in Ranked Solo", "1 maintenance in progress", the status footer, "Status page", "Win rate vs 50%", and the Champions subtitle and meta line.
- Don't swap the removed decoration for new decoration: no gradients, glows, glass, grain or coloured shadows.
- Don't add more lavender than the places listed in phase 1.
- Don't use weights above 500, uppercase tracked labels, text below 12px, `transition-all` or hover scaling.
- Don't rename the product or change the logo beyond the wordmark treatment above.

---

Method: unslop by Damir Sokolovsky (@heydamir), CC BY 4.0. Champion, item and rank art © Riot Games, used under Riot's Legal Jibber Jabber policy.
