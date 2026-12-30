import { describe, it, expect } from 'vitest';
import { IN_TO_MM } from '../imperial';
import {
  calculateCabinetHardware,
  buildTemplateLayout,
  formatDualLength,
  holeReferenceX,
  holeReferenceY,
  holeCenterSide,
  CC_PRESETS_IMPERIAL_IN,
  CC_PRESETS_METRIC_MM,
  BORE_PRESETS,
  SCREW_SPEC,
  type CabinetHardwareInput,
} from '../cabinetHardware';

const round4 = (n: number): number => Math.round(n * 10000) / 10000;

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
    // Oversize is a plain warning, NOT a drilling CRITICAL (REQ-004 P5 — the red "DO NOT DRILL"
    // band is reserved for holes placed somewhere unsafe, never for a page-size overflow).
    expect(res.warnings.some((w) => /larger than one/i.test(w))).toBe(true);
    expect(res.criticalWarnings.some((w) => /larger than one|does not fit/i.test(w))).toBe(false);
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

  it('a NaN dimension is clamped to a finite value AND warned about', () => {
    const res = calculateCabinetHardware({ ...BASE_DOOR_PULL, ccIn: NaN });
    expect(Number.isFinite(res.ccIn)).toBe(true);
    expect(res.warnings.some((w) => /center-to-center was not a valid number/i.test(w))).toBe(true);
    // and the resulting holes are still real numbers (no NaN leaking into the template)
    expect(res.template.holes.every((h) => Number.isFinite(h.xIn) && Number.isFinite(h.yIn))).toBe(true);
  });
});

