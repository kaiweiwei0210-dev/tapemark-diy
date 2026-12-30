import { describe, it, expect } from 'vitest';
import { IN_TO_MM } from '../imperial';
import {
  calculateCabinetHardware,
  buildTemplateLayout,
  formatDualLength,
  CC_PRESETS_IMPERIAL_IN,
  CC_PRESETS_METRIC_MM,
  BORE_PRESETS,
  SCREW_SPEC,
  type CabinetHardwareInput,
} from '../cabinetHardware';

const BASE_DOOR_PULL: CabinetHardwareInput = {
  unit: 'imperial',
  mountSurface: 'door',
  hardwareType: 'pull',
  ccIn: 3,
  boreDiameterIn: 0.1875,
  faceWidthIn: 15,
  faceHeightIn: 30,
  doorStyle: 'slab',
  cabinetPosition: 'upper',
  hingeSide: 'left',
  stileWidthIn: 2.25,
  setbackXIn: 2.5,
  setbackYIn: 3,
  pullOrientation: 'vertical',
  drawerVertical: 'center',
  minEdgeSetbackIn: 0.5,
};

describe('Tool #4: Cabinet Hardware Drilling Template — geometry', () => {
  it('places a vertical door pull with the two holes exactly CC apart (setback = to nearest hole)', () => {
    const res = calculateCabinetHardware(BASE_DOOR_PULL);
    expect(res.holes.length).toBe(2);
    // Hinge left → hardware near right edge: 15 - 2.5 = 12.5
    expect(res.centerXIn).toBeCloseTo(12.5, 6);
    expect(res.xReference).toBe('right');
    expect(res.yReference).toBe('bottom');
    // Upper cabinet → bottom corner. Nearest (lower) hole sits setbackY=3 from the bottom;
    // the pull extends inward by CC=3 to the upper hole at 6. Center = 4.5.
    expect(res.holes[1].yIn).toBeCloseTo(3, 6); // lower = nearest hole
    expect(res.holes[0].yIn).toBeCloseTo(6, 6); // upper = far hole
    expect(res.centerYIn).toBeCloseTo(4.5, 6);
    expect(res.spanIn).toBeCloseTo(3, 6); // span == CC exactly
    expect(res.screwSpec).toBe(SCREW_SPEC);
  });

  it('drops a knob to a single center hole with zero span', () => {
    const res = calculateCabinetHardware({ ...BASE_DOOR_PULL, hardwareType: 'knob' });
    expect(res.holes.length).toBe(1);
    expect(res.spanIn).toBe(0);
    expect(res.holes[0].xIn).toBeCloseTo(12.5, 6);
    expect(res.holes[0].yIn).toBeCloseTo(3, 6);
  });

  it('respects the CC trap: 3 inch and 96 mm are NOT the same span', () => {
    const inchPull = calculateCabinetHardware({ ...BASE_DOOR_PULL, ccIn: 3 });
    const mmPull = calculateCabinetHardware({ ...BASE_DOOR_PULL, unit: 'metric', ccIn: 96 / IN_TO_MM });
    expect(inchPull.spanIn).toBeCloseTo(3, 6);
    expect(mmPull.spanIn).toBeCloseTo(96 / IN_TO_MM, 6); // ~3.7795"
    expect(Math.abs(inchPull.spanIn - mmPull.spanIn)).toBeGreaterThan(0.75);
    // 3" = 76.2 mm, which is far from the 96 mm euro standard.
    expect(CC_PRESETS_IMPERIAL_IN).toContain(3);
    expect(CC_PRESETS_METRIC_MM).toContain(96);
    expect(Math.abs(3 * IN_TO_MM - 96)).toBeGreaterThan(15);
  });

  it('flips the Y reference corner between upper and lower cabinets', () => {
    const upper = calculateCabinetHardware({ ...BASE_DOOR_PULL, cabinetPosition: 'upper' });
    const lower = calculateCabinetHardware({ ...BASE_DOOR_PULL, cabinetPosition: 'lower' });
    expect(upper.yReference).toBe('bottom');
    expect(upper.centerYIn).toBeCloseTo(4.5, 6); // nearest hole 3, far 6 → center 4.5
    expect(lower.yReference).toBe('top');
    expect(lower.centerYIn).toBeCloseTo(25.5, 6); // nearest hole 27 (30-3), far 24 → center 25.5
  });

  it('flips the X reference edge with the hinge side', () => {
    const hingeLeft = calculateCabinetHardware({ ...BASE_DOOR_PULL, hingeSide: 'left' });
    const hingeRight = calculateCabinetHardware({ ...BASE_DOOR_PULL, hingeSide: 'right' });
    expect(hingeLeft.xReference).toBe('right');
    expect(hingeLeft.centerXIn).toBeCloseTo(12.5, 6);
    expect(hingeRight.xReference).toBe('left');
    expect(hingeRight.centerXIn).toBeCloseTo(2.5, 6);
  });

  it('centers a drawer knob and a drawer pull horizontally', () => {
    const knob = calculateCabinetHardware({
      ...BASE_DOOR_PULL,
      mountSurface: 'drawer',
      hardwareType: 'knob',
      faceWidthIn: 24,
      faceHeightIn: 6,
      drawerVertical: 'center',
    });
    expect(knob.xReference).toBe('center');
    expect(knob.holes[0].xIn).toBeCloseTo(12, 6);
    expect(knob.holes[0].yIn).toBeCloseTo(3, 6);

    const pull = calculateCabinetHardware({
      ...BASE_DOOR_PULL,
      mountSurface: 'drawer',
      hardwareType: 'pull',
      ccIn: 5,
      faceWidthIn: 24,
      faceHeightIn: 6,
      drawerVertical: 'center',
    });
    expect(pull.pullOrientation).toBe('horizontal'); // drawer pulls forced horizontal
    expect(pull.holes[0].xIn).toBeCloseTo(9.5, 6);
    expect(pull.holes[1].xIn).toBeCloseTo(14.5, 6);
    expect(pull.spanIn).toBeCloseTo(5, 6);
  });

  it('positions a deep-drawer pull on the top rail', () => {
    const res = calculateCabinetHardware({
      ...BASE_DOOR_PULL,
      mountSurface: 'drawer',
      hardwareType: 'pull',
      ccIn: 5,
      faceWidthIn: 30,
      faceHeightIn: 11,
      stileWidthIn: 2.25,
      drawerVertical: 'top-rail',
    });
    expect(res.yReference).toBe('top');
    expect(res.centerYIn).toBeCloseTo(11 - 1.125, 6); // 9.875
  });
});

