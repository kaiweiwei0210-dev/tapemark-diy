import { describe, it, expect } from 'vitest';
import { IN_TO_MM } from '../imperial';
import {
  calculateGalleryWall,
  galleryCenterFromFurniture,
  formatDual,
  FRAME_PRESETS_IMPERIAL,
  FRAME_PRESETS_METRIC,
  CENTER_HEIGHT_STANDARD_IN,
  type GalleryWallInput,
  type GalleryFrameInput,
} from '../galleryWall';

const round4 = (n: number): number => Math.round(n * 10000) / 10000;
const F = (w: number, h: number, label?: string): GalleryFrameInput => ({ widthIn: w, heightIn: h, label });

const BASE: GalleryWallInput = {
  unit: 'imperial',
  layout: 'linear',
  frames: [F(8, 10), F(8, 10)],
  columns: 2,
  gapIn: 2,
  centerHeightIn: 57,
  hardware: 'single-dring',
  dropIn: 1.5,
  ringSpacingIn: 6,
  wallWidthIn: 0,
};

// Pull a frame's nails as [id, xRounded, yRounded] triples for compact assertions.
const nailTriples = (f: { nails: { id: string; xIn: number; yIn: number }[] }) =>
  f.nails.map((nn) => [nn.id, round4(nn.xIn), round4(nn.yIn)]);

describe('Tool #5: Gallery Wall — linear layout & nail drop math', () => {
  it('lays two 8×10 frames in one row, vertically centered on the 57" center line', () => {
    const r = calculateGalleryWall(BASE);
    expect(r.frameCount).toBe(2);
    expect(r.nailCount).toBe(2);
    // totalW = 8 + 8 + gap 2 = 18; self-centered (no wall) → left edge at 0.
    expect(r.arrangementWidthIn).toBeCloseTo(18, 6);
    expect(r.arrangementHeightIn).toBeCloseTo(10, 6);
    expect(r.arrangementLeftIn).toBeCloseTo(0, 6);
    expect(r.centerXIn).toBeCloseTo(9, 6);
    // Linear → every frame center sits exactly on the arrangement center height.
    expect(r.frames[0].centerYIn).toBeCloseTo(57, 6);
    expect(r.frames[1].centerYIn).toBeCloseTo(57, 6);
    // Frame top = centerHeight + H/2 = 62; nail = top − drop(1.5) = 60.5.
    expect(r.frames[0].topIn).toBeCloseTo(62, 6);
    expect(nailTriples(r.frames[0])).toEqual([['1', 4, 60.5]]);
    expect(nailTriples(r.frames[1])).toEqual([['2', 14, 60.5]]);
    expect(r.criticalWarnings.length).toBe(0);
  });

  it('subtracts the hardware drop from the frame top for the nail height (spec §B error #2)', () => {
    const r = calculateGalleryWall({ ...BASE, frames: [F(16, 20)], dropIn: 3, hardware: 'wire' });
    const f = r.frames[0];
    // top = 57 + 10 = 67; Y_nail = 67 − 3 = 64 (NOT at the frame top of 67).
    expect(f.topIn).toBeCloseTo(67, 6);
    expect(f.nails[0].yIn).toBeCloseTo(64, 6);
    expect(round4(f.topIn - f.nails[0].yIn)).toBe(3); // exactly the drop
  });

  it('places two level nails at center ± ringSpacing/2 for two D-rings', () => {
    const r = calculateGalleryWall({
      ...BASE,
      frames: [F(16, 20)],
      hardware: 'two-drings',
      ringSpacingIn: 8,
      dropIn: 2,
    });
    const f = r.frames[0];
    // single frame self-centered: centerX = 8; top = 67; nail y = 67 − 2 = 65.
    expect(nailTriples(f)).toEqual([
      ['1L', 4, 65],
      ['1R', 12, 65],
    ]);
    expect(r.nailCount).toBe(2);
  });
});

describe('Tool #5: Gallery Wall — grid layout (symmetric)', () => {
  const GRID: GalleryWallInput = {
    ...BASE,
    layout: 'grid',
    frames: [F(8, 10), F(8, 10), F(8, 10), F(8, 10)],
    columns: 2,
    wallWidthIn: 60,
  };

  it('arranges a 2×2 grid centered on the wall with the block centroid at the center height', () => {
    const r = calculateGalleryWall(GRID);
    expect(r.columns).toBe(2);
    // gridW = 2*8 + 2 = 18; gridH = 2*10 + 2 = 22.
    expect(r.arrangementWidthIn).toBeCloseTo(18, 6);
    expect(r.arrangementHeightIn).toBeCloseTo(22, 6);
    // wall 60 → centerX 30; top = 57 + 11 = 68; bottom = 57 − 11 = 46.
    expect(r.centerXIn).toBeCloseTo(30, 6);
    expect(r.arrangementTopIn).toBeCloseTo(68, 6);
    expect(r.arrangementBottomIn).toBeCloseTo(46, 6);
    // Top-left (idx1) and bottom-right (idx4) nail coordinates (drop 1.5).
    expect(nailTriples(r.frames[0])).toEqual([['1', 25, 66.5]]);
    expect(nailTriples(r.frames[3])).toEqual([['4', 35, 54.5]]);
    // Block centroid Y = mean of the 4 frame centers = 57.
    const meanY = r.frames.reduce((s, f) => s + f.centerYIn, 0) / r.frames.length;
    expect(meanY).toBeCloseTo(57, 6);
  });

  it('centers a partial last row under the full rows (symmetric grid)', () => {
    const r = calculateGalleryWall({ ...GRID, frames: [F(8, 10), F(8, 10), F(8, 10)], wallWidthIn: 0 });
    // 3 frames, cols 2 → row0 has 2, row1 has 1. Self-centered block centerX = 18/2 = 9.
    expect(r.centerXIn).toBeCloseTo(9, 6);
    // The lone bottom frame (idx3) must sit on the block centerline, not flush-left.
    expect(r.frames[2].centerXIn).toBeCloseTo(9, 6);
  });
});

