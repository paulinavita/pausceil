# Paulina's 🛖 Layout

Quick start

1. Install dependencies

```bash
pnpm install
```

2. Start dev server

```bash
pnpm dev
```

3. Open in http://localhost:5173/login
4. Deployed at https://pausceillab.vercel.app/

About

- Canvas-ceiling grid editor with Vue 3
- Uses a sparse Map to store only occupied cells for low memory usage.
- Supports pan, zoom, click-to-place, and drag-to-fill interactions.

Key files

- `src/composables/useGridRenderer.ts` — core grid state, transforms, and placement API
- `src/components/GridCanvas.vue` — canvas rendering and interaction handlers
- `src/components/Toolbar.vue` — tool selection and controls
- `src/constants/common.ts` — component types, colors and shared constants

Common workflows

- Change grid size: toolbar → Set Grid
- Select a tool: toolbar button (Select, Light, Air Supply, Air Return, Smoke, Invalid)
- Place components: click a cell (or click-and-drag to fill multiple cells)
- Remove: select "Select" tool and click a cell
- Reset to select: press `Esc`