describe('Tool #4: boundary防呆 & placement warnings', () => {
  it('warns when a hole is closer to an edge than the minimum setback', () => {
    const res = calculateCabinetHardware({
      ...BASE_DOOR_PULL,
      hardwareType: 'knob',
      setbackXIn: 0.3,
      minEdgeSetbackIn: 0.5,
    });
    expect(res.minHoleEdgeClearanceIn).toBeCloseTo(0.3, 6);
    expect(res.warnings.some((w) => /from an edge/i.test(w))).toBe(true);
  });

  it('warns when a Shaker drawer pull lands on the recessed panel', () => {
    const res = calculateCabinetHardware({
      ...BASE_DOOR_PULL,
      mountSurface: 'drawer',
      hardwareType: 'pull',
      ccIn: 5,
      faceWidthIn: 24,
      faceHeightIn: 10,
      doorStyle: 'shaker',
      stileWidthIn: 2.25,
      drawerVertical: 'center',
    });
    expect(res.holes.some((h) => h.onShakerPanel)).toBe(true);
    expect(res.warnings.some((w) => /Shaker panel/i.test(w))).toBe(true);
  });

  it('does NOT warn when a Shaker knob is centered on the stile', () => {
    const res = calculateCabinetHardware({
      ...BASE_DOOR_PULL,
      hardwareType: 'knob',
      doorStyle: 'shaker',
      hingeSide: 'right',
      cabinetPosition: 'upper',
      stileWidthIn: 2.25,
      setbackXIn: 1.125, // centered on the stile
      setbackYIn: 1.125,
      minEdgeSetbackIn: 0.5,
    });
    expect(res.holes.some((h) => h.onShakerPanel)).toBe(false);
    expect(res.warnings.some((w) => /Shaker panel/i.test(w))).toBe(false);
  });

  it('clamps oversize face inputs and reports it', () => {
    const res = calculateCabinetHardware({ ...BASE_DOOR_PULL, faceWidthIn: 100, ccIn: 50 });
    expect(res.faceWidthIn).toBe(48);
    expect(res.ccIn).toBe(20);
    expect(res.warnings.some((w) => /48/.test(w))).toBe(true);
  });

  it('flags a template too large for a single sheet (18" appliance pull)', () => {
    const res = calculateCabinetHardware({
      ...BASE_DOOR_PULL,
      mountSurface: 'drawer',
      hardwareType: 'pull',
      ccIn: 18,
      faceWidthIn: 36,
      faceHeightIn: 8,
      drawerVertical: 'center',
    });
    expect(res.fitsLetterPortrait).toBe(false);
    expect(res.template.printOrientation).toBe('none');
    expect(res.template.tooLargeForSheet).toBe(true);
    expect(res.warnings.some((w) => /does not fit one/i.test(w))).toBe(true);
    expect(res.criticalWarnings.some((w) => /does not fit one/i.test(w))).toBe(true);
  });
});

