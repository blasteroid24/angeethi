# ANGEETHI Fire Kitchen

> *Everything tastes better with a little fire.*

A cinematic, scroll-driven 3D site for a **fictional** live-fire Indian restaurant. One persistent WebGL scene — lit entirely by fire — with a slow horizontal tracking shot down a long table as eight courses arrive. Everything in 3D is procedural (no model, HDR or image files).

Built as a portfolio piece and a reusable restaurant template: **reskin by editing `src/data/site.ts`.**

## Run it

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm build        # static export → ./out (deploy to any static host)
pnpm lint && pnpm typecheck
pnpm format       # prettier + tailwind class sorting
```

Debug query params:

| Param | Effect |
| --- | --- |
| `?quality=high\|medium\|low` | Force a quality tier |
| `?nowebgl` | Simulate the no-WebGL static fallback |

## Stack

Next.js 16 (App Router, static export) · React 19 · TypeScript strict · Tailwind CSS v4 · three.js + @react-three/fiber + drei + postprocessing · GSAP ScrollTrigger + `@gsap/react` · Lenis · zustand · maath.

Fonts via `next/font/google`: **Bodoni Moda** (display), **Jost** (body), plus a tracked-caps `label-caps` utility.

## Architecture

```
src/
  app/            layout (fonts, Metadata API, viewport) · page (JSON-LD Restaurant from site.ts)
  data/site.ts    ALL content: brand, contact, hours, courses, tasting menu, reviews, tables
  store/
    rig.ts        mutable, non-React object written by scroll, read per-frame by the scene
    useStore.ts   zustand: discrete UI state (tier, section label, selected table, toast…)
  lib/
    shots.ts      camera keyframes + section → keyframe-range map
    layout.ts     world coordinates of the set (brazier, tandoor, table, floor plan)
    textures.ts   procedural canvas textures (wood grain, linen, clay, brick, plaster)
    gsap.ts       plugin registration · scroll.ts Lenis handle + scrollToId
  shaders/        flame, embers, smoke, coals, liquid swirl, glow/shadow GLSL
  components/
    three/        Experience (Canvas) · CameraRig · Effects · Hearth (brazier, tandoor)
                  Fire (flames, embers, smoke) · Dining (table, pendants, room) · Dishes
                  Skewer · Finishing (doneness) · FloorPlan
    ui/           AppShell · Loader · Nav · Cursor · SplitText · MagneticButton · Toast …
  sections/       Hero → Statement → Fire → Table → Doneness → Tasting → Picker → Room → Visit → Finale
  hooks/          useEnvironment (WebGL / reduced-motion / tier probe) · useToday
```

### Data flow: scroll → camera, no re-renders

1. **Lenis** drives smooth scroll; `lenis.on('scroll', ScrollTrigger.update)`, `gsap.ticker.add(lenis.raf)`, `lagSmoothing(0)`.
2. A **director** (`AppShell › useDirector`) creates one ScrollTrigger per section. Each maps its progress onto a range of camera keyframes from `SHOTS` and writes a float into `rig.shotTarget`. Ranges are contiguous, so the camera never jumps.
3. The pinned **table track** writes its own progress (`T0…T7`); **Doneness** writes `rig.doneness`.
4. `CameraRig` (`useFrame`, priority −1) damps the keyframe index, eases between neighbouring shots, applies a horizontal film offset (copy left / subject right on desktop, subject raised on mobile), and derives per-frame levels (`live.fire`, `live.room`, active course, DOF focus) for everything else.

React only re-renders for discrete changes (active course index, section label, tier).

### The scene

- **Fire**: instanced, cylindrically billboarded quads with an upward-scrolling fbm flame shader (additive, no depth write); GPU-only embers (`Points`, life computed in the vertex shader); soft smoke sprites; flickering point lights.
- **Angeethi**: lathe bowl on splayed legs, grate, instanced coals with a pulsing crack-vein shader. **Tandoor**: clay lathe with glowing interior, smoke and seekh skewers.
- **Long table**: plank boxes with procedural grain, linen runner, copper thalis, brass bowls, steel tumblers, candles, a spotlight that follows the active plate.
- **Dishes** (primitives + shaders): swirling cream-marbled curry/dal surface, blistered naan with vertex-colour char, paneer & kebab skewers, glazed raan, jalebi tube spiral on a rabri pool, smoked jaljeera coupe.
- **Room**: swaying pendants with fake light pools, side tables, niches. **Floor plan**: miniature diorama with hover/tap-to-select tables.
- **Post**: custom heat-shimmer UV effect (projected from each fire), SMAA, DepthOfField focused on the active subject, Bloom, AgX tone mapping, Vignette, Noise.

### Performance

- DPR per tier: high `[1,2]`, medium `[1,1.5]`, low `[1,1]`.
- Initial tier guessed from cores / memory / pointer; drei `PerformanceMonitor` steps it down (and once back up) from measured frame rate.
- Tiers scale ember / smoke / coal / flame counts; **low** drops DOF, SMAA and heat shimmer.
- No shadow maps (soft contact-shadow decals instead); shared geometries and materials; one shared time uniform.
- **Deferred, staged scene build**: the canvas mounts on `requestIdleCallback` after hydration; the hero set compiles first via `renderer.compileAsync`, then the table, finishing fire and floor plan are built in `<Deferred>` stages, each compiled while hidden. The loader holds until every stage is ready, so no build work lands after the page becomes interactive.
- **Stable light count**: all lights live outside the deferred stages and nothing that matters is toggled `visible`. In three.js a change in light count recompiles every lit material (this was a 1.5 s stall at ignition).
- **Software WebGL** (SwiftShader / llvmpipe, e.g. GPU-blocklisted machines) is detected and gets the low tier with no post-processing.

Lighthouse (production build, local static server): mobile **87**, desktop **98**; accessibility, best practices and SEO **100**.

### Accessibility & fallbacks

- Canvas is `aria-hidden`; all copy, menu, prices, hours and contact are real, server-rendered HTML.
- `prefers-reduced-motion`: no Lenis, no pinned horizontal track (courses become a vertical list with fades), near-cut camera moves, gentler flicker and sway.
- No WebGL (or a scene crash, caught by an error boundary): a static, warmly lit backdrop with the complete menu, hours and contact.
- Mobile (< 768px): the table becomes a swipeable vertical stack; the plan sits above the form.
- Table picker: the 3D plan mirrors a keyboard-operable radio list (the equivalent fallback). Labelled date/time/guest controls, Monday validation, a live summary card, and a demo-only toast. **Nothing is sent anywhere.**
- Skip link, visible focus rings, ember cursor only on fine pointers.

## Reskinning for a client

1. **Content**: edit `src/data/site.ts`. Name, tagline, address, phone, hours, courses (each picks a procedural `kind` and a two-colour `palette`), tasting menu and pairings, reviews, floor-plan tables and time slots. JSON-LD and metadata update automatically.
2. **Palette & type**: `@theme` tokens in `src/app/globals.css`, fonts in `src/app/layout.tsx`.
3. **Camera**: tweak or add keyframes in `src/lib/shots.ts`; the `SECTION_SHOTS` map assigns them to sections.
4. **Set dressing**: positions in `src/lib/layout.ts`; materials in `components/three/materials.ts`.

All numbers on the site (temperatures, hours of charcoal, reviews) are illustrative placeholders.
