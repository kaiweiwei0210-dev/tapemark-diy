import { IN_TO_MM, type UnitSystem } from './imperial';

/**
 * Tool #4 — 1:1 Printable Cabinet Hardware Drilling Template.
 *
 * Pure geometry engine: given a knob or pull, its center-to-center (CC) spec, the
 * door/drawer face, and the placement convention, it returns the exact drill-hole
 * coordinates (origin = bottom-left corner of the face, +x right, +y up) plus the
 * per-edge offsets, boundary checks, and 1:1 template extents the page needs.
 *
 * NOTE ON THE CC TRAP (spec §2): inch and millimeter CC standards are two separate
 * ladders and are NOT interchangeable (3" = 76.2 mm, NOT 96 mm). This engine always
 * works in inches internally; the UI must feed it the correct native value per unit
 * via the separate preset ladders below — it must never silently equate 3" with 96 mm.
 */

export type HardwareType = 'knob' | 'pull';
export type MountSurface = 'door' | 'drawer';
export type DoorStyle = 'slab' | 'shaker';
export type CabinetPosition = 'upper' | 'lower';
export type HingeSide = 'left' | 'right';
export type PullOrientation = 'vertical' | 'horizontal';
export type DrawerVertical = 'center' | 'top-rail' | 'upper-third';

/** Standard cabinet hardware machine screw — knobs and pulls alike (spec §2). */
export const SCREW_SPEC = '#8-32 UNC';

/** Inch CC ladder (US). Values are inches — never auto-converted to mm. */
export const CC_PRESETS_IMPERIAL_IN: number[] = [3, 4, 5, 6, 8, 10, 12, 18];

/** Millimeter CC ladder (euro, most common today). Values are mm — never equated to inches. */
export const CC_PRESETS_METRIC_MM: number[] = [96, 128, 160, 192, 224, 256, 320];

export interface BorePreset {
  label: string;
  diameterIn: number;
}

/** Door-face clearance drill sizes so a #8-32 screw passes through (spec §2). */
export const BORE_PRESETS: BorePreset[] = [
  { label: '3/16" (0.1875")', diameterIn: 0.1875 },
  { label: '7/32" (0.21875")', diameterIn: 0.21875 },
];

export interface CabinetHardwareInput {
  unit: UnitSystem;
  mountSurface: MountSurface;
  hardwareType: HardwareType;
  /** Center-to-center distance in INCHES (used only for pulls). */
  ccIn: number;
  /** Clearance bore diameter in inches. */
  boreDiameterIn: number;
  /** Door / drawer face outer width (in). */
  faceWidthIn: number;
  /** Door / drawer face outer height (in). */
  faceHeightIn: number;
  doorStyle: DoorStyle;
  /** Upper cabinet → hardware at BOTTOM corner; lower cabinet → TOP corner. */
  cabinetPosition: CabinetPosition;
  hingeSide: HingeSide;
  /** Shaker frame stile/rail width (in) — used for panel-collision checks & centering. */
  stileWidthIn: number;
  /** Horizontal setback from the near vertical edge to the hardware center (door, in). */
  setbackXIn: number;
  /** Vertical setback from the near horizontal edge to the hardware center (door, in). */
  setbackYIn: number;
  /** Pull orientation on a door (drawer pulls are always horizontal). */
  pullOrientation: PullOrientation;
  /** Drawer vertical placement convention. */
  drawerVertical: DrawerVertical;
  /** Minimum acceptable hole-to-edge clearance (in) before a warning fires. */
  minEdgeSetbackIn: number;
}

export interface DrillHole {
  id: string;
  label: string;
  /** Face coordinates, origin = bottom-left, +x right, +y up (inches). */
  xIn: number;
  yIn: number;
  fromLeftIn: number;
  fromRightIn: number;
  fromBottomIn: number;
  fromTopIn: number;
  /** Smallest distance from this hole center to any face edge (in). */
  edgeClearanceIn: number;
  /** True when this hole center falls on a Shaker recessed panel (not the frame). */
  onShakerPanel: boolean;
  offFace: boolean;
}

