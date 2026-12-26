# Moodkeep: homepage UI clone notes

A UI-only clone of a design-library homepage, built with Next.js 16 (App Router, Turbopack), React 19 and Tailwind CSS v4. It has no backend. Every link points to `#`.

The layout, spacing, type scale, colours, radii and scroll choreography follow the reference closely. The brand, copy and assets are original placeholders. To rebrand, edit **`src/config/site.ts`**. It holds the name, tagline, nav labels, all copy and every image path.

## Commands

```bash
npm run dev      # local dev
npm run build    # production build
npm start        # serve the build
npm run lint
```

## Sections (in page order)

| # | Component | Notes |
|---|-----------|-------|
| 1 | `sections/nav.tsx` | Fixed nav. Past 64px of scroll it gets `translate-y-3 scale-[0.98]`, a centred 680px glass "pill" fades in, and the left and right groups slide inward by `(100cqw − pill)/2`. The **Tools** dropdown opens on click and closes on outside click or Esc, with fade, zoom-95 and slide-from-top. Like the reference, it is shifted left as needed to stay 16px inside the viewport (x 54–374 at 390). The trigger has a visible focus ring. |
| 2 | `sections/hero.tsx` | Sticky section at 320vh. A full-stage black fade (over landscape, frame and text) takes the hero out between 2.2vh and 2.72vh. The `--hero-clip` and `--demo-clip` insets open with scroll (0.8vh / 0.96vh), and the browser window scales from 0.82 to 1. Phrases cycle inside the window: welcome, brand (letter-spacing collapses), "the platform for", a typewriter "developers_", "designers ::: designers ::: designers" (96px in a 1000×500 viewBox) swooping along the reference's measured path with `startOffset` 100% → 5%, "all creatives", then the closing problem line. The landscape darkens as the section scrolls out. Intro copy uses `tw-animate-css` enter animations. |
| 3 | `sections/problem.tsx` (+ `benefits.tsx`) | Sticky section at 300vh with `-mt-[100vh]` overlap. Twelve 3D-tilted floating cards (sampled left/top %, rotations and mobile offsets) slide in from the sides. Headline 1 rises, then fades. "Let's fix that." and the workspace folder appear, and the cards fly into the folder while its counter increases. The three-up benefits strip sits underneath. |
| 4 | `sections/feature-row.tsx` ×5 | Alternating 2-column rows. The split is `50vw ± 80rem/6` so it lines up with the benefits grid, with diamond markers on the joins. The media side is a square-dot "app window" frame with mock UI (`ui/demo-screens.tsx`). |
| 5 | `sections/search-story.tsx` | Sticky section at 1300vh with eight phases: folder grid (5 columns, per-column parallax of 40/−50/30/−55/35px) with the question → natural-search typing (62px input, violet focus border) → result that grows from a 264px thumbnail into a 987×538 detail modal (36px breadcrumb bar, footer bar) and then zooms toward its info column, using keyframes sampled from the live site; below lg the modal stacks vertically → the tag is typed and committed as a solid violet chip that carries into → floating custom tags → "breakdown" headline (mobile stickers) → analyze-URL typing → analysis result whose rows and log fill in progressively → MCP / AI-tools panel (centred 1152px container, translucent window with drop shadow and a full scripted transcript). |
| 6 | feature rows ×2 | "Write where…" and "Private, team…". |
| 7 | `sections/testimonials.tsx` | Infinite, draggable carousel with prev/next, clickable progress bars and 6s autoplay. Off-screen and cloned cards are `inert`, so they are not in the tab order. Drag capture is skipped when a press starts on a link or button, so card links stay clickable. Cards are `42vw` wide on desktop and `85vw` on mobile. The background is an animated ASCII canvas (`ui/ascii-canvas.tsx`). |
| 8 | `sections/pricing.tsx` | Monthly/yearly toggle (yearly by default), a 3-column grid with diamond corners and a pink highlighted plan. On mobile it stacks header, features, header, features via `order-*`. |
| 9 | `sections/videos.tsx` | Long-form video cards (thumbnail zoom on hover) and a Shorts strip. The strip is a JS marquee that pauses on hover and can be dragged. |
| 10 | `sections/faq.tsx` | Native `<details>` accordion. The `+` rotates to `×`, the question underlines on hover, and the left title is sticky. |
| 11 | `sections/cta.tsx` | ASCII field with colour "twinkle" characters (deterministic PRNG, so SSR and the client match). The content fades in when it enters view. |
| 12 | `sections/footer.tsx` | Link columns, a wave-on-hover badge text and placeholder award circles. |

