# personal-website

Barton Lu's personal site. Currently an animated "under construction" page
while the full site is being rebuilt.

Built with [Vite](https://vite.dev), React, TypeScript, Tailwind CSS, and
[React Three Fiber](https://r3f.docs.pmnd.rs) (three.js).

## Running it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build locally
```

## Layout

```
src/
  main.tsx, App.tsx, index.css     app entry, global styles (incl. grid paper)
  pages/UnderConstruction.tsx      the page: heading + the 3D scene
  scenes/construction/
    ConstructionScene.tsx          canvas, camera, lights, and what's in the scene
    animation/                     pure functions: no React, no rendering
      timeline.ts                  when each phase of the 12s loop happens
      layout.ts                    where the blocks, pile and tower are
      characterPose.ts             the character's pose at time t
      blockPose.ts                 each block's position at time t
      easing.ts                    easing helpers
    character/                     the little builder (body, head, hat, arm, "!"/"?")
    props/                         blocks, barricade, sign, cones
```

Every animated piece reads the loop time from the R3F clock and asks
`characterPose(t)` or `blockPose(k, t)` where it should be, so timing changes
only happen in `animation/`.

## Deploying

Vercel detects Vite automatically (build `npm run build`, output `dist`).