/** One hole positioned inside the 1:1 template region (origin = region TOP-LEFT, +y DOWN, inches). */
export interface TemplateHoleLayout {
  id: string;
  label: string;
  xIn: number;
  yIn: number;
}

/** Everything the page needs to draw the 1:1 template by mapping inches → px, with no math. */
export interface TemplateLayout {
  /** Calibration square side (in): 1" imperial, 50 mm metric. */
  calibrationBoxIn: number;
  /** Top-left origin of the calibration box within the SVG (in). */
  calibrationOriginXIn: number;
  calibrationOriginYIn: number;
  /** Where the calibration box sits: a side column (tall templates) or a top band (wide ones). */
  calibrationPlacement: 'side' | 'top';
  /** Pre-wrapped CRITICAL lines drawn as a red band INSIDE the SVG (inseparable from the
   *  template on print); empty when there is no severe error. Includes the heading line. */
  criticalLines: string[];
  criticalBandHeightIn: number;
  regionWidthIn: number;
  regionHeightIn: number;
  svgWidthIn: number;
  svgHeightIn: number;
  regionOffsetXIn: number;
  regionOffsetYIn: number;
  /** Edge guide (door) or centerline (drawer), x within the region. */
  verticalGuide: { kind: 'edge' | 'centerline'; xIn: number };
  /** Near horizontal edge guide, y within the region. */
  horizontalGuideYIn: number;
  holes: TemplateHoleLayout[];
  ccDimension: { x1In: number; y1In: number; x2In: number; y2In: number } | null;
  fitsPortrait: boolean;
  fitsLandscape: boolean;
  printOrientation: 'portrait' | 'landscape' | 'none';
  tooLargeForSheet: boolean;
}

export interface CabinetHardwareResult {
  unit: UnitSystem;
  mountSurface: MountSurface;
  hardwareType: HardwareType;
  doorStyle: DoorStyle;
  cabinetPosition: CabinetPosition;
  hingeSide: HingeSide;
  faceWidthIn: number;
  faceHeightIn: number;
  ccIn: number;
  boreDiameterIn: number;
  stileWidthIn: number;
  setbackXIn: number;
  setbackYIn: number;
  pullOrientation: PullOrientation;
  drawerVertical: DrawerVertical;
  /** Hardware group center in face coordinates. */
  centerXIn: number;
  centerYIn: number;
  holes: DrillHole[];
  /** Distance between the two pull holes; equals ccIn exactly for a pull, 0 for a knob. */
  spanIn: number;
  /** Which vertical edge the X reference is measured from. 'center' for a centered drawer. */
  xReference: 'left' | 'right' | 'center';
  /** Which horizontal edge the Y reference is measured from. */
  yReference: 'top' | 'bottom';
  referenceCornerLabel: string;
  minHoleEdgeClearanceIn: number;
  /** 1:1 template physical extents including guide padding (inches). */
  templateWidthIn: number;
  templateHeightIn: number;
  fitsLetterPortrait: boolean;
  fitsA4Portrait: boolean;
  /** Full renderable 1:1 template layout (all coordinate math done here, not in the page). */
  template: TemplateLayout;
  screwSpec: string;
  warnings: string[];
  /** Severe placement errors (off-face, too-close-to-edge, Shaker-panel) — a subset of warnings. */
  criticalWarnings: string[];
  notes: string[];
}

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.min(max, Math.max(min, v));
}

// Printable area (page size minus typical margins used by the print stylesheet).
const LETTER_PRINT_WIDTH_IN = 8.5 - 2 * 0.45; // 7.6"
const LETTER_PRINT_HEIGHT_IN = 11 - 2 * 0.45; // 10.1"
const A4_PRINT_WIDTH_IN = 210 / IN_TO_MM - 2 * (12 / IN_TO_MM); // ~7.33"
const A4_PRINT_HEIGHT_IN = 297 / IN_TO_MM - 2 * (12 / IN_TO_MM); // ~10.75"

const TEMPLATE_PAD_IN = 0.5;

