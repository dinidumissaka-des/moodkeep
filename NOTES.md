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
| 1 | `sections/nav.tsx` | Fixed nav. Past 24px of scroll it gets `translate-y-3 scale-[0.98]`, a centred 680px glass "pill" fades in, and the left and right groups slide inward by `(100cqw − pill)/2`. The **Tools** dropdown opens on click and closes on outside click or Esc, with fade, zoom-95 and slide-from-top. |
| 2 | `sections/hero.tsx` | Sticky section at 320vh. The `--hero-clip` and `--demo-clip` insets open with scroll (0.8vh / 0.96vh), and the browser window scales from 0.82 to 1. Phrases cycle inside the window: welcome, brand (letter-spacing collapses), "the platform for", a typewriter "developers_", "designers" on a scrolling SVG wave over a light panel, "all creatives", then the closing problem line. The landscape darkens as the section scrolls out. Intro copy uses `tw-animate-css` enter animations. |
| 3 | `sections/problem.tsx` (+ `benefits.tsx`) | Sticky section at 300vh with `-mt-[100vh]` overlap. Twelve 3D-tilted floating cards (sampled left/top %, rotations and mobile offsets) slide in from the sides. Headline 1 rises, then fades. "Let's fix that." and the workspace folder appear, and the cards fly into the folder while its counter increases. The three-up benefits strip sits underneath. |
| 4 | `sections/feature-row.tsx` ×5 | Alternating 2-column rows. The split is `50vw ± 80rem/6` so it lines up with the benefits grid, with diamond markers on the joins. The media side is a square-dot "app window" frame with mock UI (`ui/demo-screens.tsx`). |
| 5 | `sections/search-story.tsx` | Sticky section at 1300vh with eight phases: folder grid with the question → natural-search typing → result card that zooms (on desktop) and has a tag typed into it → floating custom tags → "breakdown" headline (mobile stickers) → analyze-URL typing → analysis result with detection log → MCP / AI-tools panel. |
| 6 | feature rows ×2 | "Write where…" and "Private, team…". |
| 7 | `sections/testimonials.tsx` | Infinite, draggable carousel with prev/next, clickable progress bars and 6s autoplay. Cards are `42vw` wide on desktop and `85vw` on mobile. The background is an animated ASCII canvas (`ui/ascii-canvas.tsx`). |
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
- **Story section:** the reference's per-element motions (card zoom paths, tag physics, typed tag chips, sticker spins) are simplified to fades and translations.
- **Testimonials background:** the reference shows a photo rendered as ASCII. The clone draws a procedural ASCII colour field.
- **Feature-row media:** the reference plays videos. The clone shows static mock screens.

## Known residual differences

- All imagery differs by design. It is placeholder art, so the colour and texture inside images will not match pixel-for-pixel.
- Copy is reworded. A few lines wrap differently, so section heights differ by up to about 20–45px on mobile (testimonials, pricing feature list, "Private, team…").
- In the story section, the result card's size and position before the zoom is slightly larger than the reference (600px vs about 580px), and the analysis card is simpler.
- The mobile breakdown stickers are grey shapes rather than logos.
- The MCP window has no third-party app icons.
- The nav compacts at a fixed 24px scroll threshold, which may differ slightly from the reference's trigger.
