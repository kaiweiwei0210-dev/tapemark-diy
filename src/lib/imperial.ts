export type UnitSystem = 'imperial' | 'metric';

export const IN_TO_CM = 2.54;
export const IN_TO_MM = 25.4;
export const IN_TO_M = 0.0254;

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

/**
 * Formats decimal inches to exact US tape-measure 1/16" reduced fraction (e.g. 14.1875 -> `14 3/16"`).
 */
export function formatSixteenth(inches: number): string {
  if (!Number.isFinite(inches)) return '—';
  const neg = inches < 0;
  const totalSixteenths = Math.round(Math.abs(inches) * 16);
  const whole = Math.floor(totalSixteenths / 16);
  const rem = totalSixteenths % 16;
  const sign = neg ? '-' : '';
  if (rem === 0) return `${sign}${whole}"`;
  const g = gcd(rem, 16);
  const num = rem / g;
  const den = 16 / g;
  if (whole === 0) return `${sign}${num}/${den}"`;
  return `${sign}${whole} ${num}/${den}"`;
}

export function formatFeetInches(inches: number): string {
  if (!Number.isFinite(inches)) return '—';
  const totalSixteenths = Math.round(Math.abs(inches) * 16);
  const roundedIn = totalSixteenths / 16;
  const ft = Math.floor(roundedIn / 12);
  const rem = roundedIn - ft * 12;
  if (ft === 0) return formatSixteenth(rem);
  return `${ft}' ${formatSixteenth(rem)}`;
}

export function formatDimension(inches: number, unit: UnitSystem): string {
  if (unit === 'metric') {
    return `${(Math.round(inches * IN_TO_CM * 10) / 10).toFixed(1)} cm`;
  }
  return formatSixteenth(inches);
}

export function formatDimensionCompact(inches: number, unit: UnitSystem): string {
  if (unit === 'metric') {
    return `${(Math.round(inches * IN_TO_CM * 10) / 10).toFixed(1)}cm`;
  }
  return formatSixteenth(inches);
}

export function formatLinearTotal(inches: number, unit: UnitSystem): string {
  if (unit === 'metric') {
    return `${(inches * IN_TO_M).toFixed(2)} m`;
  }
  return `${(inches / 12).toFixed(1)} ft`;
}

export function formatStockProfileLabel(widthIn: number, unit: UnitSystem): string {
  if (unit === 'metric') {
    return `${Math.round(widthIn * IN_TO_MM)}mm × 19mm trim`;
  }
  if (Math.abs(widthIn - 1.5) < 0.05) return `1×2 (1 1/2" × 3/4")`;
  if (Math.abs(widthIn - 2.5) < 0.05) return `1×3 (2 1/2" × 3/4")`;
  if (Math.abs(widthIn - 3.5) < 0.05) return `1×4 (3 1/2" × 3/4")`;
  if (Math.abs(widthIn - 5.5) < 0.05) return `1×6 (5 1/2" × 3/4")`;
  return `${formatSixteenth(widthIn)} × 3/4" trim`;
}

/**
 * Crisp short badge label for KPI cards — never truncates fractional widths like `2 1/4"`.
 */
export function formatShortProfileBadge(widthIn: number, unit: UnitSystem): string {
  if (unit === 'metric') {
    return `${Math.round(widthIn * IN_TO_MM)}mm`;
  }
  if (Math.abs(widthIn - 1.5) < 0.05) return '1×2';
  if (Math.abs(widthIn - 2.5) < 0.05) return '1×3';
  if (Math.abs(widthIn - 3.5) < 0.05) return '1×4';
  if (Math.abs(widthIn - 5.5) < 0.05) return '1×6';
  return formatSixteenth(widthIn);
}

export interface StockLengthDef {
  lengthIn: number;
  label: string;
  unitLabel: string;
  unitCountPerBoard: number;
}

export const US_STOCK_LENGTHS: StockLengthDef[] = [
  { lengthIn: 96, label: '8-Foot Boards', unitLabel: 'ft', unitCountPerBoard: 8 },
  { lengthIn: 120, label: '10-Foot Boards', unitLabel: 'ft', unitCountPerBoard: 10 },
  { lengthIn: 144, label: '12-Foot Boards', unitLabel: 'ft', unitCountPerBoard: 12 },
  { lengthIn: 192, label: '16-Foot Boards', unitLabel: 'ft', unitCountPerBoard: 16 },
];

export const METRIC_STOCK_LENGTHS: StockLengthDef[] = [
  { lengthIn: 240 / IN_TO_CM, label: '2.4 m Boards', unitLabel: 'm', unitCountPerBoard: 2.4 },
  { lengthIn: 300 / IN_TO_CM, label: '3.0 m Boards', unitLabel: 'm', unitCountPerBoard: 3.0 },
  { lengthIn: 360 / IN_TO_CM, label: '3.6 m Boards', unitLabel: 'm', unitCountPerBoard: 3.6 },
  { lengthIn: 480 / IN_TO_CM, label: '4.8 m Boards', unitLabel: 'm', unitCountPerBoard: 4.8 },
];

export interface StockBoardOption {
  label: string;
  shortLabel: string;
  lengthIn: number;
  unitLabel: string;
  feasible: boolean;
  baseBoards: number;
  boardsWithWaste: number;
  totalStockUnits: number;
  wastePct: number;
  requiresSplice: boolean;
  note?: string;
}