export function calculateCabinetHardware(input: CabinetHardwareInput): CabinetHardwareResult {
  const warnings: string[] = [];
  const notes: string[] = [];

  const unit = input.unit;
  const mountSurface = input.mountSurface;
  const hardwareType = input.hardwareType;
  const doorStyle = input.doorStyle;
  const cabinetPosition = input.cabinetPosition;
  const hingeSide = input.hingeSide;
  const pullOrientationRaw = input.pullOrientation;

  // Clamp all dimensional inputs to sane shop ranges.
  const faceWidthIn = clamp(input.faceWidthIn, 4, 48);
  const faceHeightIn = clamp(input.faceHeightIn, 2, 60);
  const ccIn = hardwareType === 'pull' ? clamp(input.ccIn, 1, 20) : 0;
  const boreDiameterIn = clamp(input.boreDiameterIn, 0.0625, 0.5);
  const stileWidthIn = clamp(input.stileWidthIn, 0.75, 4);
  const minEdgeSetbackIn = clamp(input.minEdgeSetbackIn, 0.1875, 4);
  const setbackXIn = clamp(input.setbackXIn, 0.25, Math.max(0.25, faceWidthIn - 0.25));
  const setbackYIn = clamp(input.setbackYIn, 0.25, Math.max(0.25, faceHeightIn - 0.25));

  // Clamping must never be silent: warn (non-critical) whenever a value was changed or
  // was not a number, with dual inch/mm text so metric users see a value they recognize.
  const clampNote = (raw: number, used: number, what: string) => {
    if (!Number.isFinite(raw)) {
      warnings.push(`${what} was not a valid number — using ${formatDualLength(used, unit)}.`);
    } else if (Math.abs(raw - used) > 1e-6) {
      warnings.push(`${what} adjusted to the allowed range (now ${formatDualLength(used, unit)}).`);
    }
  };
  clampNote(input.faceWidthIn, faceWidthIn, 'Face width');
  clampNote(input.faceHeightIn, faceHeightIn, 'Face height');
  if (hardwareType === 'pull') clampNote(input.ccIn, ccIn, 'Center-to-center');
  clampNote(input.boreDiameterIn, boreDiameterIn, 'Bore diameter');
  // Setbacks only apply to doors; don't warn about clamping fields the drawer UI hides.
  if (mountSurface === 'door') {
    clampNote(input.setbackXIn, setbackXIn, 'Side-edge setback');
    clampNote(input.setbackYIn, setbackYIn, 'Near-edge setback');
  }
  clampNote(input.minEdgeSetbackIn, minEdgeSetbackIn, 'Minimum edge clearance');
  if (doorStyle === 'shaker' || (mountSurface === 'drawer' && input.drawerVertical === 'top-rail')) {
    clampNote(input.stileWidthIn, stileWidthIn, 'Stile / rail width');
  }

  // Drawer pulls are always mounted horizontally; a door pull honors the chosen orientation.
  const pullOrientation: PullOrientation =
    mountSurface === 'drawer' ? 'horizontal' : pullOrientationRaw;

  const drawerVertical: DrawerVertical =
    mountSurface === 'drawer' ? input.drawerVertical : 'center';

  // ---- Hole coordinates (origin bottom-left, +y up) ----
  // Setback is measured from the near reference edge to the NEAREST hole (not the group
  // center). Along the spread axis the pull extends inward by CC to the far hole; along the
  // shared axis the setback lands the row of holes directly. This keeps standard CC pulls
  // off the far edge (fixes CC >= 2*setback pushing a hole past the edge).
  let xReference: 'left' | 'right' | 'center';
  let yReference: 'top' | 'bottom';
  const rawHoles: Array<{ id: string; label: string; xIn: number; yIn: number }> = [];

  if (mountSurface === 'door') {
    const nearRight = hingeSide === 'left'; // hardware goes opposite the hinge
    xReference = nearRight ? 'right' : 'left';
    const nearBottom = cabinetPosition === 'upper'; // upper cabinet → bottom corner
    yReference = nearBottom ? 'bottom' : 'top';
    const sharedX = nearRight ? faceWidthIn - setbackXIn : setbackXIn;
    const sharedY = nearBottom ? setbackYIn : faceHeightIn - setbackYIn;

    if (hardwareType === 'knob') {
      rawHoles.push({ id: 'A', label: 'Center hole', xIn: sharedX, yIn: sharedY });
    } else if (pullOrientation === 'vertical') {
      const farY = nearBottom ? setbackYIn + ccIn : faceHeightIn - setbackYIn - ccIn;
      rawHoles.push({ id: 'A', label: 'Upper hole', xIn: sharedX, yIn: Math.max(sharedY, farY) });
      rawHoles.push({ id: 'B', label: 'Lower hole', xIn: sharedX, yIn: Math.min(sharedY, farY) });
    } else {
      const farX = nearRight ? faceWidthIn - setbackXIn - ccIn : setbackXIn + ccIn;
      rawHoles.push({ id: 'A', label: 'Left hole', xIn: Math.min(sharedX, farX), yIn: sharedY });
      rawHoles.push({ id: 'B', label: 'Right hole', xIn: Math.max(sharedX, farX), yIn: sharedY });
    }
  } else {
    // Drawer: horizontally centered; setbackX is not used.
    xReference = 'center';
    const centerX = faceWidthIn / 2;
    let rowY: number;
    if (drawerVertical === 'top-rail') {
      rowY = faceHeightIn - stileWidthIn / 2; // centered on the top rail
      yReference = 'top';
    } else if (drawerVertical === 'upper-third') {
      rowY = (2 / 3) * faceHeightIn;
      yReference = 'top';
    } else {
      rowY = faceHeightIn / 2; // dead center
      yReference = 'bottom';
    }
    if (hardwareType === 'knob') {
      rawHoles.push({ id: 'A', label: 'Center hole', xIn: centerX, yIn: rowY });
    } else {
      rawHoles.push({ id: 'A', label: 'Left hole', xIn: centerX - ccIn / 2, yIn: rowY });
      rawHoles.push({ id: 'B', label: 'Right hole', xIn: centerX + ccIn / 2, yIn: rowY });
    }
  }

  const centerXIn = rawHoles.reduce((s, h) => s + h.xIn, 0) / rawHoles.length;
  const centerYIn = rawHoles.reduce((s, h) => s + h.yIn, 0) / rawHoles.length;

  const inPanelZone = (x: number, y: number): boolean => {
    if (doorStyle !== 'shaker') return false;
    return (
      x > stileWidthIn &&
      x < faceWidthIn - stileWidthIn &&
      y > stileWidthIn &&
      y < faceHeightIn - stileWidthIn
    );
  };

  const holes: DrillHole[] = rawHoles.map((h) => {
    const fromLeftIn = h.xIn;
    const fromRightIn = faceWidthIn - h.xIn;
    const fromBottomIn = h.yIn;
    const fromTopIn = faceHeightIn - h.yIn;
    const offFace =
      h.xIn < 0 || h.xIn > faceWidthIn || h.yIn < 0 || h.yIn > faceHeightIn;
    const edgeClearanceIn = Math.min(fromLeftIn, fromRightIn, fromBottomIn, fromTopIn);
    return {
      id: h.id,
      label: h.label,
      xIn: h.xIn,
      yIn: h.yIn,
      fromLeftIn,
      fromRightIn,
      fromBottomIn,
      fromTopIn,
      edgeClearanceIn,
      onShakerPanel: inPanelZone(h.xIn, h.yIn),
      offFace,
    };
  });

  const spanIn = holes.length === 2 ? Math.abs(
    pullOrientation === 'vertical'
      ? holes[0].yIn - holes[1].yIn
      : holes[0].xIn - holes[1].xIn,
  ) : 0;

  const minHoleEdgeClearanceIn = holes.reduce(
    (m, h) => Math.min(m, h.edgeClearanceIn),
    Infinity,
  );

  // ---- Boundary & placement checks ----
  // criticalWarnings is the subset of placement errors severe enough that drilling
  // would ruin the part — surfaced prominently on screen AND on the printed sheet.
  const criticalWarnings: string[] = [];
  const pushCritical = (msg: string) => {
    warnings.push(msg);
    criticalWarnings.push(msg);
  };

  const anyOffFace = holes.some((h) => h.offFace);
  if (anyOffFace) {
    pushCritical(
      'A hole falls outside the face — reduce the center-to-center size or the setback.',
    );
  }
  // Only report an edge-clearance shortfall when the hole is still ON the face
  // (clearance >= 0). A negative clearance means the hole is off the face, which the
  // message above already covers — never emit a misleading "-6\" from an edge" value.
  if (
    !anyOffFace &&
    Number.isFinite(minHoleEdgeClearanceIn) &&
    minHoleEdgeClearanceIn >= 0 &&
    minHoleEdgeClearanceIn < minEdgeSetbackIn - 1e-6
  ) {
    pushCritical(
      `A hole sits only ${formatDualLength(minHoleEdgeClearanceIn, unit)} from an edge (min ${formatDualLength(
        minEdgeSetbackIn,
        unit,
      )}). Move it inward to avoid blowing out the edge.`,
    );
  }
  if (holes.some((h) => h.onShakerPanel)) {
    pushCritical(
      'A hole lands on the recessed Shaker panel, not the solid frame. Center it on the stile, or (for drawers) use the top rail.',
    );
  }

  // ---- 1:1 template extents ----
  // Door: bracket the reference corner → farthest hole, plus padding.
  // Drawer: bracket the centerline span → reference horizontal edge, plus padding.
  let templateWidthIn: number;
  let templateHeightIn: number;
  if (mountSurface === 'door') {
    const maxFromNearX = Math.max(
      ...holes.map((h) => (xReference === 'right' ? h.fromRightIn : h.fromLeftIn)),
    );
    const maxFromNearY = Math.max(
      ...holes.map((h) => (yReference === 'bottom' ? h.fromBottomIn : h.fromTopIn)),
    );
    templateWidthIn = maxFromNearX + 2 * TEMPLATE_PAD_IN;
    templateHeightIn = maxFromNearY + 2 * TEMPLATE_PAD_IN;
  } else {
    templateWidthIn = (hardwareType === 'pull' ? ccIn : 0) + 2 * TEMPLATE_PAD_IN;
    const maxFromNearY = Math.max(
      ...holes.map((h) => (yReference === 'bottom' ? h.fromBottomIn : h.fromTopIn)),
    );
    templateHeightIn = maxFromNearY + 2 * TEMPLATE_PAD_IN;
  }

  const fitsLetterPortrait =
    templateWidthIn <= LETTER_PRINT_WIDTH_IN && templateHeightIn <= LETTER_PRINT_HEIGHT_IN;
  const fitsA4Portrait =
    templateWidthIn <= A4_PRINT_WIDTH_IN && templateHeightIn <= A4_PRINT_HEIGHT_IN;

  // Full renderable 1:1 layout (calibration band, guides, local hole coords, true-scale fit).
  // Built in the engine so the page performs NO coordinate math (rule #1) and the fit test
  // accounts for the calibration band + page header (fixes the over-optimistic "fits" check).
  const template = buildTemplateLayout({
    unit,
    xReference,
    yReference,
    faceWidthIn,
    templateWidthIn,
    templateHeightIn,
    holes,
    criticalWarnings,
  });

  const pageName = unit === 'metric' ? 'A4' : 'US Letter';
  if (template.printOrientation === 'landscape') {
    warnings.push(
      `The 1:1 template (${formatDualLength(templateWidthIn, unit)} × ${formatDualLength(
        templateHeightIn,
        unit,
      )}) only prints at actual size on ${pageName} in landscape — the print button switches to landscape automatically.`,
    );
  } else if (template.printOrientation === 'none') {
    // Oversize is NOT a drilling error, so it must not raise the red CRITICAL band
    // (that is reserved for holes placed somewhere unsafe). The template is simply left
    // off the printout and the coordinate table is the fallback (REQ-004 P5).
    warnings.push(
      `The 1:1 template (${formatDualLength(templateWidthIn, unit)} × ${formatDualLength(
        templateHeightIn,
        unit,
      )}) is larger than one ${pageName} sheet, so it is left off the printout — mark the holes from the coordinate table below instead.`,
    );
  }

  // ---- Reference corner label ----
  let referenceCornerLabel: string;
  if (mountSurface === 'door') {
    const vside = xReference === 'right' ? 'right' : 'left';
    const hside = yReference === 'bottom' ? 'bottom' : 'top';
    referenceCornerLabel = `${hside}-${vside} corner (opposite the ${hingeSide} hinge)`;
  } else {
    referenceCornerLabel =
      drawerVertical === 'top-rail'
        ? 'drawer centerline, measured down from the top edge'
        : drawerVertical === 'upper-third'
          ? 'drawer centerline, upper third'
          : 'drawer centerline, measured from the bottom edge';
  }

  // ---- Standing notes ----
  notes.push(`Drill the door/drawer face clearance holes with a ${boreLabel(boreDiameterIn)} bit for ${SCREW_SPEC} machine screws.`);
  notes.push('Back the face with a scrap board and slow the drill before breaking through to prevent tear-out.');
  if (doorStyle === 'shaker') {
    const where = mountSurface === 'door' ? 'Shaker doors' : 'Shaker drawer fronts';
    notes.push(`On ${where}, center the hardware on the ${formatDualLength(stileWidthIn, unit)} stile/rail for the cleanest look.`);
  }

  return {
    unit,
    mountSurface,
    hardwareType,
    doorStyle,
    cabinetPosition,
    hingeSide,
    faceWidthIn,
    faceHeightIn,
    ccIn,
    boreDiameterIn,
    stileWidthIn,
    setbackXIn,
    setbackYIn,
    pullOrientation,
    drawerVertical,
    centerXIn,
    centerYIn,
    holes,
    spanIn,
    xReference,
    yReference,
    referenceCornerLabel,
    minHoleEdgeClearanceIn: Number.isFinite(minHoleEdgeClearanceIn) ? minHoleEdgeClearanceIn : 0,
    templateWidthIn,
    templateHeightIn,
    fitsLetterPortrait,
    fitsA4Portrait,
    template,
    screwSpec: SCREW_SPEC,
    warnings,
    criticalWarnings,
    notes,
  };
}

