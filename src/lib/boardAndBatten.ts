import {
  formatShortProfileBadge,
  formatStockProfileLabel,
  optimizeProfileStock,
  pickBestStockOption,
  type StockBoardOption,
  type UnitSystem,
} from './imperial';

export type CoverageStyle = 'full' | 'wainscot';
export type EdgeStyle = 'flush' | 'floating';
export type SpacingMode = 'target' | 'count';
export type ObstacleType = 'outlet' | 'window' | 'door';

export interface WallObstacle {
  id: number;
  type: ObstacleType;
  label: string;
  leftIn: number;
  bottomIn: number;
  widthIn: number;
  heightIn: number;
}

export interface BoardAndBattenInput {
  wallWidthIn: number;
  wallHeightIn: number;
  style: CoverageStyle;
  wainscotHeightIn: number;
  baseboardIn: number;
  topRailIn: number;
  battenWidthIn: number;
  edgeStyle: EdgeStyle;
  spacingMode: SpacingMode;
  targetGapIn: number;
  battenCount: number;
  wastePct: number;
  unit: UnitSystem;
  obstacles: WallObstacle[];
}

export interface VerticalSegment {
  bottomIn: number;
  topIn: number;
  lengthIn: number;
}

export interface HorizontalSegment {
  leftIn: number;
  rightIn: number;
  lengthIn: number;
}

export interface BattenMark {
  index: number;
  leftIn: number;
  centerIn: number;
  rightIn: number;
  segments: VerticalSegment[];
  totalCutHeightIn: number;
  hits: WallObstacle[];
  hasAvoidableHit: boolean;
  partialRipWidthIn: number | null;
}

export interface LumberSkuGroup {
  id: 'battens' | 'top-rail' | 'baseboard';
  title: string;
  profileLabel: string;
  shortProfile: string;
  widthIn: number;
  pieceLengthsIn: number[];
  netLinearIn: number;
  options: StockBoardOption[];
  best: StockBoardOption;
}

export interface ValidationIssue {
  field: string;
  message: string;
}

export interface BoardAndBattenResult {
  wallWidthIn: number;
  wallHeightIn: number;
  panelTopYIn: number;
  baseboardIn: number;
  topRailIn: number;
  battenHeightIn: number;
  battenWidthIn: number;
  count: number;
  gapsCount: number;
  clearGapIn: number;
  onCenterIn: number;
  battens: BattenMark[];
  avoidableConflicts: BattenMark[];
  openingIntersections: BattenMark[];
  baseboardSegments: HorizontalSegment[];
  topRailSegments: HorizontalSegment[];
  totalTrimLinearInWithWaste: number;
  lumberGroups: LumberSkuGroup[];
  battenSku: LumberSkuGroup;
  topRailSku: LumberSkuGroup | null;
  warnings: ValidationIssue[];
}

function subtractIntervals(
  start: number,
  end: number,
  blocked: Array<[number, number]>,
): Array<[number, number]> {
  if (end <= start) return [];
  const sorted = blocked
    .map(([a, b]): [number, number] => [Math.max(start, a), Math.min(end, b)])
    .filter(([a, b]) => b > a)
    .sort((a, b) => a[0] - b[0]);

  const segments: Array<[number, number]> = [];
  let cursor = start;
  for (const [bStart, bEnd] of sorted) {
    if (bStart > cursor + 0.25) {
      segments.push([cursor, bStart]);
    }
    cursor = Math.max(cursor, bEnd);
  }
  if (end > cursor + 0.25) {
    segments.push([cursor, end]);
  }
  return segments;
}

export function isAvoidableObstacle(obs: WallObstacle): boolean {
  return obs.type === 'outlet' || obs.widthIn <= 10;
}

