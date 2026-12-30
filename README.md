# TapeMark DIY

Visual room, wall, and trim layout blueprint calculators with 1/16" cumulative tape-measure marks, scaled SVG elevations, US Letter / A4 shop plans, and separated lumber shopping lists.

## Live Calculators
1. **Board & Batten Wall Calculator** (`/tools/board-and-batten-calculator/`)
2. **Wood Slat & Acoustic Panel Wall Calculator** (`/tools/wood-slat-wall-calculator/`)
3. **Picture Frame Molding Wall Calculator** (`/tools/picture-frame-molding-calculator/`)

## Tech Stack
- **Framework**: Astro (static output to `dist/`)
- **Testing**: Vitest (`npm test`)
- **Styling**: Vanilla CSS (`src/styles/global.css`) — zero Tailwind dependency in production

## Commands
```bash
npm install
npm test        # Run Vitest unit tests (13/13 passing)
npm run build   # Build static site into dist/
```

## Team Handoff Workflow
- Place new tool specification docs or SEO checklists under `specs/` (e.g. `specs/tool4-spec.md`).
- Math engines live in `src/lib/` with corresponding unit tests in `src/lib/__tests__/`.
