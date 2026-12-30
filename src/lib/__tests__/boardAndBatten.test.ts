import { describe, it, expect } from 'vitest';
import {
  formatSixteenth,
  formatFeetInches,
  formatStockProfileLabel,
  formatShortProfileBadge,
  optimizeProfileStock,
} from '../imperial';
import {
  calculateBoardAndBatten,
  findNearestClearLayout,
  type BoardAndBattenInput,
} from '../boardAndBatten';
import { calculateWoodSlatWall, type SlatWallInput } from '../woodSlat';
import { calculatePictureFrameMolding, type PictureFrameInput } from '../pictureFrame';

const BASE_INPUT: BoardAndBattenInput = {
  wallWidthIn: 144,
  wallHeightIn: 96,
  style: 'full',
  wainscotHeightIn: 48,
  baseboardIn: 4.5,
  topRailIn: 3.5,
  battenWidthIn: 2.5,
  edgeStyle: 'flush',
  spacingMode: 'count',
  targetGapIn: 16,
  battenCount: 9,
  wastePct: 10,
  unit: 'imperial',
  obstacles: [],
};

describe('Imperial & Metric formatting + smart waste math', () => {
  it('formats exact fractions and never truncates custom fractional widths', () => {
    expect(formatSixteenth(14.1875)).toBe('14 3/16"');
    expect(formatFeetInches(144.375)).toBe(`12' 3/8"`);
    expect(formatStockProfileLabel(3.5, 'imperial')).toBe('1×4 (3 1/2" × 3/4")');
    expect(formatStockProfileLabel(3.5, 'metric')).toBe('89mm × 19mm trim');
    expect(formatShortProfileBadge(2.25, 'imperial')).toBe('2 1/4"');
    expect(formatShortProfileBadge(2.5, 'metric')).toBe('64mm');
  });

  it('does NOT inflate spliced 14ft top header rail even at 10% and 20% waste', () => {
    const opts10 = optimizeProfileStock([168], 'imperial', 10, 0.125, true);
    expect(opts10.find((o) => o.shortLabel === '8ft')?.boardsWithWaste).toBe(2);
    expect(opts10.find((o) => o.shortLabel === '10ft')?.boardsWithWaste).toBe(2);
    expect(opts10.find((o) => o.shortLabel === '12ft')?.boardsWithWaste).toBe(2);
    expect(opts10.find((o) => o.shortLabel === '16ft')?.boardsWithWaste).toBe(1);
    expect(opts10.find((o) => o.shortLabel === '16ft')?.requiresSplice).toBe(false);

    // At 20% waste, a 16ft board (192") for a 14ft rail (168") already has >14% margin -> still 1 board!
    const opts20 = optimizeProfileStock([168], 'imperial', 20, 0.125, true);
    expect(opts20.find((o) => o.shortLabel === '16ft')?.boardsWithWaste).toBe(1);
  });

  it('DOES add real spare boards for non-spliced vertical 9ft slats / 10ft battens at 10% waste', () => {
    // 10 vertical battens @ 88" on 10ft (120") boards -> base 10 boards -> +10% must buy 11 boards!
    const battenOpts = optimizeProfileStock(Array(10).fill(88), 'imperial', 10, 0.125, false);
    expect(battenOpts.find((o) => o.shortLabel === '10ft')?.boardsWithWaste).toBe(11);
    expect(battenOpts.find((o) => o.shortLabel === '12ft')?.boardsWithWaste).toBe(11);

    // 64 vertical slats @ 108" (9ft) on 10ft boards -> base 64 -> +10% must buy 71 boards!
    const slatOpts = optimizeProfileStock(Array(64).fill(108), 'imperial', 10, 0.125, false);
    expect(slatOpts.find((o) => o.shortLabel === '10ft')?.boardsWithWaste).toBe(71);
  });

  it('does NOT inflate 3.6m metric rail on 3.0m boards from 2 to 3 at 10% waste', () => {
    const opts = optimizeProfileStock([360 / 2.54], 'metric', 10, 0.125, true);
    expect(opts.find((o) => o.shortLabel === '2.4m')?.boardsWithWaste).toBe(2);
    expect(opts.find((o) => o.shortLabel === '3m')?.boardsWithWaste).toBe(2);
    expect(opts.find((o) => o.shortLabel === '3.6m')?.boardsWithWaste).toBe(1);
  });
});

