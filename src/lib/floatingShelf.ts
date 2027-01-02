import { IN_TO_MM, formatSixteenth, type UnitSystem } from './imperial';

/**
 * Tool #6 — Floating Shelf & Stud Layout Calculator (spec docs/specs/Tool6_Spec_FloatingShelf.md).
 *
 * Pure geometry engine: given a wall (width + stud layout) and the shelves to hang, it
 * returns, for every shelf, the floor height Y and left/right X span, plus — for every
 * back-plate drill hole — the X coordinate and a HIT STUD (lag / structural screw) vs
 * ANCHOR (hollow-wall toggle) verdict, and it flags unsafe loads, over-wall runs and
 * edge-split risk.
 *
 * COORDINATE SYSTEM (what the table / print shows the user — same as Tool #5):
 *   X = horizontal distance from a single vertical reference line (a wall corner or a
 *       laser line), measured to the RIGHT (inch).
 *   Y = vertical height UP from the floor (inch).
 *
 * STUD MATH (spec §2.3): the face a screw can bite is only studFaceWidth (≈1.5") wide, so
 * a hole counts as "in the stud" only within ±(studFaceWidth/2 − edgeSafety) = ±0.5" of the
 * stud center. Stud centers are extrapolated from ONE user-measured stud, never guessed.
 */

export type ShelfPlacement = 'centered' | 'left-offset';
export type BracketMode = 'snap-to-stud' | 'manual-even';

export interface ShelfInput {
  label?: string;
  /** Shelf length along the wall (X direction), inch. */
  lengthIn: number;
  /** Depth (for load context / drawing only; does not affect X/Y layout), inch. */
  depthIn: number;
  /** Thickness 1.5–2.5, inch. */
  thicknessIn: number;
  /** Height of the shelf BOTTOM face up from the floor, inch. */
  bottomHeightIn: number;
  placement: ShelfPlacement;
  /** left-offset mode: distance from the reference line to the shelf's left end, inch. */
  leftMarginIn?: number;
  /** Number of brackets (default 2; long shelves want 3+). */
  bracketCount: number;
}

export interface FloatingShelfInput {
  unit: UnitSystem;
  /** Finished wall width, inch; 0 = unknown (no over-wall check, coordinates still computed). */
  wallWidthIn: number;
  // --- Stud layout ---
  /** 16 or 24 (on-center), inch. */
  studSpacingIn: number;
  /** X of one stud-finder-measured stud center, inch (defaults to studSpacingIn + warns when not measured). */
  firstStudXIn: number;
  /** Whether firstStudXIn was actually measured (false → "confirm with a stud finder" warning). */
  firstStudMeasured: boolean;
  /** Stud face width, inch (default 1.5). */
  studFaceWidthIn: number;
  // --- Bracket / hole rules ---
  bracketMode: BracketMode;
  /** manual-even: bracket inset from each shelf end, inch (default ~3; ≥ minEdge). */
  bracketInsetIn: number;
  /** Horizontal offsets of each back-plate hole COLUMN per bracket; single column = [0], twin = [-d, +d]. */
  bracketHoleOffsetsIn: number[];
  /** Vertical spacing between the two back-plate holes at one X (top/bot = bracketLine ± this/2), inch. */
  vHoleSpacingIn: number;
  /** Hole-center rise above the shelf bottom face, inch (default = thicknessIn/2). */
  bracketYOffsetIn?: number;
  /** Minimum safe distance of a hole from the shelf/wall end (split guard), inch (default 2). */
  minEdgeDistanceIn: number;
  shelves: ShelfInput[];
}

export interface DrillHole {
  /** e.g. "S1-B2-T" (shelf 1, bracket 2, top); twin columns add "-1"/"-2". */
  id: string;
  /** X from the reference line, inch. */
  xIn: number;
  /** Y up from the floor, inch. */
  yIn: number;
  isHitStud: boolean;
  nearestStudXIn: number;
  fastener: 'lag' | 'anchor';
}

export interface PlacedBracket {
  index: number;
  centerXIn: number;
  /** True when at least one of this bracket's holes bites a stud. */
  hitsStud: boolean;
  holes: DrillHole[];
}

