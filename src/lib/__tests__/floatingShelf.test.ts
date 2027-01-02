import { describe, it, expect } from 'vitest';
import { IN_TO_MM } from '../imperial';
import {
  calculateFloatingShelf,
  shelvesFromSpacing,
  formatDual,
  EDGE_SAFETY_IN,
  DEFAULT_STUD_FACE_WIDTH_IN,
  type FloatingShelfInput,
  type ShelfInput,
} from '../floatingShelf';

const r4 = (n: number): number => Math.round(n * 10000) / 10000;

const SHELF = (over: Partial<ShelfInput> = {}): ShelfInput => ({
  lengthIn: 48,
  depthIn: 10,
  thicknessIn: 2,
  bottomHeightIn: 50,
  placement: 'centered',
  bracketCount: 2,
  ...over,
});

const BASE: FloatingShelfInput = {
  unit: 'imperial',
  wallWidthIn: 96,
  studSpacingIn: 16,
  firstStudXIn: 16,
  firstStudMeasured: true,
  studFaceWidthIn: 1.5,
  bracketMode: 'snap-to-stud',
  bracketInsetIn: 3,
  bracketHoleOffsetsIn: [0],
  vHoleSpacingIn: 3,
  minEdgeDistanceIn: 2,
  shelves: [SHELF()],
};

const input = (over: Partial<FloatingShelfInput> = {}): FloatingShelfInput => ({ ...BASE, ...over });

describe('stud centers (spec §2.3)', () => {
  it('are a strict arithmetic series at the OC spacing, offset from the measured first stud', () => {
    const res = calculateFloatingShelf(input());
    const c = res.studCentersIn;
    expect(c.length).toBeGreaterThan(3);
    for (let i = 1; i < c.length; i++) expect(r4(c[i] - c[i - 1])).toBe(16);
    // every center is firstStudX + k*OC
    for (const x of c) expect(Math.abs(r4((x - 16) % 16))).toBe(0);
    expect(c).toContain(16);
    expect(c).toContain(32);
    expect(c).toContain(48);
  });

  it('respects a non-trivial measured first-stud offset', () => {
    const res = calculateFloatingShelf(input({ firstStudXIn: 9.5, studSpacingIn: 24 }));
    for (let i = 1; i < res.studCentersIn.length; i++) {
      expect(r4(res.studCentersIn[i] - res.studCentersIn[i - 1])).toBe(24);
    }
    expect(res.studCentersIn).toContain(9.5);
    expect(res.studCentersIn).toContain(33.5);
  });
});

describe('shelf X span (spec §2.4)', () => {
  it('centers on the wall', () => {
    const res = calculateFloatingShelf(input());
    expect(r4(res.shelves[0].leftIn)).toBe(24); // 96/2 - 48/2
    expect(r4(res.shelves[0].rightIn)).toBe(72);
  });

  it('self-centers on the shelf length when wall width is unknown (0)', () => {
    const res = calculateFloatingShelf(input({ wallWidthIn: 0, shelves: [SHELF({ lengthIn: 30 })] }));
    expect(r4(res.shelves[0].leftIn)).toBe(0);
    expect(r4(res.shelves[0].rightIn)).toBe(30);
  });

  it('honors left-offset placement', () => {
    const res = calculateFloatingShelf(
      input({ shelves: [SHELF({ placement: 'left-offset', leftMarginIn: 12, lengthIn: 36 })] }),
    );
    expect(r4(res.shelves[0].leftIn)).toBe(12);
    expect(r4(res.shelves[0].rightIn)).toBe(48);
  });
});

describe('vertical coordinates (spec §2.4)', () => {
  it('places the bracket line at bottom + thickness/2 and splits the two holes by vHoleSpacing', () => {
    const res = calculateFloatingShelf(input());
    const sh = res.shelves[0];
    expect(r4(sh.yBottomIn)).toBe(50);
    expect(r4(sh.yBracketLineIn)).toBe(51); // 50 + 2/2
    const ys = sh.brackets[0].holes.map((h) => r4(h.yIn)).sort((a, b) => a - b);
    expect(ys).toEqual([49.5, 52.5]); // 51 ± 3/2
    const top = sh.brackets[0].holes.find((h) => h.id.endsWith('-T'))!;
    const bot = sh.brackets[0].holes.find((h) => h.id.endsWith('-B'))!;
    expect(top.yIn).toBeGreaterThan(bot.yIn);
  });

  it('honors an explicit bracketYOffsetIn', () => {
    const res = calculateFloatingShelf(input({ bracketYOffsetIn: 0.75 }));
    expect(r4(res.shelves[0].yBracketLineIn)).toBe(50.75);
  });
});