Shared UI lives in `src/components/ui/*`:

- `button` (variants: primary, outline, outlineZinc, pink)
- `logo`
- `browser-frame`
- `ascii-field`
- `ascii-canvas`
- `demo-screens`
- `icons`
- `diamond`

The scroll helpers are in `src/lib/use-scroll.ts` (a rAF-throttled scroll frame hook, a media-query hook and an in-view hook). The easing and ramp helpers are in `src/lib/motion.ts`.

## Design tokens

Tokens are CSS variables in `src/app/globals.css`, mapped into Tailwind with `@theme inline`:

- `--background` #09090b
- `--foreground` #fafafa
- `--muted-foreground` #a1a1aa
- `--border` #3f3f4686
- `--accent-pink` #f845fa
- `--accent-cyan` #57f0e2
- `--accent-violet` #ad46fb
- `--accent-yellow` #eaf454
- radii: `rounded-xs` = 4px

As in the reference, `font-mono` maps to the **sans** family. Real monospace text uses `font-code`, and the pixel display face uses `font-pixel`.

## Fonts

All fonts are open-licensed (OFL) and come from the `geist` npm package. The reference uses the same faces, so no substitutions were needed.

- **Geist Sans** for body and UI text.
- **Geist Mono** for code snippets (`font-code`).
- **Geist Pixel Square** for display and pixel accents (`font-pixel`).

## Placeholder assets (no third-party assets used)

- `public/placeholders/hero-landscape.jpg` is a generated layered-mountain gradient in the reference's lavender, pink and green mood.
- `art-1…12.jpg` (16:10) and `short-1…8.jpg` (9:16) are generated blurred gradient blobs.
- These images are produced by `scripts/generate-placeholders.js`, which needs `sharp`: run `npm i --no-save sharp` first.
- Product videos are replaced by mock UI compositions with caption overlays.
- YouTube embeds are replaced by gradient thumbnails with a generic red play badge.
- Third-party logos (AI tools, tech-stack stickers, award badges, the channel avatar) are replaced by neutral grey shapes or the placeholder mark.
- The logo is an original 3-bar SVG mark.
- Testimonial names and quotes are fictional. Competitor names in the footer "Compare" column are now generic.

## Approximated animations

- **Hero background:** the reference renders the landscape through a WebGL canvas. The clone uses a static image.
- **Problem cards:** the reference has mouse parallax and drag on the cards. The clone uses fixed tilts with `cursor-grab` only.
- **Phase timings:** the hero, problem and story timings were sampled at 1440/768/390 and rebuilt as piecewise ramps of viewport-height progress. They are close but not frame-exact, especially inside the 1300vh story section.
- **Story section:** the modal grow/zoom, column parallax and phase windows follow keyframes sampled from the live site at 1440×900, scaled by viewport. The tag scatter fades in place at the measured positions. Sticker spins and the MCP icon float are simplified.
- **Time-based vs scroll-based:** some reference transitions (problem-card entry, a few hero phrases) seem to be triggered by scroll thresholds and then run on a timer. The clone drives them directly from scroll position, so captures that jump straight to a scroll offset can disagree by a few hundred pixels.
- **Testimonials background:** the reference shows a photo rendered as ASCII. The clone draws a procedural ASCII colour field.
- **Feature-row media:** the reference plays videos. The clone shows static mock screens.

