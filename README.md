# SpriteMight Desktop 🎨🕹️

```text
+------------------------------------------------------+
| SpriteMight                                          |
| Windows desktop app for image cleanup + sprite prep  |
+------------------------------------------------------+
```

SpriteMight is a Windows desktop application focused on **2D game art workflows**.  
Right now, the project is UI-first and centers on image editing with a dedicated Chroma Key flow, while keeping a project structure that also supports sprite workflows.

## What this project is about 🚀

- Building a clean, desktop-style workspace for creating and managing visual asset projects.
- Supporting two project types:
  - `Image enhancer`
  - `Video to sprites` (project type is available in UI; deeper video tooling is planned)
- Providing practical editing steps for image assets:
  - import one image
  - pick a target color
  - remove it with chroma key + tolerance control
  - save/download output

## Current workflow (ASCII map) 🧭

```text
[Project Hub]
     |
     v
[New Project]
  |        |
  |        +--> [Video to sprites]  (type available)
  |
  +--> [Image enhancer]
            |
            v
        [Import Image]
            |
            v
        [Chroma Key Page]
            |
            +--> Pick color (eyedropper mode)
            +--> Adjust tolerance (0..150)
            +--> Save / Download
```

## Features included now ✅

- Custom desktop frame with title bar controls
- Top navigation with `New Project` and `Settings`
- Project hub list in the center (name, type, last updated)
- Vertical new-project choices
- Editable project title (`Untitled` -> rename by double-click)
- Click `SpriteMight` logo to return to project hub
- Single-image import (file picker + drag-and-drop)
- Dedicated Chroma Key page:
  - left sidebar controls
  - right live preview
  - target color swatch + HEX field
  - pick-color mode and auto chroma apply
  - tolerance slider
  - save and download output actions
- Dark mode in settings

## Getting started 🛠️

```bash
npm install
npm run start
```

## UI screenshot test 📸

```bash
npm run test:ui:screenshots
```

Artifacts are generated under `test-artifacts/ui-screenshots/`.

## Tech stack

- Electron
- HTML, CSS, Vanilla JavaScript

---

Made for fast iteration on desktop 2D asset workflows.  
`<SpriteMight />` = minimal UI + practical editing steps + room to grow.