export interface PlacedShelf {
  index: number;
  label: string;
  lengthIn: number;
  depthIn: number;
  thicknessIn: number;
  leftIn: number;
  rightIn: number;
  yBottomIn: number;
  yBracketLineIn: number;
  brackets: PlacedBracket[];
  /** Count of DISTINCT studs this shelf engages. */
  studsHit: number;
}

export interface FloatingShelfResult {
  unit: UnitSystem;
  wallWidthIn: number;
  studSpacingIn: number;
  firstStudXIn: number;
  studFaceWidthIn: number;
  /** All stud center X's in play (for the SVG wall). */
  studCentersIn: number[];
  shelves: PlacedShelf[];
  shelfCount: number;
  holeCount: number;
  totalStudsHit: number;
  warnings: string[];
  /** Severe errors that would ruin the install / load. */
  criticalWarnings: string[];
  notes: string[];
}

/** Drywall edge-safety margin kept inside the stud face when judging a hit (REQ-014 reminder #1). */
export const EDGE_SAFETY_IN = 0.25;
/** 2×4 / 2×6 stud narrow face presented to the drywall. */
export const DEFAULT_STUD_FACE_WIDTH_IN = 1.5;
/** Minimum hole distance from a shelf/wall end before split risk. */
export const DEFAULT_MIN_EDGE_DISTANCE_IN = 2;
/** Default bracket inset from each shelf end (manual-even). */
export const DEFAULT_BRACKET_INSET_IN = 3;

export const STUD_SPACING_PRESETS_IN = [16, 24];
export const SHELF_LENGTH_PRESETS_IN = [24, 36, 48, 60, 72, 96];
export const SHELF_DEPTH_PRESETS_IN = [8, 10, 12];
export const SHELF_THICKNESS_PRESETS_IN = [1.5, 2, 2.5];

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.min(max, Math.max(min, v));
}

/**
 * Derive each shelf's bottom height from a base height + a chain of clear gaps and
 * thicknesses (spec §2.7), mirroring galleryCenterFromFurniture's helper role.
 * Returns the bottom height (in) of every shelf, bottom-up.
 */
export function shelvesFromSpacing(
  baseBottomIn: number,
  gapsIn: number[],
  thicknessesIn: number[],
): number[] {
  const out: number[] = [baseBottomIn];
  for (let j = 1; j < thicknessesIn.length; j++) {
    out[j] = out[j - 1] + thicknessesIn[j - 1] + (gapsIn[j - 1] ?? 0);
  }
  return out;
}

/** Evenly-distributed bracket X's for manual-even mode (spec §2.4). */
function manualEvenCenters(leftIn: number, lengthIn: number, insetIn: number, n: number): number[] {
  if (n <= 1) return [leftIn + lengthIn / 2];
  const usable = lengthIn - 2 * insetIn;
  return Array.from({ length: n }, (_, i) => leftIn + insetIn + (i * usable) / (n - 1));
}

