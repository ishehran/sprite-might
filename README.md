# SpriteMight Desktop

Windows desktop scaffold for a 2D sprite and image editing workflow.

## Run

```bash
npm install
npm run start
```

## UI Screenshot Test

```bash
npm run test:ui:screenshots
```

Outputs:
- screenshots and trace under `test-artifacts/ui-screenshots/`

## Included UI Slice

- desktop app frame with custom title bar controls
- top-bar `New Project` action
- centered project list with details (name, type, last updated)
- `New Project` modal with vertical options: `Video to sprites` and `Image enhancer`
- project workspace view that replaces hub after choosing a project type
- clicking top-left logo (`SpriteMight`) returns to Project Hub
- editable project title (`Untitled`) via double-click rename
- project header context with type badge and update status
- dedicated Chroma Key page with left control sidebar and right preview
- droplet picker mode: choose any preview color, auto-fill hex field, and auto-apply chroma
- chroma tolerance slider (`0-150`) for removal intensity
- import controls are removed after image load and replaced by preview
- save and download actions appear at the bottom-right after chroma key output
- single-image import via Windows file picker or drag-and-drop with preview
- `Settings` modal with `Dark mode` toggle

## Tech

- Electron
- HTML/CSS/Vanilla JS renderer
