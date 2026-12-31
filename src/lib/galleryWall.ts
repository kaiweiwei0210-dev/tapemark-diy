import { IN_TO_MM, formatSixteenth, type UnitSystem } from './imperial';

/**
 * Tool #5 — Gallery Wall Layout & Nail-Mark Blueprint (spec §B).
 *
 * Pure geometry engine: given a set of frames, a layout mode, the hanging hardware, and
 * the target center height of the whole arrangement, it returns the exact outer bounding
 * box of every frame and the exact nail/hook coordinates (with the hardware `drop`
 * subtracted) so the homeowner can mark the whole wall from the floor and one vertical
 * reference line — no trial-and-error holes.
 *
 * COORDINATE SYSTEM (what the table/print shows the user):
 *   X = horizontal distance from a single vertical reference line (a wall corner or a
 *       laser line), measured to the RIGHT.
 *   Y = vertical distance UP from the floor.
 * Internally the arrangement is first laid out in local "block" coordinates (origin =
 * top-left of the arrangement bounding box, +y DOWN) and then centered on the wall.
 *
 * NAIL MATH (spec §B.2b): the nail is NOT at the top of the frame. The hook load point
 * sits `drop` below the frame top, so Y_nail = Y_frameTop − drop. Two D-rings place two
 * nails at center ± ringSpacing/2. This is the #1 field error (everything hung too high).
 */

export type GalleryLayout = 'grid' | 'linear' | 'cluster';
export type HangHardware = 'sawtooth' | 'single-dring' | 'two-drings' | 'wire';

export interface GalleryFrameInput {
  label?: string;
  widthIn: number;
  heightIn: number;
}

export interface GalleryWallInput {
  unit: UnitSystem;
  layout: GalleryLayout;
  /** The frames to hang, filled row-major for grid/cluster. */
  frames: GalleryFrameInput[];
  /** Items per row for grid/cluster (ignored for linear, which is always one row). */
  columns: number;
  /** Uniform gap between frames (in). Standard 2"–3". */
  gapIn: number;
  /** Target height of the WHOLE arrangement's center, measured up from the floor (in). */
  centerHeightIn: number;
  hardware: HangHardware;
  /** Vertical drop from the frame top to the hardware's load point (in). */
  dropIn: number;
  /** Horizontal spacing between the two D-rings (two-drings only, in). */
  ringSpacingIn: number;
  /** Optional finished wall width for centering + boundary warnings (in); 0 = unknown. */
  wallWidthIn: number;
  /** X of the arrangement center from the left reference line (in); omitted = wall center (or self-centered). */
  centerXIn?: number;
}

export interface GalleryNail {
  /** "1", or "1L" / "1R" for the two rings of frame 1. */
  id: string;
  /** Horizontal distance from the vertical reference line (in). */
  xIn: number;
  /** Height up from the floor (in). */
  yIn: number;
}

export interface PlacedGalleryFrame {
  index: number;
  label: string;
  widthIn: number;
  heightIn: number;
  row: number;
  col: number;
  /** Frame center, X from reference line / Y up from floor (in). */
  centerXIn: number;
  centerYIn: number;
  /** Outer bounding box edges: X from reference line, Y up from floor (topIn > bottomIn). */
  leftIn: number;
  rightIn: number;
  topIn: number;
  bottomIn: number;
  nails: GalleryNail[];
}

export interface GalleryWallResult {
  unit: UnitSystem;
  layout: GalleryLayout;
  hardware: HangHardware;
  columns: number;
  gapIn: number;
  dropIn: number;
  ringSpacingIn: number;
  centerHeightIn: number;
  frames: PlacedGalleryFrame[];
  frameCount: number;
  nailCount: number;
  /** Arrangement bounding box: X from reference line, Y up from floor. */
  arrangementWidthIn: number;
  arrangementHeightIn: number;
  arrangementLeftIn: number;
  arrangementRightIn: number;
  arrangementTopIn: number;
  arrangementBottomIn: number;
  centerXIn: number;
  wallWidthIn: number;
  warnings: string[];
  /** Severe errors that would ruin the hang (nail off the frame, below the floor, rings wider than the frame). */
  criticalWarnings: string[];
  notes: string[];
}

/** US standard frame outer sizes (inches). */
export const FRAME_PRESETS_IMPERIAL: Array<{ label: string; widthIn: number; heightIn: number }> = [
  { label: '4×6', widthIn: 4, heightIn: 6 },
  { label: '5×7', widthIn: 5, heightIn: 7 },
  { label: '8×10', widthIn: 8, heightIn: 10 },
  { label: '11×14', widthIn: 11, heightIn: 14 },
  { label: '16×20', widthIn: 16, heightIn: 20 },
  { label: '18×24', widthIn: 18, heightIn: 24 },
  { label: '20×30', widthIn: 20, heightIn: 30 },
  { label: '24×36', widthIn: 24, heightIn: 36 },
];