describe('Tool #4: 1:1 template layout geometry — EXACT values (REQ-004 C4 / C-test-1)', () => {
  // These assert precise numbers so a Y-flip, X-mirror, hole collapse, guide reset, pad change,
  // bad height formula or wrong calibration-column width is caught (QA mutation review).
  it('door vertical pull: side calibration, exact region/guide/hole coords', () => {
    const t = calculateCabinetHardware(BASE_DOOR_PULL).template;
    expect(t.calibrationPlacement).toBe('side');
    expect(t.regionWidthIn).toBeCloseTo(3.5, 6);
    expect(t.regionHeightIn).toBeCloseTo(7, 6);
    expect(t.svgWidthIn).toBeCloseTo(4.85, 6); // tplW 3.5 + side column (1 + 0.35)
    expect(t.svgHeightIn).toBeCloseTo(7, 6); // no top band, no critical band
    expect(t.regionOffsetXIn).toBeCloseTo(1.35, 6);
    expect(t.regionOffsetYIn).toBeCloseTo(0, 6);
    expect(t.verticalGuide).toEqual({ kind: 'edge', xIn: 3 });
    expect(t.horizontalGuideYIn).toBeCloseTo(6.5, 6);
    expect(t.calibrationBoxIn).toBeCloseTo(1, 6);
    // Upper hole at region-top (y small), lower hole 3" (=CC) below it — NOT flipped/mirrored.
    expect(t.holes.map((h) => [h.id, round4(h.xIn), round4(h.yIn)])).toEqual([
      ['A', 0.5, 0.5],
      ['B', 0.5, 3.5],
    ]);
    expect(t.criticalLines).toEqual([]);
    expect(t.criticalBandHeightIn).toBe(0);
  });

  it('drawer centered pull: TOP calibration band keeps it portrait, exact coords', () => {
    const t = calculateCabinetHardware({
      ...BASE_DOOR_PULL, mountSurface: 'drawer', ccIn: 5, faceWidthIn: 24, faceHeightIn: 6, drawerVertical: 'center',
    }).template;
    expect(t.calibrationPlacement).toBe('top');
    expect(t.svgWidthIn).toBeCloseTo(6, 6); // tplW (5 + 1) with box fitting under it
    expect(t.svgHeightIn).toBeCloseTo(5.87, 6); // tplH 4 + top band 1.87
    expect(t.regionOffsetXIn).toBeCloseTo(0, 6);
    expect(t.regionOffsetYIn).toBeCloseTo(1.87, 6);
    expect(t.verticalGuide).toEqual({ kind: 'centerline', xIn: 3 });
    // two holes 5" apart, NOT collapsed to one point
    expect(t.holes.map((h) => round4(h.xIn))).toEqual([0.5, 5.5]);
    expect(t.holes.every((h) => round4(h.yIn) === 0.5)).toBe(true);
    expect(t.printOrientation).toBe('portrait');
  });

  it('metric drawer centered pull stays portrait (top band, 50 mm box) — escalation #2', () => {
    const t = calculateCabinetHardware({
      ...BASE_DOOR_PULL, unit: 'metric', mountSurface: 'drawer', ccIn: 128 / IN_TO_MM,
      faceWidthIn: 24, faceHeightIn: 6, drawerVertical: 'center',
    }).template;
    expect(t.calibrationBoxIn).toBeCloseTo(50 / IN_TO_MM, 6);
    expect(t.calibrationPlacement).toBe('top');
    expect(t.printOrientation).toBe('portrait');
    expect(round4(t.svgWidthIn)).toBeCloseTo(6.0394, 3);
  });

  it('honest fit: 18" appliance pull is none; a critical error embeds a red band', () => {
    const appliance = calculateCabinetHardware({
      ...BASE_DOOR_PULL, mountSurface: 'drawer', ccIn: 18, faceWidthIn: 36, faceHeightIn: 8, drawerVertical: 'center',
    }).template;
    expect(appliance.printOrientation).toBe('none');
    expect(appliance.tooLargeForSheet).toBe(true);

    // A placement error contributes an in-SVG critical band (heading + ≥1 wrapped line).
    const edgeErr = calculateCabinetHardware({ ...BASE_DOOR_PULL, setbackXIn: 0.3 }).template;
    expect(edgeErr.criticalLines.length).toBeGreaterThanOrEqual(2);
    expect(edgeErr.criticalLines[0]).toMatch(/DO NOT DRILL/);
    expect(edgeErr.criticalBandHeightIn).toBeGreaterThan(0);
  });

  it('landscape branch: a pull too tall for portrait but fitting sideways reports landscape', () => {
    // Wide horizontal drawer pull: short height, width needs the long page edge.
    const t = calculateCabinetHardware({
      ...BASE_DOOR_PULL, mountSurface: 'drawer', ccIn: 8, faceWidthIn: 30, faceHeightIn: 6, drawerVertical: 'center',
    }).template;
    // svg width ~9.35 exceeds portrait 7.6 but fits landscape 10.1
    expect(t.fitsPortrait).toBe(false);
    expect(t.fitsLandscape).toBe(true);
    expect(t.printOrientation).toBe('landscape');
  });

  it('buildTemplateLayout is pure AND its output changes when a param changes (not tautological)', () => {
    const res = calculateCabinetHardware(BASE_DOOR_PULL);
    const params = {
      unit: res.unit, xReference: res.xReference, yReference: res.yReference,
      faceWidthIn: res.faceWidthIn, templateWidthIn: res.templateWidthIn,
      templateHeightIn: res.templateHeightIn, holes: res.holes, criticalWarnings: res.criticalWarnings,
    };
    expect(buildTemplateLayout(params)).toEqual(res.template);
    // Flipping the Y reference must move the holes — proves assertions aren't self-comparing.
    const flipped = buildTemplateLayout({ ...params, yReference: res.yReference === 'top' ? 'bottom' : 'top' });
    expect(flipped.holes[0].yIn).not.toBeCloseTo(res.template.holes[0].yIn, 4);
  });
});

describe('Tool #4: A3 reference-corner offset logic (C-test-2 regression)', () => {
  it('door hole: distance is from the near (reference) edge, not the far edge', () => {
    const res = calculateCabinetHardware(BASE_DOOR_PULL); // hinge left → xRef right, upper → yRef bottom
    expect(res.xReference).toBe('right');
    expect(res.yReference).toBe('bottom');
    const upper = res.holes.find((h) => h.id === 'A')!;
    // from the RIGHT edge = fromRightIn (2.5), NOT fromLeftIn (12.5)
    expect(holeReferenceX(res, upper)).toBeCloseTo(upper.fromRightIn, 6);
    expect(holeReferenceX(res, upper)).toBeCloseTo(2.5, 6);
    expect(holeReferenceX(res, upper)).not.toBeCloseTo(upper.fromLeftIn, 6);
    // from the BOTTOM edge = fromBottomIn (6), NOT fromTopIn
    expect(holeReferenceY(res, upper)).toBeCloseTo(6, 6);
    expect(holeCenterSide(res, upper)).toBe('');
  });

  it('centered drawer: distance from centerline with L/R side', () => {
    const res = calculateCabinetHardware({
      ...BASE_DOOR_PULL, mountSurface: 'drawer', ccIn: 5, faceWidthIn: 24, drawerVertical: 'center',
    });
    const [a, b] = res.holes;
    expect(holeReferenceX(res, a)).toBeCloseTo(2.5, 6); // |9.5 - 12|
    expect(holeCenterSide(res, a)).toBe('L');
    expect(holeReferenceX(res, b)).toBeCloseTo(2.5, 6);
    expect(holeCenterSide(res, b)).toBe('R');
  });

  it('off-face hole returns null (shown as "outside face", never negative)', () => {
    const res = calculateCabinetHardware({
      ...BASE_DOOR_PULL, pullOrientation: 'horizontal', ccIn: 18, faceWidthIn: 15,
    });
    const off = res.holes.find((h) => h.offFace)!;
    expect(off).toBeDefined();
    expect(holeReferenceX(res, off)).toBeNull();
    expect(holeReferenceY(res, off)).toBeNull();
    expect(holeCenterSide(res, off)).toBe('');
  });
});

