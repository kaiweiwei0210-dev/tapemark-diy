import {
  formatDimension,
  formatShortProfileBadge,
  formatStockProfileLabel,
  optimizeProfileStock,
  pickBestStockOption,
  type StockBoardOption,
  type UnitSystem,
} from './imperial';

export type SlatWallMode = 'loose-slats' | 'acoustic-panels';
export type SlatEdgeStyle = 'flush' | 'floating';

export interface SlatWallInput {
  mode: SlatWallMode;
  wallWidthIn: number;
  wallHeightIn: number;
  // Loose slats mode
  slatWidthIn: number;
  targetGapIn: number;
  edgeStyle: SlatEdgeStyle;
  // Manufactured acoustic panel mode (standard US 24" × 96" or EU 60cm × 240cm panels)
  panelWidthIn: number;
  panelHeightIn: number;
  slatsPerPanel: number;
  // TV / Media center overlay (optional)
  includeTv: boolean;
  tvDiagonalIn: number;
  tvCenterHeightIn: number;
  // Optional outlet cutout
  includeOutlet: boolean;
  outletLeftIn: number;
  outletBottomIn: number;
  wastePct: number;
  unit: UnitSystem;
}

export interface SlatPosition {
  index: number;
  leftIn: number;
  centerIn: number;
  rightIn: number;
}

export interface SlatWallResult {
  mode: SlatWallMode;
  wallWidthIn: number;
  wallHeightIn: number;
  // Loose slats outputs
  slatWidthIn: number;
  slatCount: number;
  actualGapIn: number;
  pitchIn: number;
  slats: SlatPosition[];
  slatStockOptions: StockBoardOption[];
  bestSlatStock: StockBoardOption;
  slatProfileLabel: string;
  slatShortBadge: string;
  netLinearInWithWaste: number;
  // Acoustic panel outputs
  panelWidthIn: number;
  panelHeightIn: number;
  panelsAcross: number;
  panelsHigh: number;
  topStripHeightIn: number;
  totalPanelsBase: number;
  totalPanelsWithWaste: number;
  lastPanelTrimWidthIn: number;
  verticalJointRequired: boolean;
  // TV dimensions (16:9 standard)
  tvWidthIn: number;
  tvHeightIn: number;
  tvLeftIn: number;
  tvBottomIn: number;
  tvFitsWall: boolean;
  // Estimated fasteners & adhesive
  screwCountEst: number;
  adhesiveTubesEst: number;
  warnings: string[];
}