/** International / metric frame outer sizes (converted to inches internally). */
export const FRAME_PRESETS_METRIC: Array<{ label: string; widthIn: number; heightIn: number }> = [
  { label: 'A4 (21×29.7 cm)', widthIn: 210 / IN_TO_MM, heightIn: 297 / IN_TO_MM },
  { label: 'A3 (29.7×42 cm)', widthIn: 297 / IN_TO_MM, heightIn: 420 / IN_TO_MM },
  { label: '30×40 cm', widthIn: 300 / IN_TO_MM, heightIn: 400 / IN_TO_MM },
  { label: '40×50 cm', widthIn: 400 / IN_TO_MM, heightIn: 500 / IN_TO_MM },
  { label: '50×70 cm', widthIn: 500 / IN_TO_MM, heightIn: 700 / IN_TO_MM },
];

/** Gallery/museum standard center-of-arrangement height (in). */
export const CENTER_HEIGHT_STANDARD_IN = 57;
/** Typical drop presets per hardware type (in) — the UI seeds these, user can override. */
export const DROP_PRESETS_IN: Record<HangHardware, number> = {
  sawtooth: 0.5,
  'single-dring': 1.5,
  'two-drings': 2,
  wire: 3,
};

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.min(max, Math.max(min, v));
}

/**
 * Derive the arrangement center height from a piece of furniture: the gallery standard is
 * to float the grouping 6"–10" above a sofa/console. Returns the center height (in) so the
 * UI can feed it to `centerHeightIn`. arrangementHeightIn centers the block above the gap.
 */
export function galleryCenterFromFurniture(
  furnitureTopIn: number,
  aboveIn: number,
  arrangementHeightIn: number,
): number {
  // Bottom of the arrangement sits `aboveIn` above the furniture top; center is half the
  // block height higher.
  return furnitureTopIn + aboveIn + arrangementHeightIn / 2;
}

interface LocalPlacement {
  index: number;
  row: number;
  col: number;
  widthIn: number;
  heightIn: number;
  localLeftIn: number; // from arrangement left edge
  localTopIn: number; // from arrangement top edge, +down
}

function layoutLinear(frames: GalleryFrameInput[], gapIn: number) {
  const n = frames.length;
  const rowHeight = Math.max(...frames.map((f) => f.heightIn));
  const totalW = frames.reduce((s, f) => s + f.widthIn, 0) + gapIn * (n - 1);
  const placements: LocalPlacement[] = [];
  let runX = 0;
  frames.forEach((f, i) => {
    placements.push({
      index: i,
      row: 0,
      col: i,
      widthIn: f.widthIn,
      heightIn: f.heightIn,
      localLeftIn: runX,
      localTopIn: (rowHeight - f.heightIn) / 2,
    });
    runX += f.widthIn + gapIn;
  });
  return { placements, widthIn: totalW, heightIn: rowHeight };
}

function layoutGrid(frames: GalleryFrameInput[], gapIn: number, cols: number) {
  const n = frames.length;
  const rows = Math.ceil(n / cols);
  const cellW = Math.max(...frames.map((f) => f.widthIn));
  const cellH = Math.max(...frames.map((f) => f.heightIn));
  const gridW = cols * cellW + (cols - 1) * gapIn;
  const gridH = rows * cellH + (rows - 1) * gapIn;
  const placements: LocalPlacement[] = [];
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    const itemsInRow = Math.min(cols, n - r * cols);
    const rowUsedW = itemsInRow * cellW + (itemsInRow - 1) * gapIn;
    const rowStartX = (gridW - rowUsedW) / 2; // center partial rows (symmetric grid)
    const cellLeft = rowStartX + c * (cellW + gapIn);
    const f = frames[i];
    placements.push({
      index: i,
      row: r,
      col: c,
      widthIn: f.widthIn,
      heightIn: f.heightIn,
      localLeftIn: cellLeft + (cellW - f.widthIn) / 2,
      localTopIn: r * (cellH + gapIn) + (cellH - f.heightIn) / 2,
    });
  }
  return { placements, widthIn: gridW, heightIn: gridH };
}