export function validateInput(input: BoardAndBattenInput): ValidationIssue[] {
  const warnings: ValidationIssue[] = [];
  if (input.wallWidthIn < 24) {
    warnings.push({ field: 'wallWidthIn', message: 'Wall width must be at least 24" (61 cm); clamped to 24".' });
  } else if (input.wallWidthIn > 480) {
    warnings.push({ field: 'wallWidthIn', message: 'Wall width capped at 480" (40 ft / 12.2 m).' });
  }
  if (input.wallHeightIn < 24) {
    warnings.push({ field: 'wallHeightIn', message: 'Wall height must be at least 24" (61 cm); clamped to 24".' });
  } else if (input.wallHeightIn > 240) {
    warnings.push({ field: 'wallHeightIn', message: 'Wall height capped at 240" (20 ft / 6.1 m).' });
  }
  if (input.battenWidthIn < 0.5) {
    warnings.push({ field: 'battenWidthIn', message: 'Batten width must be at least 1/2" (1.3 cm); clamped to 0.5".' });
  } else if (input.battenWidthIn > 8) {
    warnings.push({ field: 'battenWidthIn', message: 'Batten width capped at 8" (20.3 cm).' });
  }
  if (input.baseboardIn < 0 || input.topRailIn < 0) {
    warnings.push({ field: 'rails', message: 'Baseboard and top rail heights cannot be negative; clamped to 0".' });
  }
  if (input.baseboardIn > 12 || input.topRailIn > 12) {
    warnings.push({ field: 'rails', message: 'Baseboard and top rail heights are capped at 12" (30.5 cm).' });
  }
  const effectiveH = Math.min(240, Math.max(24, input.wallHeightIn));
  if (input.style === 'wainscot' && input.wainscotHeightIn > effectiveH) {
    warnings.push({ field: 'wainscotHeightIn', message: 'Wainscoting height exceeded wall height and was clamped to wall height.' });
  }
  const panelTop = input.style === 'wainscot' ? Math.min(effectiveH, Math.max(24, input.wainscotHeightIn)) : effectiveH;
  const clampedBase = Math.min(12, Math.max(0, input.baseboardIn));
  const clampedTop = Math.min(12, Math.max(0, input.topRailIn));
  if (clampedBase + clampedTop >= panelTop - 6) {
    warnings.push({ field: 'rails', message: 'Baseboard + top rail leave less than 6" for vertical battens; vertical cut clamped to 6".' });
  }
  const clampedW = Math.min(480, Math.max(24, input.wallWidthIn));
  for (const obs of input.obstacles) {
    if (obs.leftIn >= clampedW || obs.leftIn + obs.widthIn <= 0 || obs.bottomIn >= effectiveH) {
      warnings.push({
        field: `obs-${obs.id}`,
        message: `${obs.label} sits outside the wall boundaries and will not appear on the elevation.`,
      });
    }
  }
  return warnings;
}