describe('Tool #4: extreme-CC negative-clearance防呆 (REQ-004)', () => {
  it('reports "falls outside the face" — never a negative "-X from an edge" value', () => {
    const res = calculateCabinetHardware({
      ...BASE_DOOR_PULL,
      hardwareType: 'pull',
      pullOrientation: 'horizontal',
      ccIn: 20, // huge pull on a narrow door
      faceWidthIn: 12,
      setbackXIn: 1.5,
    });
    expect(res.holes.some((h) => h.offFace)).toBe(true);
    // The off-face message is present...
    expect(res.warnings.some((w) => /falls outside the face/i.test(w))).toBe(true);
    // ...and NO warning leaks a negative number like "-6\" from an edge".
    expect(res.warnings.every((w) => !/-\s?\d/.test(w))).toBe(true);
    expect(res.warnings.some((w) => /from an edge/i.test(w))).toBe(false);
  });

  it('exposes criticalWarnings as the severe placement subset, empty when placement is clean', () => {
    const clean = calculateCabinetHardware(BASE_DOOR_PULL);
    expect(clean.criticalWarnings.length).toBe(0);

    const offFace = calculateCabinetHardware({
      ...BASE_DOOR_PULL,
      hardwareType: 'pull',
      pullOrientation: 'horizontal',
      ccIn: 20,
      faceWidthIn: 12,
    });
    expect(offFace.criticalWarnings.some((w) => /falls outside the face/i.test(w))).toBe(true);
    // every critical warning is also in the full warnings list
    expect(offFace.criticalWarnings.every((w) => offFace.warnings.includes(w))).toBe(true);

    const tooClose = calculateCabinetHardware({
      ...BASE_DOOR_PULL,
      hardwareType: 'knob',
      setbackXIn: 0.3,
      minEdgeSetbackIn: 0.5,
    });
    expect(tooClose.criticalWarnings.some((w) => /from an edge/i.test(w))).toBe(true);
  });

  it('keeps a non-critical clamp notice out of criticalWarnings', () => {
    const res = calculateCabinetHardware({ ...BASE_DOOR_PULL, faceWidthIn: 100 });
    expect(res.warnings.some((w) => /48/.test(w))).toBe(true);
    expect(res.criticalWarnings.some((w) => /48/.test(w))).toBe(false);
  });
});

