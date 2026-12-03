# Carousel (`@synerise/ds-carousel`)

> DS-native, antd-free carousel primitive. Slides with `scrollx`/`fade` transitions, autoplay,
> built-in dots, and an imperative `goTo/next/prev` ref. Built to replace the antd `Carousel` that
> `@synerise/ds-banner` and `@synerise/ds-popconfirm` depended on.

## Package structure

```
src/
  Carousel.tsx          — the component (forwardRef<CarouselRef>)
  Carousel.types.ts     — CarouselProps, CarouselRef, CarouselEffect
  Carousel.styles.ts    — styled-components (Root, List, Track, Slide, Dots, Dot)
  index.ts              — public exports
  __specs__/Carousel.spec.tsx
```

No LESS, no antd. Pure styled-components + `var(--ds-*)` design tokens.

## Public API

### `Carousel` (default export) — `forwardRef<CarouselRef, CarouselProps>`

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `children` | `ReactNode` | — | One child per slide. |
| `effect` | `'scrollx' \| 'fade'` | `'scrollx'` | Slide transition. |
| `slidesToShow` | `number` | `1` | Slides visible at once (`scrollx` only). |
| `slidesToScroll` | `number` | `1` | Slides advanced per `next()`/`prev()`/dot. |
| `infinite` | `boolean` | `true` | Loop at the ends; `false` clamps to the first/last view. |
| `autoplay` | `boolean` | `false` | Auto-advance slides; paused while hovered or focus is inside. |
| `autoplaySpeed` | `number` | `3000` | Autoplay interval (ms). |
| `dots` | `boolean` | `true` | Render the built-in dot navigation (hidden for a single slide). |
| `beforeChange` | `(from, to) => void` | — | Fired when a transition starts. |
| `afterChange` | `(current) => void` | — | Fired ~500ms later when it completes. |
| `className`, `style` | — | — | Applied to the root. |

### `CarouselRef` (imperative handle)

`{ goTo(index), next(), prev() }` — `goTo` index wraps modulo slide count and jumps straight to it;
`next`/`prev` keep moving the same way past either end (see *Infinite loop*). Mirrors antd's `CarouselRef`.

### DOM / class hooks

`ds-carousel-*` only (no antd/slick classes — this is a new component, nothing legacy depends on them):
- root `ds-carousel`
- `ds-carousel-list` → `ds-carousel-track`
- slides `ds-carousel-slide` (+ `ds-carousel-slide-active` on whatever sits in the visible track slots, real
  slide or clone); every slide outside those slots is `aria-hidden` and carries the `inert` attribute
- loop clones `ds-carousel-slide ds-carousel-slide-clone` (infinite `scrollx` only) — count real slides with
  `.ds-carousel-slide:not(.ds-carousel-slide-clone)`
- dots `ds-carousel-dots` → `ds-carousel-dot` (+ `ds-carousel-dot-active` on the current page)

## Implementation notes

- **scrollx** translates the flex track by `-(position + cloneCount) * (100 / slidesToShow)%`; each slide is
  `100 / slidesToShow %` wide and the `List` clips with `overflow: hidden`. `next()`/`prev()` step by
  `slidesToScroll`. This covers multi-slide product strips (e.g. puib `CardWithSlider`: `slidesToShow`
  1–4, `slidesToScroll={1}`, `infinite={false}`, `dots={false}`, ref `next/prev` + `afterChange`).
- **infinite=false** clamps navigation to `[0, count - slidesToShow]`.
- **Infinite loop** (`infinite` + `scrollx` + `count > slidesToShow`): the track renders
  `slidesToShow + slidesToScroll` clones of the last slides before the real ones and of the first slides
  after them. `next()`/`prev()`/autoplay move an unwrapped `position` onto the clones, so the track keeps
  sliding the same way; when the transition timer fires, the track jumps to the real slide the clone
  duplicates with `transition: none`, a layout effect forces a reflow, and the transition comes back on.
  Navigation is ignored while a wrap is in flight (≤500ms). `fade`, and `infinite` with too few slides to
  scroll, wrap the index modulo without clones. With `slidesToShow > 1` the carousel rests with clones on
  screen (e.g. 5 slides, 3 shown, at slide 4: real 4, real 5, clone of 1), so active / `aria-hidden` /
  `inert` are decided per track slot, never per real index. Each clone re-mounts its slide's content:
  duplicate DOM ids, and mount effects run once per clone.
- **inert** is set with `toggleAttribute` in a layout effect, not as a JSX prop: React 18 has no `inert`
  prop and React 19 reads `inert=""` as false.
- `position` is mirrored in `positionRef`, so two `next()` calls in one tick advance twice.
- **fade** stacks slides absolutely; the active one is `position: relative` (so it drives height) and
  fades via `opacity`.
- **Autoplay pause** (WCAG 2.2.2): the root tracks hover (`onMouseEnter`/`onMouseLeave`) and focus within
  (`onFocus`, and `onBlur` only when `relatedTarget` is outside the root, so moving focus between slides
  stays paused). While either holds, the autoplay effect clears its interval; it restarts a full
  `autoplaySpeed` countdown afterwards. Without it, a focused link in a slide would turn `inert` on the
  next tick and drop focus to `<body>`. Always on — no prop.
- `beforeChange` fires from the navigation call, `afterChange` on a 500ms timer matching the CSS
  transition (cleared on unmount / re-trigger).
- The position is clamped (or wrapped) if the slide count shrinks.

## Key dependencies

- `@synerise/ds-core` (peer) — not imported; its `DSProvider` (`GlobalTokenStyles`) injects the `--ds-*` custom properties the styles read.
- No other `@synerise/ds-*` runtime imports.