export function calculateBoardAndBatten(input: BoardAndBattenInput): BoardAndBattenResult {
  const warnings = validateInput(input);

  const W = Math.min(480, Math.max(24, input.wallWidthIn));
  const H = Math.min(240, Math.max(24, input.wallHeightIn));
  const panelTopYIn =
    input.style === 'wainscot' ? Math.min(H, Math.max(24, input.wainscotHeightIn)) : H;

  let baseboardIn = Math.min(12, Math.max(0, input.baseboardIn));
  let topRailIn = Math.min(12, Math.max(0, input.topRailIn));
  const maxRailSum = Math.max(0, panelTopYIn - 6);
  if (baseboardIn + topRailIn > maxRailSum) {
    const scale = maxRailSum / (baseboardIn + topRailIn);
    baseboardIn = Number((baseboardIn * scale).toFixed(3));
    topRailIn = Number((topRailIn * scale).toFixed(3));
  }
  const battenHeightIn = Math.max(6, panelTopYIn - baseboardIn - topRailIn);
  const bw = Math.min(8, Math.max(0.5, input.battenWidthIn));
  const wastePct = Math.min(30, Math.max(0, input.wastePct));

  let count: number;
  if (input.spacingMode === 'target') {
    const tg = Math.max(2, input.targetGapIn);
    if (input.edgeStyle === 'flush') {
      count = Math.max(2, Math.round((W + tg) / (bw + tg)));
    } else {
      count = Math.max(1, Math.round((W - tg) / (bw + tg)));
    }
  } else {
    count = Math.max(input.edgeStyle === 'flush' ? 2 : 1, Math.round(input.battenCount));
  }

  const maxFit = Math.max(2, Math.floor((W - 1) / bw));
  if (count > maxFit) count = maxFit;

  const gapsCount = input.edgeStyle === 'flush' ? count - 1 : count + 1;
  const clearGapIn = Math.max(0, (W - count * bw) / gapsCount);
  const onCenterIn = clearGapIn + bw;

  const yBot = baseboardIn;
  const yTop = panelTopYIn - topRailIn;

  // Only architectural openings (doors/windows) split horizontal baseboards & top rails — NEVER small outlets!
  const baseboardBlocked: Array<[number, number]> = [];
  if (baseboardIn > 0) {
    for (const obs of input.obstacles) {
      if (obs.type !== 'outlet' && obs.bottomIn < baseboardIn && obs.bottomIn + obs.heightIn > 0) {
        baseboardBlocked.push([obs.leftIn, obs.leftIn + obs.widthIn]);
      }
    }
  }
  const baseboardSegments: HorizontalSegment[] =
    baseboardIn > 0
      ? subtractIntervals(0, W, baseboardBlocked).map(([l, r]) => ({
          leftIn: l,
          rightIn: r,
          lengthIn: r - l,
        }))
      : [];

  const topRailBlocked: Array<[number, number]> = [];
  if (topRailIn > 0) {
    const railBot = panelTopYIn - topRailIn;
    for (const obs of input.obstacles) {
      if (obs.type !== 'outlet' && obs.bottomIn < panelTopYIn && obs.bottomIn + obs.heightIn > railBot) {
        topRailBlocked.push([obs.leftIn, obs.leftIn + obs.widthIn]);
      }
    }
  }
  const topRailSegments: HorizontalSegment[] =
    topRailIn > 0
      ? subtractIntervals(0, W, topRailBlocked).map(([l, r]) => ({
          leftIn: l,
          rightIn: r,
          lengthIn: r - l,
        }))
      : [];

  const battens: BattenMark[] = [];
  const allBattenPieces: number[] = [];

  for (let i = 0; i < count; i++) {
    const leftIn =
      input.edgeStyle === 'flush' ? i * (bw + clearGapIn) : clearGapIn + i * (bw + clearGapIn);
    const rightIn = leftIn + bw;
    const centerIn = leftIn + bw / 2;

    const hits: WallObstacle[] = [];
    const blockedY: Array<[number, number]> = [];
    let partialRipWidthIn: number | null = null;

    for (const obs of input.obstacles) {
      const obsRight = obs.leftIn + obs.widthIn;
      const obsTop = obs.bottomIn + obs.heightIn;
      const xOverlap = leftIn < obsRight && rightIn > obs.leftIn;
      const yOverlap = yBot < obsTop && yTop > obs.bottomIn;
      if (xOverlap && yOverlap) {
        hits.push(obs);
        blockedY.push([obs.bottomIn, obsTop]);
        // Detect partial edge overlap on windows/doors (carpenter rip-strip warning!)
        if (!isAvoidableObstacle(obs)) {
          const overlapW = Math.min(rightIn, obsRight) - Math.max(leftIn, obs.leftIn);
          if (overlapW < bw - 0.125 && overlapW > 0.125) {
            partialRipWidthIn = Number((bw - overlapW).toFixed(3));
          }
        }
      }
    }

    const segments: VerticalSegment[] = subtractIntervals(yBot, yTop, blockedY).map(([b, t]) => ({
      bottomIn: b,
      topIn: t,
      lengthIn: t - b,
    }));

    // A batten that only partially overlaps a window/door edge runs continuously alongside the casing
    // on its clear side and must be notched/ripped from a full-height board — allocate full battenHeightIn!
    const totalCutHeightIn =
      partialRipWidthIn !== null
        ? battenHeightIn
        : segments.reduce((sum, seg) => sum + seg.lengthIn, 0);

    if (partialRipWidthIn !== null) {
      allBattenPieces.push(battenHeightIn);
    } else {
      for (const seg of segments) {
        allBattenPieces.push(seg.lengthIn);
      }
    }

    const hasAvoidableHit = segments.length > 0 && hits.some(isAvoidableObstacle);

    battens.push({
      index: i + 1,
      leftIn,
      centerIn,
      rightIn,
      segments,
      totalCutHeightIn,
      hits,
      hasAvoidableHit,
      partialRipWidthIn,
    });
  }

  const avoidableConflicts = battens.filter((b) => b.hasAvoidableHit);
  const openingIntersections = battens.filter((b) => b.hits.length > 0 && !b.hasAvoidableHit);

  const battenNetIn = allBattenPieces.reduce((s, l) => s + l, 0);
  const battenOpts = optimizeProfileStock(allBattenPieces, input.unit, wastePct, 0.125, false);
  const battenSku: LumberSkuGroup = {
    id: 'battens',
    title: 'Vertical Battens',
    profileLabel: formatStockProfileLabel(bw, input.unit),
    shortProfile: formatShortProfileBadge(bw, input.unit),
    widthIn: bw,
    pieceLengthsIn: allBattenPieces,
    netLinearIn: battenNetIn,
    options: battenOpts,
    best: pickBestStockOption(battenOpts),
  };

  const lumberGroups: LumberSkuGroup[] = [battenSku];

  let topRailSku: LumberSkuGroup | null = null;
  if (topRailIn > 0 && topRailSegments.length > 0) {
    const railPieces = topRailSegments.map((s) => s.lengthIn);
    const railNetIn = railPieces.reduce((s, l) => s + l, 0);
    const railOpts = optimizeProfileStock(railPieces, input.unit, wastePct, 0.125, true);
    topRailSku = {
      id: 'top-rail',
      title: input.style === 'wainscot' ? 'Top Ledge / Horizontal Rail' : 'Top Header Rail',
      profileLabel: formatStockProfileLabel(topRailIn, input.unit),
      shortProfile: formatShortProfileBadge(topRailIn, input.unit),
      widthIn: topRailIn,
      pieceLengthsIn: railPieces,
      netLinearIn: railNetIn,
      options: railOpts,
      best: pickBestStockOption(railOpts),
    };
    lumberGroups.push(topRailSku);
  }

  const totalTrimLinearInWithWaste =
    (battenNetIn + (topRailSku ? topRailSku.netLinearIn : 0)) * (1 + wastePct / 100);

  return {
    wallWidthIn: W,
    wallHeightIn: H,
    panelTopYIn,
    baseboardIn,
    topRailIn,
    battenHeightIn,
    battenWidthIn: bw,
    count,
    gapsCount,
    clearGapIn,
    onCenterIn,
    battens,
    avoidableConflicts,
    openingIntersections,
    baseboardSegments,
    topRailSegments,
    totalTrimLinearInWithWaste,
    lumberGroups,
    battenSku,
    topRailSku,
    warnings,
  };
}

