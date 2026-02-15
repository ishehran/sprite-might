# Project Context

## Product Slice

- App type: workflow tool for 2D asset creation
- Current feature slice: desktop UI shell for selecting workflow (`Video to Sprites` or `Image Editor`) and browsing projects

## Runtime Choice (Recorded Rationale)

- Selected runtime: Electron
- Why now:
  - Fastest path to ship a desktop-first UI prototype with rich interface control
  - Direct fit for an Apple-like visual style and rapid renderer iteration
  - Keeps future options open to move to a lighter runtime if constraints tighten
- Re-evaluate when:
  - installer size, memory budget, or startup targets become strict

## Boundaries

- UI layer: renderer files under `src/`
- Platform shell: `main.js` and `preload.js`
- Domain/data layer: not implemented yet (placeholder project seed only)

## Next Build Slice

- Add a real project model (create/open/save)
- Implement media import pipeline for image and video assets
- Add first editor workspace primitives (crop region, frame range, export preset)