/**
 * First-Fit Decreasing 1D bin packing for a SINGLE stock profile width.
 * Smart Waste Buffer: only adds extra boards when existing packed boards' offcuts
 * do NOT already cover the requested waste allowance (fixes the "Buy 3 boards for a 14ft rail" bug!).
 */
export function optimizeProfileStock(
  pieceLengthsIn: number[],
  unit: UnitSystem,
  wastePct = 10,
  kerfIn = 0.125,
  allowSplice = false,
): StockBoardOption[] {
  const stockDefs = unit === 'metric' ? METRIC_STOCK_LENGTHS : US_STOCK_LENGTHS;
  const cleanPieces = pieceLengthsIn.filter((p) => p > 0.25);
  const maxPiece = cleanPieces.length > 0 ? Math.max(...cleanPieces) : 0;
  const usedIn = cleanPieces.reduce((sum, len) => sum + len, 0);
  const wasteMultiplier = 1 + Math.max(0, wastePct) / 100;

  return stockDefs.map((def) => {
    const shortLabel = unit === 'metric' ? `${def.unitCountPerBoard}m` : `${def.unitCountPerBoard}ft`;
    if (cleanPieces.length === 0) {
      return {
        label: def.label,
        shortLabel,
        lengthIn: def.lengthIn,
        unitLabel: def.unitLabel,
        feasible: true,
        baseBoards: 0,
        boardsWithWaste: 0,
        totalStockUnits: 0,
        wastePct: 0,
        requiresSplice: false,
      };
    }

    if (!allowSplice && maxPiece > def.lengthIn + 0.01) {
      return {
        label: def.label,
        shortLabel,
        lengthIn: def.lengthIn,
        unitLabel: def.unitLabel,
        feasible: false,
        baseBoards: 0,
        boardsWithWaste: 0,
        totalStockUnits: 0,
        wastePct: 100,
        requiresSplice: false,
        note: `Too short for ${formatDimension(maxPiece, unit)} cut`,
      };
    }

    let requiresSplice = false;
    const packPieces: number[] = [];
    for (const p of cleanPieces) {
      if (p > def.lengthIn + 0.01) {
        requiresSplice = true;
        let rem = p;
        while (rem > def.lengthIn + 0.01) {
          packPieces.push(def.lengthIn);
          rem -= def.lengthIn;
        }
        if (rem > 0.25) packPieces.push(rem);
      } else {
        packPieces.push(p);
      }
    }

    const sorted = [...packPieces].sort((a, b) => b - a);
    const bins: number[] = [];
    for (const piece of sorted) {
      let placed = false;
      for (let i = 0; i < bins.length; i++) {
        if (bins[i] + 0.01 >= piece + kerfIn) {
          bins[i] = Math.max(0, bins[i] - (piece + kerfIn));
          placed = true;
          break;
        }
      }
      if (!placed) {
        bins.push(Math.max(0, def.lengthIn - piece));
      }
    }

    const baseBoards = bins.length;
    let boardsWithWaste = baseBoards;
    if (wastePct > 0) {
      const targetLinearIn = usedIn * wasteMultiplier;
      const baseBoughtIn = baseBoards * def.lengthIn;
      if (allowSplice) {
        // Horizontal spliced rail: offcuts CAN be scarf-spliced, so only add extra boards
        // when baseBoughtIn does not already cover targetLinearIn — and never double a single
        // continuous board that already has >=10% spare margin or <=15% waste buffer.
        if (baseBoards === 1 && (wastePct <= 15 || baseBoughtIn >= usedIn * 1.1)) {
          boardsWithWaste = 1;
        } else if (baseBoughtIn < targetLinearIn) {
          boardsWithWaste = Math.ceil(targetLinearIn / def.lengthIn);
        }
      } else {
        // Non-spliced vertical battens / slats / mitered frames: short offcuts CANNOT be spliced
        // into a spare full-length board, so always buffer actual packed board count for miscuts/warps.
        boardsWithWaste = Math.ceil(baseBoards * wasteMultiplier);
      }
    }

    const totalBoughtIn = boardsWithWaste * def.lengthIn;
    const computedWastePct =
      totalBoughtIn > 0 ? Math.max(0, ((totalBoughtIn - usedIn) / totalBoughtIn) * 100) : 0;

    return {
      label: def.label,
      shortLabel,
      lengthIn: def.lengthIn,
      unitLabel: def.unitLabel,
      feasible: true,
      baseBoards,
      boardsWithWaste,
      totalStockUnits: Number((boardsWithWaste * def.unitCountPerBoard).toFixed(1)),
      wastePct: computedWastePct,
      requiresSplice,
    };
  });
}

export function pickBestStockOption(options: StockBoardOption[]): StockBoardOption {
  const feasible = options.filter((o) => o.feasible);
  if (feasible.length === 0) return options[options.length - 1];
  const nonSpliced = feasible.filter((o) => !o.requiresSplice);
  const pool = nonSpliced.length > 0 ? nonSpliced : feasible;
  return pool.reduce((best, cur) => (cur.wastePct < best.wastePct ? cur : best), pool[0]);
}