describe('Tool #4: A1 regression — standard built-in presets stay clean (REQ-004 round 2)', () => {
  it('Base Door Pull (Vertical) places both holes on the frame with no critical warning', () => {
    // The exact config the "Base Door Pull (Vertical)" preset applies.
    const res = calculateCabinetHardware({
      ...BASE_DOOR_PULL,
      hardwareType: 'pull',
      pullOrientation: 'vertical',
      doorStyle: 'shaker',
      cabinetPosition: 'lower',
      hingeSide: 'left',
      ccIn: 5,
      faceWidthIn: 15,
      faceHeightIn: 30,
      stileWidthIn: 2.25,
      setbackXIn: 1.125,
      setbackYIn: 2.5,
      minEdgeSetbackIn: 0.5,
    });
    expect(res.holes.every((h) => !h.offFace)).toBe(true);
    expect(res.yReference).toBe('top');
    // nearest (upper) hole 2.5 from top; far (lower) hole 7.5 from top
    expect(Math.min(...res.holes.map((h) => h.fromTopIn))).toBeCloseTo(2.5, 6);
    expect(res.criticalWarnings.length).toBe(0); // must NOT drill the top edge anymore
    expect(res.template.printOrientation).not.toBe('none');
  });

  it('all four preset configs produce zero critical warnings', () => {
    const presets: CabinetHardwareInput[] = [
      { ...BASE_DOOR_PULL, hardwareType: 'knob', doorStyle: 'slab', cabinetPosition: 'upper', hingeSide: 'left', faceWidthIn: 15, faceHeightIn: 30, setbackXIn: 2.5, setbackYIn: 2.5 },
      { ...BASE_DOOR_PULL, hardwareType: 'pull', pullOrientation: 'vertical', doorStyle: 'shaker', cabinetPosition: 'lower', ccIn: 5, faceWidthIn: 15, faceHeightIn: 30, stileWidthIn: 2.25, setbackXIn: 1.125, setbackYIn: 2.5 },
      { ...BASE_DOOR_PULL, mountSurface: 'drawer', hardwareType: 'pull', doorStyle: 'slab', drawerVertical: 'center', ccIn: 5, faceWidthIn: 24, faceHeightIn: 6 },
      { ...BASE_DOOR_PULL, mountSurface: 'drawer', hardwareType: 'pull', doorStyle: 'shaker', drawerVertical: 'top-rail', ccIn: 3, faceWidthIn: 24, faceHeightIn: 11, stileWidthIn: 2.25 },
    ];
    for (const p of presets) {
      expect(calculateCabinetHardware(p).criticalWarnings.length).toBe(0);
    }
  });
});

describe('Tool #4: per-hole reference offsets & drawer positions', () => {
  it('reports consistent from-each-edge offsets that sum to the face dimensions', () => {
    const res = calculateCabinetHardware(BASE_DOOR_PULL);
    for (const h of res.holes) {
      expect(h.fromLeftIn + h.fromRightIn).toBeCloseTo(res.faceWidthIn, 6);
      expect(h.fromBottomIn + h.fromTopIn).toBeCloseTo(res.faceHeightIn, 6);
    }
  });

  it('places an upper-third drawer pull at 2/3 height', () => {
    const res = calculateCabinetHardware({
      ...BASE_DOOR_PULL,
      mountSurface: 'drawer',
      hardwareType: 'pull',
      ccIn: 4,
      faceWidthIn: 24,
      faceHeightIn: 9,
      drawerVertical: 'upper-third',
    });
    expect(res.holes[0].yIn).toBeCloseTo(6, 6); // 2/3 * 9
    expect(res.yReference).toBe('top');
  });

  it('clamps a setback beyond the face and warns (non-critical)', () => {
    const res = calculateCabinetHardware({
      ...BASE_DOOR_PULL,
      hardwareType: 'knob',
      faceWidthIn: 12,
      setbackXIn: 99,
    });
    expect(res.setbackXIn).toBeLessThanOrEqual(12);
    expect(res.warnings.some((w) => /setback adjusted/i.test(w))).toBe(true);
  });

  it('exposes the standard bore presets and screw spec', () => {
    expect(BORE_PRESETS.map((b) => b.diameterIn)).toEqual([0.1875, 0.21875]);
    expect(SCREW_SPEC).toBe('#8-32 UNC');
  });
});