export function findNearestClearLayout(
  input: BoardAndBattenInput,
): { count: number; edgeStyle: EdgeStyle; clearGapIn: number } | null {
  const current = calculateBoardAndBatten(input);
  if (current.avoidableConflicts.length === 0) return null;

  const baseCount = current.count;
  const isSensibleGap = (gap: number) => gap >= 8 && gap <= 24;

  for (let delta = 1; delta <= 6; delta++) {
    for (const candidate of [baseCount + delta, baseCount - delta]) {
      if (candidate < 2 || candidate > 24) continue;
      const test = calculateBoardAndBatten({
        ...input,
        spacingMode: 'count',
        battenCount: candidate,
      });
      if (test.avoidableConflicts.length === 0 && isSensibleGap(test.clearGapIn)) {
        return { count: candidate, edgeStyle: input.edgeStyle, clearGapIn: test.clearGapIn };
      }
    }
  }

  const altEdge: EdgeStyle = input.edgeStyle === 'flush' ? 'floating' : 'flush';
  for (let delta = 0; delta <= 4; delta++) {
    for (const candidate of [baseCount + delta, baseCount - delta]) {
      if (candidate < 2 || candidate > 24) continue;
      const test = calculateBoardAndBatten({
        ...input,
        edgeStyle: altEdge,
        spacingMode: 'count',
        battenCount: candidate,
      });
      if (test.avoidableConflicts.length === 0 && isSensibleGap(test.clearGapIn)) {
        return { count: candidate, edgeStyle: altEdge, clearGapIn: test.clearGapIn };
      }
    }
  }

  return null;
}