describe('Tool #5: Gallery Wall — cluster (salon) layout', () => {
  it('packs ragged rows by actual size, each row centered, stacked by real row heights', () => {
    const r = calculateGalleryWall({
      ...BASE,
      layout: 'cluster',
      frames: [F(16, 20), F(8, 10), F(8, 10)],
      columns: 2,
      wallWidthIn: 0,
    });
    // row0: 16 + 8 + gap 2 = 26 wide, 20 tall. row1: 8 wide, 10 tall.
    // clusterW = 26; clusterH = 20 + 10 + gap 2 = 32.
    expect(r.arrangementWidthIn).toBeCloseTo(26, 6);
    expect(r.arrangementHeightIn).toBeCloseTo(32, 6);
    // top = 57 + 16 = 73.
    expect(r.arrangementTopIn).toBeCloseTo(73, 6);
    // Self-centered block centerX = 13. Row0: frame0 center 8, frame1 center 22.
    expect(r.frames[0].centerXIn).toBeCloseTo(8, 6);
    expect(r.frames[1].centerXIn).toBeCloseTo(22, 6);
    // Row1 single frame centered on the cluster → centerX = 13.
    expect(r.frames[2].centerXIn).toBeCloseTo(13, 6);
    // Row1 top = 73 − (20 + gap 2) = 51.
    expect(r.frames[2].topIn).toBeCloseTo(51, 6);
  });
});

describe('Tool #5: Gallery Wall — boundary & critical warnings', () => {
  it('flags a wire drop taller than the frame as critical (nail would fall off the frame)', () => {
    const r = calculateGalleryWall({ ...BASE, frames: [F(8, 10)], hardware: 'wire', dropIn: 12 });
    expect(r.criticalWarnings.some((w) => /drop is taller than/i.test(w))).toBe(true);
  });

  it('flags D-ring spacing wider than the frame as critical', () => {
    const r = calculateGalleryWall({
      ...BASE,
      frames: [F(8, 10)],
      hardware: 'two-drings',
      ringSpacingIn: 10,
    });
    expect(r.criticalWarnings.some((w) => /D-ring spacing is wider/i.test(w))).toBe(true);
  });

  it('warns (non-critical) when the arrangement runs past the wall width', () => {
    const r = calculateGalleryWall({
      ...BASE,
      frames: [F(24, 36), F(24, 36)],
      wallWidthIn: 40,
    });
    expect(r.warnings.some((w) => /runs past/i.test(w))).toBe(true);
    expect(r.criticalWarnings.some((w) => /runs past/i.test(w))).toBe(false);
  });

  it('warns when the center height is outside the 57"–60" gallery range', () => {
    const r = calculateGalleryWall({ ...BASE, centerHeightIn: 40 });
    expect(r.warnings.some((w) => /usual gallery range/i.test(w))).toBe(true);
  });

  it('returns a well-formed empty result with a prompt when there are no frames', () => {
    const r = calculateGalleryWall({ ...BASE, frames: [] });
    expect(r.frameCount).toBe(0);
    expect(r.nailCount).toBe(0);
    expect(r.frames).toEqual([]);
    expect(r.warnings.some((w) => /at least one frame/i.test(w))).toBe(true);
  });
});

describe('Tool #5: Gallery Wall — units, presets & helpers', () => {
  it('keeps dual inch/mm labels with the selected unit first and never equates in with mm', () => {
    expect(formatDual(2, 'imperial')).toBe('2" / 50.8 mm');
    expect(formatDual(2, 'metric')).toBe('50.8 mm / 2"');
  });

  it('derives the center height from a furniture top + clearance', () => {
    // console top 36", float 8" above, 22"-tall block → center = 36 + 8 + 11 = 55.
    expect(galleryCenterFromFurniture(36, 8, 22)).toBeCloseTo(55, 6);
  });

  it('exposes the standard presets and museum center height', () => {
    expect(CENTER_HEIGHT_STANDARD_IN).toBe(57);
    expect(FRAME_PRESETS_IMPERIAL.some((p) => p.label === '8×10' && p.widthIn === 8 && p.heightIn === 10)).toBe(true);
    const a4 = FRAME_PRESETS_METRIC.find((p) => p.label.startsWith('A4'));
    expect(a4?.widthIn).toBeCloseTo(210 / IN_TO_MM, 6);
    expect(a4?.heightIn).toBeCloseTo(297 / IN_TO_MM, 6);
  });

  it('computes metric frames internally in inches (A3 height = 420 mm)', () => {
    const r = calculateGalleryWall({
      ...BASE,
      unit: 'metric',
      frames: [F(297 / IN_TO_MM, 420 / IN_TO_MM)],
      hardware: 'single-dring',
      dropIn: 50 / IN_TO_MM,
      centerHeightIn: 1500 / IN_TO_MM,
    });
    const f = r.frames[0];
    // top = center + H/2; nail = top − drop. Verify the drop is exactly 50 mm below the top.
    expect(round4((f.topIn - f.nails[0].yIn) * IN_TO_MM)).toBeCloseTo(50, 3);
  });
});