function layoutCluster(frames: GalleryFrameInput[], gapIn: number, cols: number) {
  const n = frames.length;
  const rows = Math.ceil(n / cols);
  // Group indices by row (row-major), using each frame's ACTUAL size (ragged salon look).
  const rowGroups: number[][] = [];
  for (let r = 0; r < rows; r++) {
    rowGroups.push(
      Array.from({ length: Math.min(cols, n - r * cols) }, (_, k) => r * cols + k),
    );
  }
  const rowUsedW = rowGroups.map(
    (g) => g.reduce((s, i) => s + frames[i].widthIn, 0) + gapIn * (g.length - 1),
  );
  const rowHeight = rowGroups.map((g) => Math.max(...g.map((i) => frames[i].heightIn)));
  const clusterW = Math.max(...rowUsedW);
  const clusterH = rowHeight.reduce((s, h) => s + h, 0) + gapIn * (rows - 1);
  const placements: LocalPlacement[] = [];
  let rowTopY = 0;
  rowGroups.forEach((g, r) => {
    let runX = (clusterW - rowUsedW[r]) / 2; // center each row within the cluster
    g.forEach((i, cIdx) => {
      const f = frames[i];
      placements.push({
        index: i,
        row: r,
        col: cIdx,
        widthIn: f.widthIn,
        heightIn: f.heightIn,
        localLeftIn: runX,
        localTopIn: rowTopY + (rowHeight[r] - f.heightIn) / 2,
      });
      runX += f.widthIn + gapIn;
    });
    rowTopY += rowHeight[r] + gapIn;
  });
  return { placements, widthIn: clusterW, heightIn: clusterH };
}