interface TemplateLayoutParams {
  unit: UnitSystem;
  xReference: 'left' | 'right' | 'center';
  yReference: 'top' | 'bottom';
  faceWidthIn: number;
  templateWidthIn: number;
  templateHeightIn: number;
  holes: DrillHole[];
  /** Severe placement errors to draw as an in-SVG red band (so they print with the template). */
  criticalWarnings: string[];
}

/**
 * Builds the renderable 1:1 template layout. Origin of all region coords is the region's
 * TOP-LEFT with +y DOWN (SVG convention), so the page can map inches → px directly.
 */
export function buildTemplateLayout(p: TemplateLayoutParams): TemplateLayout {
  const pad = TEMPLATE_PAD_IN;
  const tplW = p.templateWidthIn;
  const tplH = p.templateHeightIn;
  const vertOnLeft = p.xReference !== 'right';
  const horizOnTop = p.yReference === 'top';

  const localX = (h: DrillHole): number => {
    if (p.xReference === 'center') return h.xIn - p.faceWidthIn / 2 + tplW / 2;
    return vertOnLeft ? pad + h.fromLeftIn : tplW - pad - h.fromRightIn;
  };
  const localY = (h: DrillHole): number =>
    horizOnTop ? pad + h.fromTopIn : tplH - pad - h.fromBottomIn;

  const holes: TemplateHoleLayout[] = p.holes.map((h) => ({
    id: h.id,
    label: h.label,
    xIn: localX(h),
    yIn: localY(h),
  }));

  const verticalGuide =
    p.xReference === 'center'
      ? { kind: 'centerline' as const, xIn: tplW / 2 }
      : { kind: 'edge' as const, xIn: vertOnLeft ? pad : tplW - pad };
  const horizontalGuideYIn = horizOnTop ? pad : tplH - pad;

  const ccDimension =
    holes.length === 2
      ? { x1In: holes[0].xIn, y1In: holes[0].yIn, x2In: holes[1].xIn, y2In: holes[1].yIn }
      : null;

  // ---- Calibration box: adaptive placement ----
  // Tall templates (door pulls) → a SIDE column keeps the sheet short; wide templates
  // (drawer pulls) → a TOP band keeps the sheet narrow. This keeps common sizes on one
  // portrait page instead of forcing landscape.
  const calibrationBoxIn = p.unit === 'metric' ? 50 / IN_TO_MM : 1;
  const calibLabelHeightIn = 0.42; // two short label lines beneath the box
  const calibrationPlacement: 'side' | 'top' = tplW >= tplH ? 'top' : 'side';

  let baseWidthIn: number;
  let regionOffsetXIn: number;
  let calibTopBandIn: number; // extra height stacked ABOVE the region (top placement)
  if (calibrationPlacement === 'side') {
    const colW = calibrationBoxIn + 0.35;
    baseWidthIn = tplW + colW;
    regionOffsetXIn = colW;
    calibTopBandIn = 0;
  } else {
    baseWidthIn = Math.max(tplW, calibrationBoxIn + 0.5);
    regionOffsetXIn = (baseWidthIn - tplW) / 2;
    calibTopBandIn = 0.25 + calibrationBoxIn + calibLabelHeightIn + 0.2;
  }
  // Guarantee room for the longest in-SVG alignment label so it is never clipped (C-svg-3).
  const svgWidthIn = Math.max(baseWidthIn, 3.0);

  // ---- CRITICAL band drawn inside the SVG (inseparable from the template on print) ----
  const critCharsPerLine = Math.max(16, Math.floor((svgWidthIn * PX_PER_IN - 18) / CRIT_CHAR_W_PX));
  const criticalLines: string[] = [];
  if (p.criticalWarnings.length > 0) {
    criticalLines.push('\u26A0 DO NOT DRILL until fixed:');
    for (const w of p.criticalWarnings) {
      // One bullet per warning; continuation (wrapped) lines are indented to align under the
      // text rather than re-bulleted, so a single long warning never reads as several separate
      // items in the red band (REQ-005 D-polish). Line count is unchanged.
      wrapText(w, critCharsPerLine).forEach((line, i) =>
        criticalLines.push(i === 0 ? `\u2022 ${line}` : `  ${line}`),
      );
    }
  }
  const criticalBandHeightIn =
    criticalLines.length > 0
      ? (10 + criticalLines.length * CRIT_LINE_H_PX + 8) / PX_PER_IN
      : 0;

  // Calibration box origin sits below the critical band; the region sits below both.
  const calibrationOriginXIn = calibrationPlacement === 'side' ? 0.1 : 0.1;
  const calibrationOriginYIn = criticalBandHeightIn + 0.25;
  const regionOffsetYIn = criticalBandHeightIn + calibTopBandIn;

  const sideColHeightIn = 0.25 + calibrationBoxIn + calibLabelHeightIn;
  const svgHeightIn =
    calibrationPlacement === 'side'
      ? criticalBandHeightIn + Math.max(tplH, sideColHeightIn)
      : regionOffsetYIn + tplH;

  // ---- Honest fit ----
  // Non-SVG print chrome: a compact print header (title + "print at 100%" note). The calibration
  // note and the critical box now live INSIDE the SVG, so they are already in svgHeightIn.
  // Width chrome: the page container padding + card border the SVG sits inside (~0.35").
  const pageW = p.unit === 'metric' ? A4_PRINT_WIDTH_IN : LETTER_PRINT_WIDTH_IN;
  const pageH = p.unit === 'metric' ? A4_PRINT_HEIGHT_IN : LETTER_PRINT_HEIGHT_IN;
  const contentW = svgWidthIn + PRINT_WIDTH_CHROME_IN;
  const contentH = svgHeightIn + PRINT_HEADER_ALLOWANCE_IN;
  const fitsPortrait = contentW <= pageW && contentH <= pageH;
  const fitsLandscape = contentW <= pageH && contentH <= pageW;
  const printOrientation: 'portrait' | 'landscape' | 'none' = fitsPortrait
    ? 'portrait'
    : fitsLandscape
      ? 'landscape'
      : 'none';

  return {
    calibrationBoxIn,
    calibrationOriginXIn,
    calibrationOriginYIn,
    calibrationPlacement,
    criticalLines,
    criticalBandHeightIn,
    regionWidthIn: tplW,
    regionHeightIn: tplH,
    svgWidthIn,
    svgHeightIn,
    regionOffsetXIn,
    regionOffsetYIn,
    verticalGuide,
    horizontalGuideYIn,
    holes,
    ccDimension,
    fitsPortrait,
    fitsLandscape,
    printOrientation,
    tooLargeForSheet: printOrientation === 'none',
  };
}