describe('Tool #4: mutation-resistant regression net (REQ-004 QA3-9)', () => {
  const holeTriples = (t: { holes: Array<{ id: string; xIn: number; yIn: number }> }) =>
    t.holes.map((h) => [h.id, round4(h.xIn), round4(h.yIn)]);

  it('lower cabinet + right hinge: left-X / top-Y references (catches X-mirror AND Y-flip)', () => {
    // base cabinet → yReference top; right hinge → xReference left. Both non-default branches.
    const res = calculateCabinetHardware({
      ...BASE_DOOR_PULL, cabinetPosition: 'base', hingeSide: 'right', ccIn: 3,
      setbackXIn: 2.5, setbackYIn: 3,
    });
    expect(res.xReference).toBe('left');
    expect(res.yReference).toBe('top');
    const t = res.template;
    // localX = pad + fromLeft = 0.5 + 2.5 = 3 (an X-mirror would give 0.5, not 3).
    // localY = pad + fromTop: A(fromTop 3)→3.5, B(fromTop 6)→6.5 (a Y-flip makes B 0.5, not 6.5).
    expect(holeTriples(t)).toEqual([
      ['A', 3, 3.5],
      ['B', 3, 6.5],
    ]);
    expect(t.verticalGuide).toEqual({ kind: 'edge', xIn: 0.5 }); // left edge, not right
    expect(t.horizontalGuideYIn).toBeCloseTo(0.5, 6); // top reference line near the top
    expect(t.svgWidthIn).toBeCloseTo(4.85, 6);
    expect(t.svgHeightIn).toBeCloseTo(7, 6);
  });

  it('metric door pull: exact hole coords + 50 mm box (catches a 0.5" metric x-offset)', () => {
    const res = calculateCabinetHardware({ ...BASE_DOOR_PULL, unit: 'metric', ccIn: 96 / IN_TO_MM });
    const t = res.template;
    expect(t.calibrationBoxIn).toBeCloseTo(50 / IN_TO_MM, 6);
    // right/bottom references: A at the corner (0.5,0.5), B one CC (96 mm = 3.7795") up.
    expect(holeTriples(t)).toEqual([
      ['A', 0.5, 0.5],
      ['B', 0.5, 4.2795],
    ]);
    expect(t.svgHeightIn).toBeCloseTo(7.7795276, 5);
  });

  it('knob template: single hole at the corner inset (catches knob coord mutations)', () => {
    const t = calculateCabinetHardware({
      ...BASE_DOOR_PULL, hardwareType: 'knob', setbackXIn: 2, setbackYIn: 2,
    }).template;
    expect(t.calibrationPlacement).toBe('top');
    expect(holeTriples(t)).toEqual([['A', 0.5, 0.5]]);
    expect(t.verticalGuide).toEqual({ kind: 'edge', xIn: 2.5 });
    expect(t.svgHeightIn).toBeCloseTo(4.87, 6);
  });

  it('critical band pushes the region down and grows svgHeight (catches band mutations)', () => {
    const t = calculateCabinetHardware({
      ...BASE_DOOR_PULL, hardwareType: 'knob', doorStyle: 'shaker', setbackXIn: 5, setbackYIn: 5,
    }).template;
    expect(t.criticalLines.length).toBe(3);
    expect(t.criticalLines[0]).toBe('⚠ DO NOT DRILL until fixed:');
    expect(t.criticalBandHeightIn).toBeCloseTo(0.65625, 5);
    // region is offset by the critical band + the top calibration band…
    expect(t.regionOffsetYIn).toBeCloseTo(2.52625, 5);
    // …and svgHeight = template height (6) + that offset, so the band is NOT drawn over the holes.
    expect(t.svgHeightIn).toBeCloseTo(8.52625, 5);
  });

  it('honest fit boundary — US Letter: 9.15" portrait, 9.2" none (catches allowance drift)', () => {
    const portrait = calculateCabinetHardware({ ...BASE_DOOR_PULL, ccIn: 5, setbackYIn: 3.15 }).template;
    expect(portrait.svgHeightIn).toBeCloseTo(9.15, 6);
    expect(portrait.printOrientation).toBe('portrait');
    const none = calculateCabinetHardware({ ...BASE_DOOR_PULL, ccIn: 5, setbackYIn: 3.2 }).template;
    expect(none.svgHeightIn).toBeCloseTo(9.2, 6);
    expect(none.printOrientation).toBe('none');
  });

  it('honest fit boundary — A4: 9.64" portrait, 9.84" none (metric, catches A4 allowance drift)', () => {
    const portrait = calculateCabinetHardware({
      ...BASE_DOOR_PULL, unit: 'metric', ccIn: 128 / IN_TO_MM, setbackYIn: 3.6,
    }).template;
    expect(portrait.printOrientation).toBe('portrait');
    const none = calculateCabinetHardware({
      ...BASE_DOOR_PULL, unit: 'metric', ccIn: 128 / IN_TO_MM, setbackYIn: 3.8,
    }).template;
    expect(none.printOrientation).toBe('none');
  });
});