export function calculateFloatingShelf(input: FloatingShelfInput): FloatingShelfResult {
  const warnings: string[] = [];
  const criticalWarnings: string[] = [];
  const notes: string[] = [];
  const unit = input.unit;
  const pushCritical = (msg: string) => {
    warnings.push(msg);
    criticalWarnings.push(msg);
  };

  // ---- Sanitize global inputs ----
  const studSpacingIn = clamp(input.studSpacingIn, 8, 48) || 16;
  const studFaceWidthIn = clamp(input.studFaceWidthIn ?? DEFAULT_STUD_FACE_WIDTH_IN, 0.75, 6);
  const firstStudMeasured = Boolean(input.firstStudMeasured);
  const firstStudXIn = Number.isFinite(input.firstStudXIn) ? input.firstStudXIn : studSpacingIn;
  const wallWidthIn = Math.max(0, input.wallWidthIn || 0);
  const bracketMode: BracketMode = input.bracketMode === 'manual-even' ? 'manual-even' : 'snap-to-stud';
  const minEdgeDistanceIn = clamp(input.minEdgeDistanceIn ?? DEFAULT_MIN_EDGE_DISTANCE_IN, 0, 12);
  const bracketInsetIn = clamp(input.bracketInsetIn ?? DEFAULT_BRACKET_INSET_IN, 0, 24);
  const vHoleSpacingIn = clamp(input.vHoleSpacingIn ?? 0, 0, 12);
  const rawOffsets = Array.isArray(input.bracketHoleOffsetsIn) ? input.bracketHoleOffsetsIn : [];
  const bracketHoleOffsetsIn =
    rawOffsets.filter((o) => Number.isFinite(o)).length > 0
      ? rawOffsets.filter((o) => Number.isFinite(o))
      : [0];

  // Hit window: only within ±(face/2 − edgeSafety) of a stud center (spec §2.3).
  const hitHalfWindow = Math.max(0, studFaceWidthIn / 2 - EDGE_SAFETY_IN);
  const nearestStud = (x: number) =>
    firstStudXIn + Math.round((x - firstStudXIn) / studSpacingIn) * studSpacingIn;

  // ---- Sanitize shelves ----
  const rawShelves = Array.isArray(input.shelves) ? input.shelves : [];
  const shelfInputs = rawShelves
    .filter((s) => Number.isFinite(s?.lengthIn) && Number.isFinite(s?.bottomHeightIn))
    .map((s, i) => ({
      label: s.label || `Shelf ${i + 1}`,
      lengthIn: clamp(s.lengthIn, 6, 144),
      depthIn: clamp(s.depthIn ?? 10, 2, 36),
      thicknessIn: clamp(s.thicknessIn ?? 1.5, 0.5, 6),
      bottomHeightIn: clamp(s.bottomHeightIn, 1, 168),
      placement: (s.placement === 'left-offset' ? 'left-offset' : 'centered') as ShelfPlacement,
      leftMarginIn: Number.isFinite(s.leftMarginIn) ? (s.leftMarginIn as number) : 0,
      bracketCount: Math.round(clamp(s.bracketCount ?? 2, 1, 8)),
    }));

  if (shelfInputs.length === 0) {
    warnings.push('Add at least one shelf to generate a layout.');
    return {
      unit,
      wallWidthIn,
      studSpacingIn,
      firstStudXIn,
      studFaceWidthIn,
      studCentersIn: [],
      shelves: [],
      shelfCount: 0,
      holeCount: 0,
      totalStudsHit: 0,
      warnings,
      criticalWarnings,
      notes,
    };
  }

  // ---- Pass 1: resolve each shelf's X span ----
  const spans = shelfInputs.map((s) => {
    const leftIn =
      s.placement === 'left-offset'
        ? s.leftMarginIn
        : (wallWidthIn > 0 ? wallWidthIn / 2 : s.lengthIn / 2) - s.lengthIn / 2;
    return { leftIn, rightIn: leftIn + s.lengthIn };
  });

  // ---- Stud centers across the whole working range (spec §2.3) ----
  const spanMin = Math.min(...spans.map((sp) => sp.leftIn), wallWidthIn > 0 ? 0 : Infinity);
  const spanMax = Math.max(...spans.map((sp) => sp.rightIn), wallWidthIn > 0 ? wallWidthIn : -Infinity);
  const rangeMin = spanMin - studSpacingIn;
  const rangeMax = spanMax + studSpacingIn;
  const kMin = Math.ceil((rangeMin - firstStudXIn) / studSpacingIn);
  const kMax = Math.floor((rangeMax - firstStudXIn) / studSpacingIn);
  const studCentersIn: number[] = [];
  for (let k = kMin; k <= kMax; k++) studCentersIn.push(firstStudXIn + k * studSpacingIn);

  // ---- Pass 2: place brackets + holes per shelf ----
  const placedShelves: PlacedShelf[] = shelfInputs.map((s, si) => {
    const { leftIn, rightIn } = spans[si];
    const yBottomIn = s.bottomHeightIn;
    const yBracketLineIn = yBottomIn + (input.bracketYOffsetIn ?? s.thicknessIn / 2);
    const yHoleTop = yBracketLineIn + vHoleSpacingIn / 2;
    const yHoleBot = yBracketLineIn - vHoleSpacingIn / 2;

    // Bracket centers
    let centers: number[];
    if (bracketMode === 'manual-even') {
      centers = manualEvenCenters(leftIn, s.lengthIn, bracketInsetIn, s.bracketCount);
    } else {
      // snap-to-stud: prefer studs inside the usable span, fill the rest with even positions
      const usableStuds = studCentersIn
        .filter((c) => c >= leftIn + minEdgeDistanceIn - 1e-6 && c <= rightIn - minEdgeDistanceIn + 1e-6)
        .sort((a, b) => a - b);
      if (usableStuds.length >= s.bracketCount) {
        if (s.bracketCount === 1) {
          centers = [usableStuds[Math.floor((usableStuds.length - 1) / 2)]];
        } else {
          const picked: number[] = [];
          for (let i = 0; i < s.bracketCount; i++) {
            const idx = Math.round((i * (usableStuds.length - 1)) / (s.bracketCount - 1));
            picked.push(usableStuds[idx]);
          }
          centers = [...new Set(picked)];
        }
      } else {
        centers = [...usableStuds];
        const need = s.bracketCount - usableStuds.length;
        const even = manualEvenCenters(leftIn, s.lengthIn, bracketInsetIn, s.bracketCount);
        const ranked = even
          .map((p) => ({ p, d: centers.length ? Math.min(...centers.map((c) => Math.abs(c - p))) : Infinity }))
          .sort((a, b) => b.d - a.d);
        for (let i = 0; i < need && i < ranked.length; i++) centers.push(ranked[i].p);
        centers.sort((a, b) => a - b);
      }
    }

    const twin = bracketHoleOffsetsIn.length > 1;
    const brackets: PlacedBracket[] = centers.map((bx, bi) => {
      const holes: DrillHole[] = [];
      bracketHoleOffsetsIn.forEach((off, ci) => {
        const xHole = bx + off;
        const nsx = nearestStud(xHole);
        const isHit = Math.abs(xHole - nsx) <= hitHalfWindow;
        const colTag = twin ? `-${ci + 1}` : '';
        const common = { xIn: xHole, isHitStud: isHit, nearestStudXIn: nsx, fastener: (isHit ? 'lag' : 'anchor') as 'lag' | 'anchor' };
        if (vHoleSpacingIn > 1e-6) {
          holes.push({ id: `S${si + 1}-B${bi + 1}${colTag}-T`, yIn: yHoleTop, ...common });
          holes.push({ id: `S${si + 1}-B${bi + 1}${colTag}-B`, yIn: yHoleBot, ...common });
        } else {
          holes.push({ id: `S${si + 1}-B${bi + 1}${colTag}`, yIn: yBracketLineIn, ...common });
        }
      });
      return { index: bi + 1, centerXIn: bx, hitsStud: holes.some((h) => h.isHitStud), holes };
    });

    // Distinct studs engaged (round to 1/16" to key the set safely)
    const studKeys = new Set<number>();
    for (const b of brackets) for (const h of b.holes) if (h.isHitStud) studKeys.add(Math.round(h.nearestStudXIn * 16));
    const studsHit = studKeys.size;

    // ---- Per-shelf checks ----
    if (studsHit === 0) {
      pushCritical(
        `${s.label}: catches no stud — it cannot carry structural load. Reposition so at least one bracket lands on a stud, or rate it for light items on anchors only.`,
      );
    }
    if (wallWidthIn > 0 && (leftIn < -1e-6 || rightIn > wallWidthIn + 1e-6)) {
      pushCritical(`${s.label}: runs past the wall — shorten it or recenter.`);
    }
    centers.forEach((bx, bi) => {
      if (bx < leftIn + minEdgeDistanceIn - 1e-6 || bx > rightIn - minEdgeDistanceIn + 1e-6) {
        pushCritical(
          `${s.label}: bracket ${bi + 1} sits too close to the shelf end — it can split the wood or miss the shelf.`,
        );
      }
    });
    if (yHoleBot <= 0) {
      pushCritical(`${s.label}: a drill hole lands on or below the floor — raise the shelf height.`);
    }

    // ---- Per-shelf warnings ----
    brackets.forEach((b) => {
      if (!b.hitsStud) {
        warnings.push(
          `${s.label}: bracket ${b.index} lands in hollow wall — use a heavy-duty toggle there, or shift the shelf to catch a stud.`,
        );
      }
    });
    const bracketSpan =
      centers.length >= 2 ? Math.max(...centers) - Math.min(...centers) : 0;
    if (s.lengthIn > 36 && (s.bracketCount < 3 || bracketSpan > 32)) {
      warnings.push(
        `${s.label}: a ${formatDual(s.lengthIn, unit)} shelf on only end support can sag — add a center bracket on a stud.`,
      );
    }
    if (studsHit === 1) {
      warnings.push(`${s.label}: only one stud engaged — add a second stud point for heavy loads.`);
    }
    // Hole too close to a KNOWN wall end (split)
    if (wallWidthIn > 0) {
      for (const b of brackets) {
        for (const h of b.holes) {
          if (h.xIn < minEdgeDistanceIn - 1e-6 || h.xIn > wallWidthIn - minEdgeDistanceIn + 1e-6) {
            warnings.push(`${s.label}: a hole sits within ${formatDual(minEdgeDistanceIn, unit)} of the wall end — risk of edge split.`);
            break;
          }
        }
      }
    }
    // Vertical clearance guidance (non-blocking)
    if (s.bottomHeightIn < 15) {
      notes.push(
        `${s.label}: bottom is ${formatDual(s.bottomHeightIn, unit)} up — leave 15"–18" above a counter so appliances fit beneath the lowest shelf.`,
      );
    }

    return {
      index: si + 1,
      label: s.label,
      lengthIn: s.lengthIn,
      depthIn: s.depthIn,
      thicknessIn: s.thicknessIn,
      leftIn,
      rightIn,
      yBottomIn,
      yBracketLineIn,
      brackets,
      studsHit,
    };
  });

  // ---- Inter-shelf vertical gap guidance (non-blocking) ----
  const sorted = [...placedShelves].sort((a, b) => a.yBottomIn - b.yBottomIn);
  for (let j = 1; j < sorted.length; j++) {
    const lower = sorted[j - 1];
    const upper = sorted[j];
    const clearGap = upper.yBottomIn - (lower.yBottomIn + lower.thicknessIn);
    if (clearGap >= 0 && clearGap < 10) {
      notes.push(
        `${lower.label} → ${upper.label}: only ${formatDual(clearGap, unit)} of clear space — display shelves usually sit 10"–12" apart.`,
      );
    }
  }

  // ---- Standing notes ----
  if (!firstStudMeasured) {
    warnings.push('Stud positions are estimated. Confirm the first stud with a stud finder before drilling.');
  }
  notes.push(
    'Mark every hole from the floor (Y) and one vertical reference line (X), then drill the whole wall in one pass.',
  );
  notes.push(
    'A wall outlet box is usually nailed to the side of a stud — a handy clue when locating the first stud.',
  );

  const holeCount = placedShelves.reduce((s, sh) => s + sh.brackets.reduce((t, b) => t + b.holes.length, 0), 0);
  const totalStudsHit = placedShelves.reduce((s, sh) => s + sh.studsHit, 0);

  return {
    unit,
    wallWidthIn,
    studSpacingIn,
    firstStudXIn,
    studFaceWidthIn,
    studCentersIn,
    shelves: placedShelves,
    shelfCount: placedShelves.length,
    holeCount,
    totalStudsHit,
    warnings,
    criticalWarnings,
    notes,
  };
}

/**
 * Dual inch(1/16") + mm label, selected unit first — same dual-unit discipline as the rest
 * of TapeMark (mirrors galleryWall.ts formatDual).
 */
export function formatDual(inches: number, unit: UnitSystem): string {
  const inLabel = formatSixteenth(inches);
  const mm = Math.round(inches * IN_TO_MM * 10) / 10;
  const mmLabel = `${mm.toFixed(1)} mm`;
  return unit === 'metric' ? `${mmLabel} / ${inLabel}` : `${inLabel} / ${mmLabel}`;
}
