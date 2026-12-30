import {
  formatDimension,
  optimizeProfileStock,
  pickBestStockOption,
  type StockBoardOption,
  type UnitSystem,
} from './imperial';

export type PictureFrameTierStyle = 'two-tier' | 'single-tier';

export interface PictureFrameInput {
  wallWidthIn: number;
  wallHeightIn: number;
  tierStyle: PictureFrameTierStyle;
  columns: number;
  outerMarginIn: number;
  stileGapIn: number;
  railMarginIn: number;
  baseboardIn: number;
  crownIn: number;
  chairRailHeightIn: number;
  chairRailWidthIn: number;
  moldingWidthIn: number;
  doubleBox: boolean;
  innerInsetIn: number;
  wastePct: number;
  unit: UnitSystem;
}

export interface MoldingBoxRect {
  col: number;
  tier: 'upper' | 'lower';
  isInner: boolean;
  leftIn: number;
  rightIn: number;
  bottomIn: number;
  topIn: number;
  widthIn: number;
  heightIn: number;
}

export interface MiterCutGroup {
  label: string;
  tier: string;
  qty: number;
  lengthIn: number;
  subtotalIn: number;
}

export interface PictureFrameResult {
  wallWidthIn: number;
  wallHeightIn: number;
  tierStyle: PictureFrameTierStyle;
  columns: number;
  outerMarginIn: number;
  stileGapIn: number;
  railMarginIn: number;
  baseboardIn: number;
  crownIn: number;
  chairRailHeightIn: number;
  chairRailWidthIn: number;
  moldingWidthIn: number;
  doubleBox: boolean;
  innerInsetIn: number;
  boxWidthIn: number;
  upperHeightIn: number;
  lowerHeightIn: number;
  columnEdges: Array<{ col: number; leftIn: number; rightIn: number; centerIn: number }>;
  boxes: MoldingBoxRect[];
  miterCuts: MiterCutGroup[];
  totalMiterPieces: number;
  totalMoldingNetIn: number;
  totalMoldingWithWasteIn: number;
  moldingStockOptions: StockBoardOption[];
  bestMoldingStock: StockBoardOption;
  chairRailStockOptions: StockBoardOption[] | null;
  bestChairRailStock: StockBoardOption | null;
  bradNailsEst: number;
  caulkTubesEst: number;
  warnings: string[];
}