describe('Tool #4: REQ-005 regression net additions (QA3-9 remaining holes)', () => {
  const holeTriples = (t: { holes: Array<{ id: string; xIn: number; yIn: number }> }) =>
    t.holes.map((h) => [h.id, round4(h.xIn), round4(h.yIn)]);

  // ① Drawer top-rail / upper-third: exact template.holes + horizontalGuideYIn (top-ref drawer
  //    branch — a Y-flip or a dropped stile-centering would move these; previously only centerYIn
  //    was asserted, so the local template coords were unguarded).
  it('drawer top-rail pull: exact template holes, top guide, centerline (catches top-rail Y)', () => {
    const t = calculateCabinetHardware({
      ...BASE_DOOR_PULL, mountSurface: 'drawer', hardwareType: 'pull', ccIn: 5,
      faceWidthIn: 30, faceHeightIn: 11, stileWidthIn: 2.25, drawerVertical: 'top-rail',
    }).template;
    // rowY = 11 - 2.25/2 = 9.875 → fromTop 1.125 → localY = pad(0.5) + 1.125 = 1.625.
    // centered: localX = xIn - 15 + tplW/2(3): holes at 12.5 / 17.5 → 0.5 / 5.5.
    expect(holeTriples(t)).toEqual([
      ['A', 0.5, 1.625],
      ['B', 5.5, 1.625],
    ]);
    expect(t.horizontalGuideYIn).toBeCloseTo(0.5, 6); // top reference line
    expect(t.verticalGuide).toEqual({ kind: 'centerline', xIn: 3 });
  });

  it('drawer upper-third pull: exact template holes + top guide (catches 2/3-height Y mutation)', () => {
    const t = calculateCabinetHardware({
      ...BASE_DOOR_PULL, mountSurface: 'drawer', hardwareType: 'pull', ccIn: 4,
      faceWidthIn: 24, faceHeightIn: 9, drawerVertical: 'upper-third',
    }).template;
    // rowY = 2/3*9 = 6 → fromTop 3 → localY = 0.5 + 3 = 3.5. localX: holes 10/14 → 0.5/4.5.
    expect(holeTriples(t)).toEqual([
      ['A', 0.5, 3.5],
      ['B', 4.5, 3.5],
    ]);
    expect(t.horizontalGuideYIn).toBeCloseTo(0.5, 6);
    expect(t.verticalGuide).toEqual({ kind: 'centerline', xIn: 2.5 });
  });

  // ② Metric + LEFT/TOP reference door pull: exact face holes + holeReferenceX/Y. The existing
  //    metric case used right/bottom refs; this covers the left-X (right hinge) AND top-Y (base
  //    cabinet) branches together in metric, where a 0.5" x-offset or an edge-swap stays green.
  it('metric door pull, left + top reference: exact holes & reference offsets', () => {
    const res = calculateCabinetHardware({
      ...BASE_DOOR_PULL, unit: 'metric', hingeSide: 'right', cabinetPosition: 'lower',
      ccIn: 96 / IN_TO_MM, setbackXIn: 2.5, setbackYIn: 3,
    });
    expect(res.xReference).toBe('left');
    expect(res.yReference).toBe('top');
    const cc = 96 / IN_TO_MM; // 3.7795…
    // left ref: both holes x = setbackX = 2.5. top ref (base): near hole 3 from top (y = 30-3 = 27),
    // far hole one CC further in (y = 27 - cc).
    expect(res.holes.map((h) => [round4(h.xIn), round4(h.yIn)])).toEqual([
      [2.5, 27],
      [2.5, round4(27 - cc)],
    ]);
    // holeReferenceX is measured from the LEFT edge (2.5), never the right edge (12.5).
    for (const h of res.holes) {
      expect(holeReferenceX(res, h)).toBeCloseTo(2.5, 6);
      expect(holeReferenceX(res, h)).not.toBeCloseTo(h.fromRightIn, 6);
    }
    // holeReferenceY is from the TOP edge: A = 3, B = 3 + cc.
    expect(holeReferenceY(res, res.holes[0])).toBeCloseTo(3, 6);
    expect(holeReferenceY(res, res.holes[1])).toBeCloseTo(3 + cc, 6);
  });

  // ③ Vertical door pull (SIDE calibration layout) WITH a red band. The existing band test uses a
  //    knob (TOP placement); this exercises the side-placement regionOffsetYIn/svgHeightIn branch,
  //    plus two distinct warning cases (single wrapped critical; and two simultaneous criticals).
  it('side-layout vertical door pull + red band: exact region offset & svg height', () => {
    const t = calculateCabinetHardware({
      ...BASE_DOOR_PULL, ccIn: 3, setbackXIn: 0.3, minEdgeSetbackIn: 0.5,
    }).template;
    expect(t.calibrationPlacement).toBe('side');
    expect(t.criticalLines[0]).toBe('⚠ DO NOT DRILL until fixed:');
    // One critical (too-close) → exactly ONE bullet; wrapped continuation lines are NOT re-bulleted.
    expect(t.criticalLines.filter((l) => l.startsWith('\u2022 ')).length).toBe(1);
    expect(t.criticalBandHeightIn).toBeCloseTo(0.8125, 6);
    // SIDE layout: region pushed down by the band only (no top calibration band)…
    expect(t.regionOffsetYIn).toBeCloseTo(0.8125, 6);
    // …and svgHeight = band + template height (7) since tplH dominates the side column.
    expect(t.svgHeightIn).toBeCloseTo(7.8125, 6);
  });

  it('two simultaneous criticals (off-face + Shaker panel) both reach the red band', () => {
    const res = calculateCabinetHardware({
      ...BASE_DOOR_PULL, doorStyle: 'shaker', faceWidthIn: 15, faceHeightIn: 10,
      stileWidthIn: 2.25, ccIn: 9, setbackXIn: 5, setbackYIn: 3, minEdgeSetbackIn: 0.5,
    });
    expect(res.criticalWarnings.length).toBe(2);
    expect(res.criticalWarnings.some((w) => /outside the face/i.test(w))).toBe(true);
    expect(res.criticalWarnings.some((w) => /Shaker panel/i.test(w))).toBe(true);
    const lines = res.template.criticalLines;
    expect(lines[0]).toBe('⚠ DO NOT DRILL until fixed:');
    // Both warnings are represented by their own bullet in the band.
    expect(lines.filter((l) => l.startsWith('\u2022 ')).length).toBe(2);
    expect(lines.join(' ')).toMatch(/outside the face/i);
    expect(lines.join(' ')).toMatch(/Shaker panel/i);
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
    // rounds inches to the nearest 1/16 and mm to 0.1: 2.53" → 2 1/2" (40.48→40/16) & 64.3 mm
    expect(formatDualLength(2.53, 'imperial')).toBe('2 1/2" / 64.3 mm');
    // rounds UP across a sixteenth: 2.54" → 40.64→41/16 = 2 9/16" & 64.5 mm (QA3 ⑤).
    expect(formatDualLength(2.54, 'imperial')).toBe('2 9/16" / 64.5 mm');
  });
});
