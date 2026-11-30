# bitwiseandrea.com

Vite + React site. The home page is one scroll through a day: fixed background layers (`src/components/*Layer.jsx`,
`WeatherCanvas`, `RainCursorCanvas`) are driven every scroll tick by the plan in `src/lib/scrollPlan.js`, which
interpolates keyframes anchored to the real sections.

Pushing to `master` publishes the site. Commit locally; push only when Andrea asks.

## Scroll-driven layers: don't repaint every tick

Layers that cover much of the screen update at 60 fps. If an update forces a repaint, Chrome rasterises in tiles and
falls behind, which shows as blocky rectangles mid-scroll. This happened at dawn → About with the sky and the sun.

- **Per tick, change only `transform` and `opacity`** on elements that are their own layer (`will-change`). Changing
  `background`, gradients, `box-shadow`, `filter`, `width`/`height`, or a CSS variable that feeds any of those repaints.
- **Colours or gradients that blend between keyframes:** use `crossfade()` from `src/lib/crossfade.js`. It keeps two
  layers holding the keyframes' own values and fades the top one. Pass `seeThrough: true` for translucent values
  (glows). The plan exposes the pair and the eased `t` (`skyFrom`/`skyTo`/`skyT`, `sunColorFrom`/`sunColorTo`); add
  more the same way.
- **Something that resizes or fades inside a bigger element** gets its own layer, or every change repaints the parent.
  An example is the sun's halo.
- **No `filter: blur()` on big or scaled elements.** A soft radial gradient already looks blurred.
- **Only write a style when its value changes.** Writing the same gradient string again can still repaint.

## Canvas particles (`WeatherCanvas.jsx`)

- **Culling:** a particle is gone only once its whole drawn size is past an edge it is moving away from (`offscreen`).
  Particles that start off-screen and drift in are otherwise removed on their first frame. Each then flashes for one
  frame at that edge.
- **Big soft shapes (fog):** pre-paint them once to an offscreen canvas and `drawImage` them. Cap how many there are,
  and fade them in where they appear rather than spawning them at an edge. Large gradient-filled paths drawn every
  frame look like hard-edged shapes.

## Timing tied to sections

Anything that appears in one scene (flora, weather) takes its window from the measured sections (`getSectionRange`,
`getViewportSpan`), like the keyframes do. Don't use fixed page fractions: they drift as sections grow, which is how
the cacti and garden trees ended up showing together.

## Debugging a visual glitch

Agents can't run a browser here. To find a glitch, temporarily render layers conditionally from a query string, e.g.
`?off=sun,weather`, and have Andrea bisect. List every layer, including the sky and sun, in the "all off" link. Remove
the switch before committing.

## Domains

- **www.bitwiseandrea.com:** GitHub Pages (`CNAME`).
- **maps.bitwiseandrea.com:** serves the Oklahoma Land Maps page through a Cloudflare Worker
  (`cloudflare/maps-worker.js`; deploy with `wrangler deploy` from `cloudflare/`, route in `wrangler.toml`). The page's canonical link points at www. Keep
  that page's files under root paths (`/assets/`, `/projects/oklahoma-land-maps/`) so the Worker can pass them through.
- **shop.bitwiseandrea.com:** the Shopify store (a DNS-only CNAME to `shops.myshopify.com`).