describe('hit window (spec §2.3: ±0.5")', () => {
  it('exposes the documented 0.5" half-window from the 1.5" face and 0.25" edge safety', () => {
    expect(EDGE_SAFETY_IN).toBe(0.25);
    expect(DEFAULT_STUD_FACE_WIDTH_IN / 2 - EDGE_SAFETY_IN).toBe(0.5);
  });

  // single manual bracket at a chosen X via left-offset + bracketCount 1
  const holeAtCenter = (centerX: number, over: Partial<FloatingShelfInput> = {}) => {
    const leftMarginIn = centerX - 3; // length 6, N=1 → center = left + 3
    const res = calculateFloatingShelf(
      input({
        bracketMode: 'manual-even',
        minEdgeDistanceIn: 1,
        bracketInsetIn: 1,
        shelves: [SHELF({ placement: 'left-offset', leftMarginIn, lengthIn: 6, bracketCount: 1, bottomHeightIn: 50 })],
        ...over,
      }),
    );
    return res.shelves[0].brackets[0].holes[0];
  };

  it('counts a hole exactly on a stud center as a stud hit (lag)', () => {
    const h = holeAtCenter(32);
    expect(h.isHitStud).toBe(true);
    expect(h.fastener).toBe('lag');
    expect(h.nearestStudXIn).toBe(32);
  });

  it('counts a hole exactly 0.5" off the center as a hit (inclusive boundary)', () => {
    expect(holeAtCenter(32.5).isHitStud).toBe(true);
    expect(holeAtCenter(31.5).isHitStud).toBe(true);
  });

  it('counts a hole 0.6" off as a miss (anchor)', () => {
    const h = holeAtCenter(32.6);
    expect(h.isHitStud).toBe(false);
    expect(h.fastener).toBe('anchor');
    expect(h.nearestStudXIn).toBe(32);
  });
});

describe('bracket placement modes (spec §2.4 / §2.8)', () => {
  it('manual-even N=2 puts brackets exactly at left+inset and right-inset', () => {
    const res = calculateFloatingShelf(
      input({ bracketMode: 'manual-even', shelves: [SHELF({ lengthIn: 48, bracketCount: 2 })] }),
    );
    const xs = res.shelves[0].brackets.map((b) => r4(b.centerXIn)).sort((a, b) => a - b);
    // left=24,right=72,inset=3 → 27 and 69
    expect(xs).toEqual([27, 69]);
  });

  it('manual-even N=1 puts a single bracket at the shelf center', () => {
    const res = calculateFloatingShelf(
      input({ bracketMode: 'manual-even', shelves: [SHELF({ lengthIn: 48, bracketCount: 1 })] }),
    );
    expect(r4(res.shelves[0].brackets[0].centerXIn)).toBe(48); // 24 + 48/2
  });

  it('snap-to-stud lands brackets on stud centers so they bite', () => {
    const res = calculateFloatingShelf(input()); // wall 96, shelf 24..72, studs 32/48/64 usable
    const xs = res.shelves[0].brackets.map((b) => b.centerXIn).sort((a, b) => a - b);
    expect(xs).toEqual([32, 64]);
    expect(res.shelves[0].brackets.every((b) => b.hitsStud)).toBe(true);
    expect(res.shelves[0].studsHit).toBe(2);
    expect(res.criticalWarnings).toHaveLength(0);
  });

  it('snap-to-stud falls back to even positions (anchor) when studs are scarce', () => {
    // wall unknown, 30" shelf at 0..30 → only stud 16 usable in [2,28]
    const res = calculateFloatingShelf(
      input({ wallWidthIn: 0, shelves: [SHELF({ lengthIn: 30, bracketCount: 2, bottomHeightIn: 50 })] }),
    );
    const sh = res.shelves[0];
    expect(sh.studsHit).toBe(1); // only the stud at 16 is engaged
    expect(sh.brackets.some((b) => !b.hitsStud)).toBe(true); // the filled one is an anchor
    expect(sh.brackets.some((b) => b.hitsStud)).toBe(true);
  });
});

describe('critical warnings (spec §2.6)', () => {
  it('flags a shelf that catches no stud', () => {
    // manual-even brackets at 27 and 69 → both ~5" off studs → anchors only
    const res = calculateFloatingShelf(
      input({ bracketMode: 'manual-even', shelves: [SHELF({ lengthIn: 48, bracketCount: 2 })] }),
    );
    expect(res.shelves[0].studsHit).toBe(0);
    expect(res.criticalWarnings.some((w) => /no stud/i.test(w))).toBe(true);
  });

  it('flags a shelf that runs past the wall', () => {
    const res = calculateFloatingShelf(input({ wallWidthIn: 48, shelves: [SHELF({ lengthIn: 60 })] }));
    expect(res.shelves[0].leftIn).toBeLessThan(0);
    expect(res.criticalWarnings.some((w) => /past the wall/i.test(w))).toBe(true);
  });

  it('flags a bracket sitting too close to the shelf end', () => {
    // inset 1" < minEdge 2" → brackets land inside the split guard
    const res = calculateFloatingShelf(
      input({
        bracketMode: 'manual-even',
        minEdgeDistanceIn: 2,
        bracketInsetIn: 1,
        shelves: [SHELF({ lengthIn: 48, bracketCount: 2 })],
      }),
    );
    expect(res.criticalWarnings.some((w) => /too close to the shelf end/i.test(w))).toBe(true);
  });

  it('flags a hole at or below the floor', () => {
    const res = calculateFloatingShelf(
      input({ vHoleSpacingIn: 6, shelves: [SHELF({ bottomHeightIn: 1, thicknessIn: 1.5 })] }),
    );
    // yBracketLine = 1 + 0.75 = 1.75; yHoleBot = 1.75 - 3 = -1.25 < 0
    expect(res.criticalWarnings.some((w) => /on or below the floor/i.test(w))).toBe(true);
  });
});