export function calculatePictureFrameMolding(input: PictureFrameInput): PictureFrameResult {
  const warnings: string[] = [];
  if (input.wallWidthIn < 36) warnings.push('Wall width clamped to minimum 36" (91 cm).');
  if (input.wallWidthIn > 480) warnings.push('Wall width capped at 480" (40 ft / 12.2 m).');
  if (input.wallHeightIn < 48) warnings.push('Wall height clamped to minimum 48" (122 cm).');
  if (input.wallHeightIn > 240) warnings.push('Wall height capped at 240" (20 ft / 6.1 m).');

  const W = Math.min(480, Math.max(36, input.wallWidthIn));
  const H = Math.min(240, Math.max(48, input.wallHeightIn));
  const columns = Math.min(8, Math.max(1, Math.round(input.columns)));
  const outerMarginIn = Math.min(18, Math.max(1, input.outerMarginIn));
  const stileGapIn = Math.min(14, Math.max(1, input.stileGapIn));
  const railMarginIn = Math.min(12, Math.max(1.5, input.railMarginIn));
  const baseboardIn = Math.min(12, Math.max(0, input.baseboardIn));
  const crownIn = Math.min(12, Math.max(0, input.crownIn));
  const chairRailWidthIn = input.tierStyle === 'two-tier' ? Math.min(6, Math.max(1, input.chairRailWidthIn)) : 0;
  const chairRailHeightIn = Math.min(H - crownIn - 18, Math.max(baseboardIn + 14, input.chairRailHeightIn));
  const moldingWidthIn = Math.min(3.5, Math.max(0.5, input.moldingWidthIn));
  const innerInsetIn = Math.min(6, Math.max(1, input.innerInsetIn));
  const wastePct = Math.min(30, Math.max(0, input.wastePct));

  const usableW = W - 2 * outerMarginIn - (columns - 1) * stileGapIn;
  const boxWidthIn = Math.max(6, usableW / columns);
  if (usableW / columns < 8) {
    warnings.push(
      `Boxes are narrow (${formatDimension(boxWidthIn, input.unit)} wide) — reduce column count or gaps for classic proportions.`,
    );
  }

  let upperBottomIn: number;
  let upperTopIn: number;
  let lowerBottomIn = 0;
  let lowerTopIn = 0;

  if (input.tierStyle === 'two-tier') {
    lowerBottomIn = baseboardIn + railMarginIn;
    lowerTopIn = chairRailHeightIn - railMarginIn;
    upperBottomIn = chairRailHeightIn + chairRailWidthIn + railMarginIn;
    upperTopIn = H - crownIn - railMarginIn;
  } else {
    upperBottomIn = baseboardIn + railMarginIn;
    upperTopIn = H - crownIn - railMarginIn;
  }

  const upperHeightIn = Math.max(6, upperTopIn - upperBottomIn);
  const lowerHeightIn = input.tierStyle === 'two-tier' ? Math.max(6, lowerTopIn - lowerBottomIn) : 0;

  const columnEdges: Array<{ col: number; leftIn: number; rightIn: number; centerIn: number }> = [];
  const boxes: MoldingBoxRect[] = [];

  // Offset from outer box outside edge to inner box outside edge (molding width + inner gap)
  const innerStep = moldingWidthIn + innerInsetIn;
  let innerSkipped = false;

  for (let c = 0; c < columns; c++) {
    const leftIn = outerMarginIn + c * (boxWidthIn + stileGapIn);
    const rightIn = leftIn + boxWidthIn;
    columnEdges.push({ col: c + 1, leftIn, rightIn, centerIn: leftIn + boxWidthIn / 2 });

    // Upper / Main outer box
    boxes.push({
      col: c + 1,
      tier: 'upper',
      isInner: false,
      leftIn,
      rightIn,
      bottomIn: upperBottomIn,
      topIn: upperTopIn,
      widthIn: boxWidthIn,
      heightIn: upperHeightIn,
    });

    if (input.doubleBox) {
      const iw = boxWidthIn - 2 * innerStep;
      const ih = upperHeightIn - 2 * innerStep;
      if (iw >= 4 && ih >= 4) {
        boxes.push({
          col: c + 1,
          tier: 'upper',
          isInner: true,
          leftIn: leftIn + innerStep,
          rightIn: rightIn - innerStep,
          bottomIn: upperBottomIn + innerStep,
          topIn: upperTopIn - innerStep,
          widthIn: iw,
          heightIn: ih,
        });
      } else {
        innerSkipped = true;
      }
    }

    if (input.tierStyle === 'two-tier') {
      boxes.push({
        col: c + 1,
        tier: 'lower',
        isInner: false,
        leftIn,
        rightIn,
        bottomIn: lowerBottomIn,
        topIn: lowerTopIn,
        widthIn: boxWidthIn,
        heightIn: lowerHeightIn,
      });

      if (input.doubleBox) {
        const iw = boxWidthIn - 2 * innerStep;
        const ih = lowerHeightIn - 2 * innerStep;
        if (iw >= 4 && ih >= 4) {
          boxes.push({
            col: c + 1,
            tier: 'lower',
            isInner: true,
            leftIn: leftIn + innerStep,
            rightIn: rightIn - innerStep,
            bottomIn: lowerBottomIn + innerStep,
            topIn: lowerTopIn - innerStep,
            widthIn: iw,
            heightIn: ih,
          });
        } else {
          innerSkipped = true;
        }
      }
    }
  }

  if (input.doubleBox && innerSkipped) {
    warnings.push('Some boxes are too small for a double-box inner frame — widen boxes or reduce inner inset.');
  }

  // Group identical 45° outside long-point miter cuts
  const miterCuts: MiterCutGroup[] = [];
  const allPiecesIn: number[] = [];

  const addCutGroup = (label: string, tier: string, qty: number, lengthIn: number) => {
    if (qty <= 0 || lengthIn <= 0.5) return;
    miterCuts.push({ label, tier, qty, lengthIn, subtotalIn: qty * lengthIn });
    for (let i = 0; i < qty; i++) allPiecesIn.push(lengthIn);
  };

  const upperOuter = boxes.filter((b) => b.tier === 'upper' && !b.isInner);
  const upperInner = boxes.filter((b) => b.tier === 'upper' && b.isInner);
  const lowerOuter = boxes.filter((b) => b.tier === 'lower' && !b.isInner);
  const lowerInner = boxes.filter((b) => b.tier === 'lower' && b.isInner);

  if (upperOuter.length > 0) {
    const tierName = input.tierStyle === 'two-tier' ? 'Upper Outer Frames' : 'Outer Frames';
    addCutGroup(`${tierName} — Top & Bottom Rails`, tierName, upperOuter.length * 2, upperOuter[0].widthIn);
    addCutGroup(`${tierName} — Left & Right Stiles`, tierName, upperOuter.length * 2, upperOuter[0].heightIn);
  }
  if (upperInner.length > 0) {
    const tierName = input.tierStyle === 'two-tier' ? 'Upper Inner Inset Frames' : 'Inner Inset Frames';
    addCutGroup(`${tierName} — Top & Bottom Rails`, tierName, upperInner.length * 2, upperInner[0].widthIn);
    addCutGroup(`${tierName} — Left & Right Stiles`, tierName, upperInner.length * 2, upperInner[0].heightIn);
  }
  if (lowerOuter.length > 0) {
    addCutGroup('Lower Wainscot Frames — Top & Bottom Rails', 'Lower Outer Frames', lowerOuter.length * 2, lowerOuter[0].widthIn);
    addCutGroup('Lower Wainscot Frames — Left & Right Stiles', 'Lower Outer Frames', lowerOuter.length * 2, lowerOuter[0].heightIn);
  }
  if (lowerInner.length > 0) {
    addCutGroup('Lower Inner Inset — Top & Bottom Rails', 'Lower Inner Inset', lowerInner.length * 2, lowerInner[0].widthIn);
    addCutGroup('Lower Inner Inset — Left & Right Stiles', 'Lower Inner Inset', lowerInner.length * 2, lowerInner[0].heightIn);
  }

  const totalMiterPieces = allPiecesIn.length;
  const totalMoldingNetIn = allPiecesIn.reduce((s, p) => s + p, 0);
  const totalMoldingWithWasteIn = totalMoldingNetIn * (1 + wastePct / 100);

  // Panel molding mitered pieces cannot be scarf-spliced mid-box -> allowSplice = false
  const moldingStockOptions = optimizeProfileStock(allPiecesIn, input.unit, wastePct, 0.125, false);
  const bestMoldingStock = pickBestStockOption(moldingStockOptions);

  // Optional horizontal chair rail in two-tier mode (can scarf splice)
  let chairRailStockOptions: StockBoardOption[] | null = null;
  let bestChairRailStock: StockBoardOption | null = null;
  if (input.tierStyle === 'two-tier' && chairRailWidthIn > 0) {
    chairRailStockOptions = optimizeProfileStock([W], input.unit, wastePct, 0.125, true);
    bestChairRailStock = pickBestStockOption(chairRailStockOptions);
  }

  const bradNailsEst = Math.max(20, Math.ceil((totalMoldingNetIn / 12) * 3) + totalMiterPieces * 2);
  const caulkTubesEst = Math.max(1, Math.ceil(totalMoldingNetIn / 600));

  return {
    wallWidthIn: W,
    wallHeightIn: H,
    tierStyle: input.tierStyle,
    columns,
    outerMarginIn,
    stileGapIn,
    railMarginIn,
    baseboardIn,
    crownIn,
    chairRailHeightIn,
    chairRailWidthIn,
    moldingWidthIn,
    doubleBox: input.doubleBox,
    innerInsetIn,
    boxWidthIn,
    upperHeightIn,
    lowerHeightIn,
    columnEdges,
    boxes,
    miterCuts,
    totalMiterPieces,
    totalMoldingNetIn,
    totalMoldingWithWasteIn,
    moldingStockOptions,
    bestMoldingStock,
    chairRailStockOptions,
    bestChairRailStock,
    bradNailsEst,
    caulkTubesEst,
    warnings,
  };
}