export function calculateGalleryWall(input: GalleryWallInput): GalleryWallResult {
  const warnings: string[] = [];
  const criticalWarnings: string[] = [];
  const notes: string[] = [];
  const unit = input.unit;

  const pushCritical = (msg: string) => {
    warnings.push(msg);
    criticalWarnings.push(msg);
  };

  // ---- Sanitize frames ----
  const rawFrames = Array.isArray(input.frames) ? input.frames : [];
  const frames: GalleryFrameInput[] = rawFrames
    .filter((f) => Number.isFinite(f?.widthIn) && Number.isFinite(f?.heightIn))
    .map((f, i) => ({
      label: f.label || `Frame ${i + 1}`,
      widthIn: clamp(f.widthIn, 1, 120),
      heightIn: clamp(f.heightIn, 1, 120),
    }));

  const layout = input.layout;
  const gapIn = clamp(input.gapIn, 0, 24);
  const centerHeightIn = clamp(input.centerHeightIn, 12, 120);
  const hardware = input.hardware;
  const dropIn = clamp(input.dropIn, 0, 24);
  const ringSpacingIn = clamp(input.ringSpacingIn, 0, 120);

  if (Number.isFinite(input.gapIn) && Math.abs(input.gapIn - gapIn) > 1e-6) {
    warnings.push(`Gap adjusted to the allowed range (now ${formatDual(gapIn, unit)}).`);
  }
  if (Number.isFinite(input.centerHeightIn) && Math.abs(input.centerHeightIn - centerHeightIn) > 1e-6) {
    warnings.push(`Center height adjusted to the allowed range (now ${formatDual(centerHeightIn, unit)}).`);
  }

  // Empty / degenerate: return a well-formed empty result.
  if (frames.length === 0) {
    warnings.push('Add at least one frame to generate a layout.');
    return {
      unit, layout, hardware,
      columns: Math.max(1, Math.floor(input.columns) || 1),
      gapIn, dropIn, ringSpacingIn, centerHeightIn,
      frames: [], frameCount: 0, nailCount: 0,
      arrangementWidthIn: 0, arrangementHeightIn: 0,
      arrangementLeftIn: 0, arrangementRightIn: 0,
      arrangementTopIn: centerHeightIn, arrangementBottomIn: centerHeightIn,
      centerXIn: input.centerXIn ?? (input.wallWidthIn > 0 ? input.wallWidthIn / 2 : 0),
      wallWidthIn: Math.max(0, input.wallWidthIn || 0),
      warnings, criticalWarnings, notes,
    };
  }

  const n = frames.length;
  const columns =
    layout === 'linear' ? n : clamp(Math.round(input.columns) || Math.ceil(Math.sqrt(n)), 1, n);

  // ---- Local block layout ----
  const block =
    layout === 'linear'
      ? layoutLinear(frames, gapIn)
      : layout === 'grid'
        ? layoutGrid(frames, gapIn, columns)
        : layoutCluster(frames, gapIn, columns);

  // ---- Center the block on the wall ----
  const wallWidthIn = Math.max(0, input.wallWidthIn || 0);
  const centerXIn =
    input.centerXIn ?? (wallWidthIn > 0 ? wallWidthIn / 2 : block.widthIn / 2);
  const arrangementLeftIn = centerXIn - block.widthIn / 2;
  const arrangementRightIn = centerXIn + block.widthIn / 2;
  const arrangementTopIn = centerHeightIn + block.heightIn / 2; // top edge, up from floor
  const arrangementBottomIn = centerHeightIn - block.heightIn / 2;

  const isTwo = hardware === 'two-drings';

  const placed: PlacedGalleryFrame[] = block.placements.map((p) => {
    const leftIn = arrangementLeftIn + p.localLeftIn;
    const rightIn = leftIn + p.widthIn;
    const centerX = leftIn + p.widthIn / 2;
    const topIn = arrangementTopIn - p.localTopIn; // local +y is DOWN → subtract from top
    const bottomIn = topIn - p.heightIn;
    const centerY = topIn - p.heightIn / 2;
    const yNail = topIn - dropIn;

    const nails: GalleryNail[] = isTwo
      ? [
          { id: `${p.index + 1}L`, xIn: centerX - ringSpacingIn / 2, yIn: yNail },
          { id: `${p.index + 1}R`, xIn: centerX + ringSpacingIn / 2, yIn: yNail },
        ]
      : [{ id: `${p.index + 1}`, xIn: centerX, yIn: yNail }];

    // ---- Per-frame severe checks ----
    if (dropIn > p.heightIn + 1e-6) {
      pushCritical(
        `${frames[p.index].label}: the ${formatDual(dropIn, unit)} drop is taller than the ${formatDual(
          p.heightIn,
          unit,
        )} frame — the nail would fall below the frame. Re-measure the taut-wire drop.`,
      );
    }
    if (isTwo && ringSpacingIn > p.widthIn + 1e-6) {
      pushCritical(
        `${frames[p.index].label}: the ${formatDual(ringSpacingIn, unit)} D-ring spacing is wider than the ${formatDual(
          p.widthIn,
          unit,
        )} frame — move the rings inward.`,
      );
    }
    if (yNail <= 0) {
      pushCritical(`${frames[p.index].label}: the nail height lands on or below the floor — raise the center height.`);
    }

    return {
      index: p.index + 1,
      label: frames[p.index].label!,
      widthIn: p.widthIn,
      heightIn: p.heightIn,
      row: p.row,
      col: p.col,
      centerXIn: centerX,
      centerYIn: centerY,
      leftIn,
      rightIn,
      topIn,
      bottomIn,
      nails,
    };
  });

  const nailCount = placed.reduce((s, f) => s + f.nails.length, 0);

  // ---- Arrangement-level checks ----
  if (isTwo && ringSpacingIn <= 0) {
    warnings.push('Enter the horizontal spacing between the two D-rings.');
  }
  if (arrangementBottomIn < 0) {
    pushCritical(
      'The bottom row drops below the floor — lower the number of rows or raise the center height.',
    );
  }
  if (wallWidthIn > 0) {
    if (arrangementLeftIn < -1e-6 || arrangementRightIn > wallWidthIn + 1e-6) {
      warnings.push(
        `The arrangement (${formatDual(block.widthIn, unit)} wide) runs past the ${formatDual(
          wallWidthIn,
          unit,
        )} wall — reduce frames per row, shrink the gap, or recenter.`,
      );
    }
  }
  if (centerHeightIn < 48 || centerHeightIn > 66) {
    warnings.push(
      `Center height ${formatDual(centerHeightIn, unit)} is outside the usual gallery range — 57"–60" (to the center of the grouping) reads at natural eye level.`,
    );
  }

  // ---- Standing notes ----
  notes.push(
    'Mark every nail from the floor (Y) and one vertical reference line (X), then hang the whole wall in one pass.',
  );
  if (hardware === 'wire') {
    notes.push(
      'Wire drop must be measured with the wire pulled taut toward the top center — that point, not the frame top, is where the nail carries the load.',
    );
  }
  if (hardware === 'two-drings') {
    notes.push('Two level nails stop the frame from swinging crooked — set both to the same height.');
  }

  return {
    unit,
    layout,
    hardware,
    columns,
    gapIn,
    dropIn,
    ringSpacingIn,
    centerHeightIn,
    frames: placed,
    frameCount: n,
    nailCount,
    arrangementWidthIn: block.widthIn,
    arrangementHeightIn: block.heightIn,
    arrangementLeftIn,
    arrangementRightIn,
    arrangementTopIn,
    arrangementBottomIn,
    centerXIn,
    wallWidthIn,
    warnings,
    criticalWarnings,
    notes,
  };
}

/**
 * Dual inch(1/16") + mm label, selected unit first. Gallery coordinates are decor-level,
 * but we keep the same dual-unit discipline as the rest of TapeMark.
 */
export function formatDual(inches: number, unit: UnitSystem): string {
  const inLabel = formatSixteenth(inches);
  const mm = Math.round(inches * IN_TO_MM * 10) / 10;
  const mmLabel = `${mm.toFixed(1)} mm`;
  return unit === 'metric' ? `${mmLabel} / ${inLabel}` : `${inLabel} / ${mmLabel}`;
}