describe('warnings (spec §2.6)', () => {
  it('warns when the first stud is not measured', () => {
    const res = calculateFloatingShelf(input({ firstStudMeasured: false }));
    expect(res.warnings.some((w) => /stud finder/i.test(w))).toBe(true);
  });

  it('warns a long shelf with only end support', () => {
    const res = calculateFloatingShelf(
      input({ bracketMode: 'manual-even', shelves: [SHELF({ lengthIn: 72, bracketCount: 2 })] }),
    );
    expect(res.warnings.some((w) => /can sag|center bracket/i.test(w))).toBe(true);
  });

  it('warns about an anchor (hollow-wall) bracket', () => {
    const res = calculateFloatingShelf(
      input({ wallWidthIn: 0, shelves: [SHELF({ lengthIn: 30, bracketCount: 2, bottomHeightIn: 50 })] }),
    );
    expect(res.warnings.some((w) => /hollow wall|toggle/i.test(w))).toBe(true);
  });
});

describe('metric is display-only — geometry & hit verdicts are unit-invariant (spec §2.8)', () => {
  it('produces identical coordinates and hit flags in metric and imperial', () => {
    const imp = calculateFloatingShelf(input({ unit: 'imperial' }));
    const met = calculateFloatingShelf(input({ unit: 'metric' }));
    expect(met.shelves[0].leftIn).toBe(imp.shelves[0].leftIn);
    expect(met.shelves[0].brackets.map((b) => b.centerXIn)).toEqual(
      imp.shelves[0].brackets.map((b) => b.centerXIn),
    );
    expect(met.shelves[0].brackets.map((b) => b.hitsStud)).toEqual(
      imp.shelves[0].brackets.map((b) => b.hitsStud),
    );
    expect(met.totalStudsHit).toBe(imp.totalStudsHit);
  });

  it('mm rounding (0.1 mm) never flips a clean hit — window 0.5" = 12.7 mm', () => {
    const perturbed = Math.round(16 * IN_TO_MM * 10) / 10 / IN_TO_MM; // inch→mm→inch round-trip
    const res = calculateFloatingShelf(input({ firstStudXIn: perturbed }));
    expect(res.shelves[0].brackets.every((b) => b.hitsStud)).toBe(true);
  });
});

describe('counts & aggregates', () => {
  it('reports hole, shelf and stud totals', () => {
    const res = calculateFloatingShelf(input()); // 2 brackets × 1 column × (top+bot) = 4 holes
    expect(res.shelfCount).toBe(1);
    expect(res.holeCount).toBe(4);
    expect(res.totalStudsHit).toBe(2);
  });

  it('doubles holes for twin-column brackets', () => {
    const res = calculateFloatingShelf(input({ bracketHoleOffsetsIn: [-1, 1] }));
    // 2 brackets × 2 columns × (top+bot) = 8 holes
    expect(res.holeCount).toBe(8);
  });

  it('emits a single hole per bracket when vHoleSpacing is 0', () => {
    const res = calculateFloatingShelf(input({ vHoleSpacingIn: 0 }));
    expect(res.holeCount).toBe(2); // 2 brackets × 1 column × 1
  });
});

describe('degenerate input', () => {
  it('returns a well-formed empty result with a prompt', () => {
    const res = calculateFloatingShelf(input({ shelves: [] }));
    expect(res.shelfCount).toBe(0);
    expect(res.shelves).toEqual([]);
    expect(res.holeCount).toBe(0);
    expect(res.warnings.some((w) => /add at least one shelf/i.test(w))).toBe(true);
  });
});

describe('helpers', () => {
  it('shelvesFromSpacing chains bottom = prev bottom + prev thickness + gap', () => {
    const ys = shelvesFromSpacing(50, [12, 12], [2, 2, 2]);
    expect(ys).toEqual([50, 64, 78]); // 50; 50+2+12; 64+2+12
  });

  it('formatDual puts the selected unit first', () => {
    expect(formatDual(16, 'imperial')).toBe('16" / 406.4 mm');
    expect(formatDual(16, 'metric')).toBe('406.4 mm / 16"');
  });
});