// Rendering constants shared by the fit model and the page (96 CSS px per inch = true 1:1).
const PX_PER_IN = 96;
const CRIT_CHAR_W_PX = 6.3; // ~11px monospace advance
const CRIT_LINE_H_PX = 15;
// Vertical print chrome above the 1:1 SVG: the compact title header (~0.55" — two lines at
// portrait width) plus the card/stage padding above the SVG. Measured 0.782" in-browser with
// #main-content padding zeroed on print (see global.css @media print). Budget 0.95" so the
// "fits one sheet" claim stays honest with margin for header wrapping / printer variance
// (REQ-004 P1). The calibration note and critical band are inside the SVG, not in this allowance.
const PRINT_HEADER_ALLOWANCE_IN = 0.95;
// Horizontal chrome around the SVG on print: .container padding + card border.
const PRINT_WIDTH_CHROME_IN = 0.35;

/**
 * A3 reference-corner coordinate logic (shared by the page's table / print / copy views and
 * unit tests). Returns the distance from the active X/Y reference edge, or null when the hole
 * is off the face (the caller shows "outside face", never a negative number).
 */
export function holeReferenceX(
  r: Pick<CabinetHardwareResult, 'xReference' | 'faceWidthIn'>,
  h: DrillHole,
): number | null {
  if (h.offFace) return null;
  if (r.xReference === 'center') return Math.abs(h.xIn - r.faceWidthIn / 2);
  return r.xReference === 'right' ? h.fromRightIn : h.fromLeftIn;
}
export function holeReferenceY(
  r: Pick<CabinetHardwareResult, 'yReference'>,
  h: DrillHole,
): number | null {
  if (h.offFace) return null;
  return r.yReference === 'top' ? h.fromTopIn : h.fromBottomIn;
}
/** For a centered drawer hole, which side of the centerline it sits on ('' when centered/off-face). */
export function holeCenterSide(
  r: Pick<CabinetHardwareResult, 'xReference' | 'faceWidthIn'>,
  h: DrillHole,
): '' | 'L' | 'R' {
  if (r.xReference !== 'center' || h.offFace) return '';
  const d = h.xIn - r.faceWidthIn / 2;
  return Math.abs(d) < 1e-6 ? '' : d > 0 ? 'R' : 'L';
}

