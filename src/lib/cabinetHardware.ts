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

const TEMPLATE_PAD_IN = 0.75;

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

  if (input.faceWidthIn < 4) warnings.push('Face width clamped to 4" minimum.');
  if (input.faceWidthIn > 48) warnings.push('Face width capped at 48".');
  if (input.faceHeightIn > 60) warnings.push('Face height capped at 60".');

  // Drawer pulls are always mounted horizontally; a door pull honors the chosen orientation.
  const pullOrientation: PullOrientation =
    mountSurface === 'drawer' ? 'horizontal' : pullOrientationRaw;

  // ---- Hardware group center in face coordinates (origin bottom-left, +y up) ----
  let centerXIn: number;
  let centerYIn: number;
  let xReference: 'left' | 'right' | 'center';
  let yReference: 'top' | 'bottom';

  if (mountSurface === 'door') {
    // Hardware goes on the corner OPPOSITE the hinge.
    if (hingeSide === 'left') {
      centerXIn = faceWidthIn - setbackXIn; // near the right edge
      xReference = 'right';
    } else {
      centerXIn = setbackXIn; // near the left edge
      xReference = 'left';
    }
    if (cabinetPosition === 'upper') {
      centerYIn = setbackYIn; // bottom corner
      yReference = 'bottom';
    } else {
      centerYIn = faceHeightIn - setbackYIn; // top corner
      yReference = 'top';
    }
  } else {
    // Drawer: horizontally centered.
    centerXIn = faceWidthIn / 2;
    xReference = 'center';
    if (input.drawerVertical === 'top-rail') {
      centerYIn = faceHeightIn - stileWidthIn / 2; // centered on the top rail
      yReference = 'top';
    } else if (input.drawerVertical === 'upper-third') {
      centerYIn = (2 / 3) * faceHeightIn;
      yReference = 'top';
    } else {
      centerYIn = faceHeightIn / 2; // dead center
      yReference = 'bottom';
    }
  }

  const drawerVertical: DrawerVertical =
    mountSurface === 'drawer' ? input.drawerVertical : 'center';

  // ---- Hole coordinates ----
  const rawHoles: Array<{ id: string; label: string; xIn: number; yIn: number }> = [];
  if (hardwareType === 'knob') {
    rawHoles.push({ id: 'A', label: 'Center hole', xIn: centerXIn, yIn: centerYIn });
  } else if (pullOrientation === 'vertical') {
    rawHoles.push({ id: 'A', label: 'Upper hole', xIn: centerXIn, yIn: centerYIn + ccIn / 2 });
    rawHoles.push({ id: 'B', label: 'Lower hole', xIn: centerXIn, yIn: centerYIn - ccIn / 2 });
  } else {
    rawHoles.push({ id: 'A', label: 'Left hole', xIn: centerXIn - ccIn / 2, yIn: centerYIn });
    rawHoles.push({ id: 'B', label: 'Right hole', xIn: centerXIn + ccIn / 2, yIn: centerYIn });
  }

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
    minHoleEdgeClearanceIn < minEdgeSetbackIn
  ) {
    pushCritical(
      `A hole sits only ${roundIn(minHoleEdgeClearanceIn)}" from an edge (min ${roundIn(
        minEdgeSetbackIn,
      )}"). Move it inward to avoid blowing out the edge.`,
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

  const pageFits = unit === 'metric' ? fitsA4Portrait : fitsLetterPortrait;
  if (!pageFits) {
    warnings.push(
      `The 1:1 template (${roundIn(templateWidthIn)}" × ${roundIn(
        templateHeightIn,
      )}") is larger than one ${unit === 'metric' ? 'A4' : 'US Letter'} sheet. Print in landscape or tile across two pages, then re-check the calibration box.`,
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
  if (mountSurface === 'door' && doorStyle === 'shaker') {
    notes.push(`On Shaker doors, center the hardware on the ${roundIn(stileWidthIn)}" stile for the cleanest look.`);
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
    screwSpec: SCREW_SPEC,
    warnings,
    criticalWarnings,
    notes,
  };
}

function roundIn(inches: number): string {
  return (Math.round(inches * 16) / 16).toString();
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