describe('Tool #4: 1:1 template layout geometry (REQ-004 C4)', () => {
  it('positions holes inside the template region and exposes guides + CC dimension', () => {
    const res = calculateCabinetHardware(BASE_DOOR_PULL);
    const t = res.template;
    expect(t.holes.length).toBe(2);
    for (const h of t.holes) {
      expect(h.xIn).toBeGreaterThanOrEqual(0);
      expect(h.xIn).toBeLessThanOrEqual(t.regionWidthIn);
      expect(h.yIn).toBeGreaterThanOrEqual(0);
      expect(h.yIn).toBeLessThanOrEqual(t.regionHeightIn);
    }
    // vertical pull → the two template holes are CC apart vertically
    expect(t.ccDimension).not.toBeNull();
    expect(Math.abs(t.ccDimension!.y1In - t.ccDimension!.y2In)).toBeCloseTo(res.spanIn, 6);
    // calibration column sits left of the region (no overlap, no top band)
    expect(t.regionOffsetXIn).toBeGreaterThan(t.calibrationBoxIn);
    expect(t.calibrationBoxIn).toBeCloseTo(1, 6); // imperial 1"
  });

  it('uses a 50 mm calibration box and A4 fit in metric', () => {
    const res = calculateCabinetHardware({ ...BASE_DOOR_PULL, unit: 'metric', ccIn: 128 / IN_TO_MM });
    expect(res.template.calibrationBoxIn).toBeCloseTo(50 / IN_TO_MM, 6);
    expect(res.template.printOrientation).not.toBe('none');
  });

  it('flags portrait fit for a normal pull and none for an 18" appliance pull', () => {
    const normal = calculateCabinetHardware(BASE_DOOR_PULL);
    expect(normal.template.printOrientation).toBe('portrait');
    const appliance = calculateCabinetHardware({
      ...BASE_DOOR_PULL,
      mountSurface: 'drawer',
      hardwareType: 'pull',
      ccIn: 18,
      faceWidthIn: 36,
      faceHeightIn: 8,
      drawerVertical: 'center',
    });
    expect(appliance.template.tooLargeForSheet).toBe(true);
  });

  it('buildTemplateLayout is a pure function of its params', () => {
    const res = calculateCabinetHardware(BASE_DOOR_PULL);
    const again = buildTemplateLayout({
      unit: res.unit,
      mountSurface: res.mountSurface,
      hardwareType: res.hardwareType,
      xReference: res.xReference,
      yReference: res.yReference,
      faceWidthIn: res.faceWidthIn,
      templateWidthIn: res.templateWidthIn,
      templateHeightIn: res.templateHeightIn,
      holes: res.holes,
    });
    expect(again).toEqual(res.template);
  });
});

describe('Tool #4: dual inch / mm coordinate formatting (CC trap-safe)', () => {
  it('shows both units with the selected system first and keeps them distinct', () => {
    expect(formatDualLength(3, 'imperial')).toBe('3" / 76.2 mm');
    expect(formatDualLength(96 / IN_TO_MM, 'metric')).toMatch(/^96\.0 mm \//);
    expect(formatDualLength(2.5, 'imperial')).toBe('2 1/2" / 63.5 mm');
  });

  it('handles zero, exact-inch, simplest fraction and negative inputs', () => {
    expect(formatDualLength(0, 'imperial')).toBe('0" / 0.0 mm');
    expect(formatDualLength(1, 'imperial')).toBe('1" / 25.4 mm');
    expect(formatDualLength(0.25, 'imperial')).toBe('1/4" / 6.4 mm'); // 0.25*25.4=6.35→6.4
    expect(formatDualLength(-0.5, 'imperial')).toBe('-1/2" / -12.7 mm');
  });
});