describe('Board & Batten precision math, split cuts & validations', () => {
  it('splits outlet collisions into exact upper & lower pieces and auto-clears cleanly', () => {
    const withOutlet: BoardAndBattenInput = {
      ...BASE_INPUT,
      obstacles: [
        { id: 1, type: 'outlet', label: 'Outlet #1', leftIn: 52, bottomIn: 14, widthIn: 4.5, heightIn: 5 },
      ],
    };
    const res = calculateBoardAndBatten(withOutlet);
    expect(res.avoidableConflicts[0].segments.map((s) => s.lengthIn)).toEqual([9.5, 73.5]);
    expect(findNearestClearLayout(withOutlet)?.count).toBe(10);
  });

  it('keeps valid batten segments even when baseboard + top rail >= wall height', () => {
    const res = calculateBoardAndBatten({
      ...BASE_INPUT,
      wallHeightIn: 24,
      baseboardIn: 12,
      topRailIn: 12,
      obstacles: [],
    });
    expect(res.battenHeightIn).toBeCloseTo(6, 2);
    expect(res.battens[0].segments.length).toBe(1);
    expect(res.battens[0].segments[0].lengthIn).toBeCloseTo(6, 2);
  });

  it('allocates full batten height when partially overlapping a window casing edge', () => {
    // 14' wall (168"), 10 battens -> #4 is at 55.1667"..57.6667", window starts at 56.5" (partial overlap!)
    const res = calculateBoardAndBatten({
      ...BASE_INPUT,
      wallWidthIn: 168,
      battenCount: 10,
      obstacles: [
        { id: 1, type: 'window', label: 'Window #1', leftIn: 56.5, bottomIn: 36, widthIn: 36, heightIn: 44 },
      ],
    });
    const b4 = res.battens[3];
    expect(b4.partialRipWidthIn).not.toBeNull();
    expect(b4.totalCutHeightIn).toBeCloseTo(res.battenHeightIn, 3);
  });

  it('supports 16ft tall walls without reporting 0 boards', () => {
    const tall = calculateBoardAndBatten({ ...BASE_INPUT, wallHeightIn: 192 });
    expect(tall.battenSku.best.feasible).toBe(true);
    expect(tall.battenSku.best.shortLabel).toBe('16ft');
    expect(tall.battenSku.best.boardsWithWaste).toBeGreaterThan(0);
  });
});

describe('Tool #2: Wood Slat & Acoustic Panel Wall Calculator', () => {
  const BASE_SLAT: SlatWallInput = {
    mode: 'loose-slats',
    wallWidthIn: 120,
    wallHeightIn: 96,
    slatWidthIn: 1.5,
    targetGapIn: 0.75,
    edgeStyle: 'flush',
    panelWidthIn: 24,
    panelHeightIn: 96,
    slatsPerPanel: 15,
    includeTv: true,
    tvDiagonalIn: 65,
    tvCenterHeightIn: 44,
    includeOutlet: false,
    outletLeftIn: 60,
    outletBottomIn: 14,
    wastePct: 10,
    unit: 'imperial',
  };

  it('computes exact flush loose-slat count, gap, and last-slat alignment', () => {
    const res = calculateWoodSlatWall(BASE_SLAT);
    expect(res.slatCount).toBeGreaterThan(40);
    expect(res.slats[0].leftIn).toBeCloseTo(0, 6);
    expect(res.slats[res.slatCount - 1].rightIn).toBeCloseTo(120, 6);
    expect(res.bestSlatStock.shortLabel).toBe('8ft');
    expect(res.tvWidthIn).toBeCloseTo(65 * 0.8716, 2);
  });

  it('nests top header strips realistically on 11ft x 9ft tall acoustic panel walls (7 net, not 12!)', () => {
    const res = calculateWoodSlatWall({
      ...BASE_SLAT,
      mode: 'acoustic-panels',
      wallWidthIn: 132,
      wallHeightIn: 108,
      wastePct: 10,
    });
    expect(res.panelsAcross).toBe(6);
    expect(res.totalPanelsBase).toBe(7); // 6 full panels + 1 extra cut into six 12" top strips!
    expect(res.totalPanelsWithWaste).toBe(8);
    expect(res.screwCountEst).toBeLessThan(110); // Area-scaled (~93), NOT 180!
    expect(res.verticalJointRequired).toBe(true);
  });

  it('formats tall-wall panel warning in cm (never inches) in Metric mode', () => {
    const res = calculateWoodSlatWall({
      ...BASE_SLAT,
      mode: 'acoustic-panels',
      unit: 'metric',
      wallWidthIn: 300 / 2.54,
      wallHeightIn: 260 / 2.54,
      panelWidthIn: 60 / 2.54,
      panelHeightIn: 240 / 2.54,
    });
    expect(res.warnings.some((w) => w.includes('240.0 cm'))).toBe(true);
    expect(res.warnings.some((w) => w.includes('94.5"'))).toBe(false);
  });
});

describe('Tool #3: Picture Frame Molding Wall Calculator', () => {
  const BASE_PF: PictureFrameInput = {
    wallWidthIn: 144,
    wallHeightIn: 96,
    tierStyle: 'two-tier',
    columns: 4,
    outerMarginIn: 4.5,
    stileGapIn: 4,
    railMarginIn: 4,
    baseboardIn: 4.5,
    crownIn: 3.5,
    chairRailHeightIn: 34,
    chairRailWidthIn: 3,
    moldingWidthIn: 1.5,
    doubleBox: false,
    innerInsetIn: 2.5,
    wastePct: 10,
    unit: 'imperial',
  };

  it('computes exact symmetrical box widths and 45° miter cut counts for two-tier wainscoting', () => {
    const res = calculatePictureFrameMolding(BASE_PF);
    // 144 - 2*4.5 - 3*4 = 123 / 4 = 30.75"
    expect(res.boxWidthIn).toBeCloseTo(30.75, 4);
    expect(res.boxes.length).toBe(8); // 4 upper + 4 lower
    expect(res.totalMiterPieces).toBe(32); // 8 boxes * 4 sides
    expect(res.bestMoldingStock.boardsWithWaste).toBeGreaterThan(0);
    expect(res.bestChairRailStock?.boardsWithWaste).toBe(1); // 12ft chair rail = 1 × 12ft board
  });

  it('adds Parisian double-box inner shadow frames cleanly when enabled', () => {
    const res = calculatePictureFrameMolding({ ...BASE_PF, doubleBox: true });
    expect(res.boxes.length).toBe(16); // 8 outer + 8 inner
    expect(res.totalMiterPieces).toBe(64);
    expect(res.miterCuts.length).toBe(8);
  });
});