## Known residual differences

- All imagery differs by design. It is placeholder art, so the colour and texture inside images will not match pixel-for-pixel.
- Copy is reworded but tuned so section heights match the reference within 1px at 1440 and 768, and within 8px at 390 (the pricing list). The FAQ answers have the same heights at all three widths.
- The footer link columns get a 206px minimum height at md only, which reproduces the reference's wrapped "Affiliate program" link at 768.
- The story modal's inner content (image collage, info rows) is a placeholder composition, so details inside it differ.
- The mobile breakdown stickers are grey shapes rather than logos.
- The MCP window has no third-party app icons.
- The nav compacts once scrollY is past 64px (the reference switches somewhere between 40 and 70px).

## Dependencies / audit

- Only the Geist Pixel **Square** face is imported (`geist/font/pixel/square`), so 3 font files load: Sans, Mono and Pixel Square.
- `npm audit` reports 8 moderate advisories. They all come from one source, `minimatch` (GHSA-g3hv-75wg-m249), reached through `@typescript-eslint/*`, which `eslint-config-next` pulls in. These are dev/lint-time packages only and are not shipped to the browser.
- The only fix npm offers is `npm audit fix --force`, which downgrades `eslint-config-next` to 15.x, a breaking major change. The non-breaking `npm audit fix` changes nothing, so the advisories are left as they are.

## Athdakeema picture story (`public/athdakeema/`)

A standalone page with no build step, served at `/athdakeema/index.html`. Three narrated, touchable illustrations to choose from on the cover (string hoppers, toddy tapping at `#toddy`, and a pot of rice at `#rice`), plus a studio where people make their own.