/** Greedy word-wrap to a maximum character count per line (for in-SVG warning text). */
function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if (cur === '') {
      cur = w;
    } else if ((cur + ' ' + w).length <= maxChars) {
      cur += ' ' + w;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function boreLabel(diameterIn: number): string {
  const match = BORE_PRESETS.find((b) => Math.abs(b.diameterIn - diameterIn) < 0.001);
  return match ? match.label.split(' ')[0] : `${(Math.round(diameterIn * 1000) / 1000)}"`;
}

/**
 * Formats a length to a dual inch(1/16") + mm(0.5 mm) label, selected unit first.
 * Encapsulates the "never equate inch & mm" rule for coordinate callouts.
 */
export function formatDualLength(inches: number, unit: UnitSystem): string {
  const inLabel = formatInchSixteenth(inches);
  const mm = Math.round(inches * IN_TO_MM * 10) / 10;
  const mmLabel = `${mm.toFixed(1)} mm`;
  return unit === 'metric' ? `${mmLabel} / ${inLabel}` : `${inLabel} / ${mmLabel}`;
}

function formatInchSixteenth(inches: number): string {
  const neg = inches < 0 ? '-' : '';
  const total = Math.round(Math.abs(inches) * 16);
  const whole = Math.floor(total / 16);
  const rem = total % 16;
  if (rem === 0) return `${neg}${whole}"`;
  const g = gcd(rem, 16);
  const num = rem / g;
  const den = 16 / g;
  if (whole === 0) return `${neg}${num}/${den}"`;
  return `${neg}${whole} ${num}/${den}"`;
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}