export function calculateWoodSlatWall(input: SlatWallInput): SlatWallResult {
  const warnings: string[] = [];
  if (input.wallWidthIn < 24) warnings.push('Wall width clamped to minimum 24" (61 cm).');
  if (input.wallWidthIn > 480) warnings.push('Wall width capped at 480" (40 ft / 12.2 m).');
  if (input.wallHeightIn < 24) warnings.push('Wall height clamped to minimum 24" (61 cm).');
  if (input.wallHeightIn > 240) warnings.push('Wall height capped at 240" (20 ft / 6.1 m).');

  const W = Math.min(480, Math.max(24, input.wallWidthIn));
  const H = Math.min(240, Math.max(24, input.wallHeightIn));
  const sw = Math.min(6, Math.max(0.5, input.slatWidthIn));
  const tg = Math.min(6, Math.max(0.125, input.targetGapIn));
  const wastePct = Math.min(30, Math.max(0, input.wastePct));

  // Loose Slats Layout
  let slatCount: number;
  if (input.edgeStyle === 'flush') {
    slatCount = Math.max(2, Math.round((W + tg) / (sw + tg)));
  } else {
    slatCount = Math.max(2, Math.round((W - tg) / (sw + tg)));
  }
  const maxSlats = Math.max(2, Math.floor((W - 0.5) / (sw + 0.125)));
  slatCount = Math.min(slatCount, maxSlats);

  const gapCount = input.edgeStyle === 'flush' ? slatCount - 1 : slatCount + 1;
  const actualGapIn = Math.max(0, (W - slatCount * sw) / gapCount);
  const pitchIn = sw + actualGapIn;

  const slats: SlatPosition[] = [];
  for (let i = 0; i < slatCount; i++) {
    const leftIn = input.edgeStyle === 'flush' ? i * pitchIn : actualGapIn + i * pitchIn;
    slats.push({
      index: i + 1,
      leftIn,
      centerIn: leftIn + sw / 2,
      rightIn: leftIn + sw,
    });
  }

  const pieceLengths = Array.from({ length: slatCount }, () => H);
  const slatStockOptions = optimizeProfileStock(pieceLengths, input.unit, wastePct, 0.125, false);
  const bestSlatStock = pickBestStockOption(slatStockOptions);
  const netLinearInWithWaste = slatCount * H * (1 + wastePct / 100);

  // Manufactured Acoustic Panel Mode (default 24" × 96" US / 60cm × 240cm EU)
  const panelWidthIn = Math.max(6, Math.min(48, input.panelWidthIn));
  const panelHeightIn = Math.max(24, Math.min(120, input.panelHeightIn));
  const panelsAcross = Math.ceil(W / panelWidthIn);
  const panelsHigh = Math.ceil(H / panelHeightIn);

  // Realistic strip nesting for walls taller than one panel:
  // On an 11'×9' wall (132"×108") with 24"×96" panels, the top 12" header strip only takes
  // 1 extra panel cut into eight 12" pieces (7 net panels total), NOT 6×2 = 12 full panels!
  const fullRows = Math.floor((H + 0.05) / panelHeightIn);
  const topStripHeightIn = Math.max(0, H - fullRows * panelHeightIn);
  let extraStripPanels = 0;
  if (topStripHeightIn > 0.1) {
    const stripsPerPanel = Math.max(1, Math.floor(panelHeightIn / topStripHeightIn));
    extraStripPanels = Math.ceil(panelsAcross / stripsPerPanel);
  }
  const totalPanelsBase = Math.max(panelsAcross, panelsAcross * fullRows + extraStripPanels);
  const totalPanelsWithWaste =
    wastePct === 0 ? totalPanelsBase : Math.max(totalPanelsBase + 1, Math.ceil(totalPanelsBase * (1 + wastePct / 100)));

  const remainderW = W % panelWidthIn;
  const lastPanelTrimWidthIn = remainderW < 0.05 ? panelWidthIn : remainderW;
  const verticalJointRequired = H > panelHeightIn + 0.1;

  if (input.mode === 'acoustic-panels' && verticalJointRequired) {
    warnings.push(
      `Wall height (${formatDimension(H, input.unit)}) exceeds single panel height (${formatDimension(panelHeightIn, input.unit)}): plan a horizontal butt seam or upper header strip of ${formatDimension(topStripHeightIn, input.unit)} (nested from ${extraStripPanels} extra ${extraStripPanels === 1 ? 'panel' : 'panels'}).`,
    );
  }
  if (input.mode === 'acoustic-panels' && lastPanelTrimWidthIn < 4 && Math.abs(lastPanelTrimWidthIn - panelWidthIn) > 0.1) {
    warnings.push(
      `Narrow right-edge rip (${formatDimension(lastPanelTrimWidthIn, input.unit)}): consider centering panels so both wall corners get wider, symmetric rips.`,
    );
  }

  // 16:9 TV Overlay (standard modern TV width = diag * 0.8716, height = diag * 0.4903)
  const diag = Math.min(100, Math.max(32, input.tvDiagonalIn));
  const tvWidthIn = diag * 0.8716;
  const tvHeightIn = diag * 0.4903;
  const tvFitsWall = tvWidthIn <= W - 2 && tvHeightIn <= H - 2;
  const tvLeftIn = (W - tvWidthIn) / 2;
  const tvBottomIn = Math.max(2, Math.min(H - tvHeightIn - 2, input.tvCenterHeightIn - tvHeightIn / 2));

  if (input.includeTv && !tvFitsWall) {
    warnings.push(
      `Selected ${diag}" TV (${formatDimension(tvWidthIn, input.unit)} × ${formatDimension(tvHeightIn, input.unit)}) is larger than this wall — pick a smaller TV or wider wall.`,
    );
  }

  // Practical hardware estimates (scale acoustic panel screws by covered area, not naive row count)
  const areaSqFt = (W * H) / 144;
  const panelAreaSqFt = (panelWidthIn * panelHeightIn) / 144;
  const screwCountEst =
    input.mode === 'acoustic-panels'
      ? Math.max(15, Math.ceil((areaSqFt / Math.max(4, panelAreaSqFt)) * 15))
      : slatCount * Math.max(4, Math.ceil(H / 18));
  const adhesiveTubesEst = Math.max(1, Math.ceil(areaSqFt / 28));

  return {
    mode: input.mode,
    wallWidthIn: W,
    wallHeightIn: H,
    slatWidthIn: sw,
    slatCount,
    actualGapIn,
    pitchIn,
    slats,
    slatStockOptions,
    bestSlatStock,
    slatProfileLabel: formatStockProfileLabel(sw, input.unit),
    slatShortBadge: formatShortProfileBadge(sw, input.unit),
    netLinearInWithWaste,
    panelWidthIn,
    panelHeightIn,
    panelsAcross,
    panelsHigh,
    topStripHeightIn,
    totalPanelsBase,
    totalPanelsWithWaste,
    lastPanelTrimWidthIn,
    verticalJointRequired,
    tvWidthIn,
    tvHeightIn,
    tvLeftIn,
    tvBottomIn,
    tvFitsWall,
    screwCountEst,
    adhesiveTubesEst,
    warnings,
  };
}