| File | What it holds |
|------|---------------|
| `story.js` | The seven layers, and the illustrated stories (`SAMPLE`, `TODDY`, listed in `STORIES`): scene times, camera positions, hotspots, copy and word timings |
| `story-rice.js` | The third story, `RICE`: Leelawathi's text in full, in twelve scenes |
| `world.js` | Poster building and the camera, which follows the scroll position (mouse drag, pinch and ctrl + wheel take hold of it). `buildIllustrated` uses a story's own illustration, with its moving parts in `EXTRAS`; `buildOwn` lays out a contributed memory |
| `deep.js` | Looking around: the camera pans towards the pointer (`pan` and `roomy` in `world.js`), and leaf cut-outs (`leaf-*.webp`) in the corners a scene names in `hang` go faster than the drawing. The drawing itself is one solid picture and is never bent. Off with reduced motion. |
| `sound.js` | Background layers that loop without a gap (`air`, `music`, and a `bed` for scenes with a fire), quieter under the voice, and the short sounds of things you touch |
| `note.js` | The words, one short sentence at a time on a torn paper note. `perch` finds it a free place on the screen. Also the round pointer for a mouse |
| `rice.js` | The hands-on activities of the rice story, added to `ACTS` |
| `acts.js` | The hands-on activities shared by all three stories: carry, pull along a road, hold, knead, sharpen |
| `fx.js` | `EFFECT`: grains, drops, chips, sparks and flour that jump out of a place |
| `grain.webp` | The paper texture |
| `cover.js` | The landing page: three round windows of the same size, one per story (`win-*.webp`, a story's `cut`, `tint` and `pick`). Touching a window goes straight into its story; `go(p)` opens the scene inside that window. A memory somebody made has the page to itself (`alone`), with its title and a button. The carved border of the cards is `vine.webp`, cut from `frame.webp`; `--k` in `style.css` is its size. The short opening is `#intro` |
| `player.js` | Audio clock, scene flow and the touch activities (`ACTS`). There is no control panel: people touch things in the drawing |
| `studio.js` | Capture, consolidate, communicate. Memories are saved in the visitor's own browser (IndexedDB) |
| `share.js` | Sharing a memory with everyone who can open the page, watching shared ones, and taking them back |

- To use a real recording, replace `narration.mp3`, `toddy-voice.mp3` or `rice-voice.mp3`, then update that story's `words` and each scene's `from` / `to`.
- Positions in `story.js` are in artwork units (960 x 1920), whatever the pixel size of the picture file.
- The narration, music, ambience and artwork are AI-generated placeholders. The string hoppers memory is fictional.
- The toddy story is a real visit, taken from the researcher's own notes, which say the tapper agreed to be named. No field photos, clips or recordings are included. The Changes layer is empty in the notes on purpose, so the story has no scene for it and says so at the end.
- The rice story is a real person's account, in their own words. They agreed to be named. The voice, the drawing and the vessels in it are AI-made, not a recording or a likeness.
- When someone works on a thing in the drawing, only that thing moves. The dough is its own cut-out (`dough.webp`) seen through the gap between the still hands (`dough-gap.webp`).
- `hang: { br: 'banana' }` hangs a plant (`banana`, `palm` or `paddy`) in a corner (`t`/`b`, `l`/`r`). Only outdoors, and only a plant that grows in that place: never over a kitchen, a pot or a shelf. It is left out when it would cover something to touch.
- A note must not hide faces or anything people touch. Pins are avoided by themselves; list anything else in a scene's `keep`, as `[x, y, w, h]`.
- Looped sounds (`music-*.mp3`, `*ambience.mp3`, `sound-fire.mp3`) repeat .2 s of themselves past both ends. A new one needs the same, and its length in `LONG` in `sound.js`.
- A pin's `sound` names a `sound-*.mp3` file, or one of the synthesised `NOISES` in `player.js`.
- Scrolling is the journey: stop 0 is the cover, then one stop per scene, then the whole picture. `arrive` in `player.js` starts each stop; `seg` in `world.js` sets how far apart they are.
- One scroll, swipe or key press moves exactly one stop (`hop` and `roll` in `player.js`): momentum and extra wheel ticks are swallowed, a finger can drag at most to the next stop, and Home and End go to the ends.
- `grain.webp` is the paper: one seamless sheet with its light and dark kept as transparency, laid over everything but the notes and buttons. `paper()` in `world.js` moves it with the picture without changing its size.
- A scene's `to` lies in the silence after its last word, and the next scene's `from` just before its first word. Measure the silence in the recording: the times in `words` are up to .1 s off, and a cut on them lets the next word slip through.
- A touch never repeats the voice, and every touch is a step of the story: something a person really does at that point (knead, pour, sharpen, carry, serve). A scene that has no such step is only told (`act: 'look'`) and lets you go on. For the two real stories, use only steps that were told.
- `carry`, `road`, `hold`, `knead`, `sharpen` and `mend` are in `acts.js`. `carry`, `road` and `hold` read what to move, where and how long from the scene itself; `handsOn()` in `note.js` keeps notes and leaves off those places.
- A scene lets go only when its activity is done: `ready` adds it to `did`, `locked` checks it, `hold` says what is missing. Going back is always free. Zoom out is offered only once the whole picture has been seen, or in your own memory.
- The frame shows only in the whole picture. In a scene, `limits` in `world.js` keeps the camera inside the art and `sight` fills the screen; what does not fit is reached by moving the pointer to the top or bottom edge (`tilt`), or by keyboard focus. `top` in a story keeps the camera below art that should not be seen.
- Browsers block sound until a click or tap, so someone who only scrolls gets captions and a "Turn sound on" button.
- To make something in the drawing touchable, add it to a scene's `pins` with its middle (`x`, `y`), size (`w`, `h`) and `text`. `lead` moves the "next" marker when it would cover something.
- Sharing only works when the page runs as a claude.ai artifact. It needs the `db`, `assets` and `user` capabilities; people can change only their own entries, and the page's owner and editors can remove any. Elsewhere, memories stay in the visitor's browser.
- "Suggest layers with Claude" only appears when the page runs as a claude.ai artifact.
