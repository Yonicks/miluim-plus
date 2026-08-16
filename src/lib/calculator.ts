import ratesData from '../data/rates.json';

export type EmploymentStatus = 'employed' | 'self_employed' | 'student' | 'other';

export type RatesConfig = {
  version: string;
  lastVerifiedDate: string;
  source: string;
  fixedDailyRateNIS: number;
  selfEmployedSupplementPct: number;
  weeklySupplementDaysByRemainder: number[];
  caps: {
    maxDailyNIS: number;
    maxMonthlyNIS: number;
    minMonthlyNIS: number;
    minDailyNIS: number;
    youngWorkerMinDailyNIS: number;
  };
};

export const rates: RatesConfig = ratesData as RatesConfig;

export type CalculatorInput = {
  employmentStatus: EmploymentStatus;
  /** Average gross monthly income in NIS. Required for 'employed' / 'self_employed'; ignored otherwise. */
  avgMonthlyIncome: number | null;
  /** Total number of reserve-service days in this stint (inclusive). */
  serviceDays: number;
};

export type BreakdownKind = 'dailyRate' | 'selfEmployedBonus' | 'weeklySupplement' | 'totalDays';

/**
 * `label` is always Hebrew — it's what goes on the exported PDF summary,
 * which stays Hebrew regardless of the app's display language (it's an
 * Israeli-authority-facing document). `kind` (+ `days` where relevant) is
 * what the in-app UI uses to render a localized label instead.
 */
export type BreakdownLine = { label: string; amount: number; kind: BreakdownKind; days?: number };

export type CalculatorResult = {
  dailyRateNIS: number;
  supplementDays: number;
  effectiveDays: number;
  totalNIS: number;
  cappedByMonthlyMax: boolean;
  breakdown: BreakdownLine[];
};

/**
 * Pure, deterministic reserve-pay estimator.
 * Formula source: btl.gov.il "סכום התגמול" (see rates.json.source), as of rates.json.lastVerifiedDate.
 * This is an ESTIMATE ONLY — never present it as an official/guaranteed figure in the UI.
 */
export function calculateReservePay(
  input: CalculatorInput,
  ratesConfig: RatesConfig = rates
): CalculatorResult {
  if (input.serviceDays <= 0) {
    throw new Error('serviceDays must be a positive integer');
  }

  let baseDailyRate: number;
  let selfEmployedBonus = 0;

  if (input.employmentStatus === 'employed') {
    if (!input.avgMonthlyIncome || input.avgMonthlyIncome <= 0) {
      // No income supplied — fall back to the fixed statutory rate rather than dividing by nothing.
      baseDailyRate = ratesConfig.fixedDailyRateNIS;
    } else {
      baseDailyRate = (input.avgMonthlyIncome * 3) / 90;
    }
  } else if (input.employmentStatus === 'self_employed') {
    if (!input.avgMonthlyIncome || input.avgMonthlyIncome <= 0) {
      baseDailyRate = ratesConfig.fixedDailyRateNIS;
    } else {
      const preSupplementRate = (input.avgMonthlyIncome * 3) / 90;
      selfEmployedBonus = preSupplementRate * ratesConfig.selfEmployedSupplementPct;
      baseDailyRate = preSupplementRate + selfEmployedBonus;
    }
  } else {
    // student / other
    baseDailyRate = ratesConfig.fixedDailyRateNIS;
  }

  const clampedDailyRate = Math.min(
    Math.max(baseDailyRate, ratesConfig.caps.minDailyNIS),
    ratesConfig.caps.maxDailyNIS
  );

  const remainder = input.serviceDays % 7;
  const supplementDays = ratesConfig.weeklySupplementDaysByRemainder[remainder] ?? 0;
  const effectiveDays = input.serviceDays + supplementDays;

  const rawTotal = clampedDailyRate * effectiveDays;
  const totalNIS = Math.min(rawTotal, ratesConfig.caps.maxMonthlyNIS);
  const cappedByMonthlyMax = rawTotal > ratesConfig.caps.maxMonthlyNIS;

  const breakdown: BreakdownLine[] = [
    { label: 'תגמול בסיס יומי', amount: round2(clampedDailyRate), kind: 'dailyRate' },
  ];
  if (selfEmployedBonus > 0) {
    breakdown.push({ label: 'תוספת עצמאים (25%)', amount: round2(selfEmployedBonus), kind: 'selfEmployedBonus' });
  }
  breakdown.push({
    label: `תוספת שבועית (${supplementDays} ימים)`,
    amount: round2(clampedDailyRate * supplementDays),
    kind: 'weeklySupplement',
    days: supplementDays,
  });
  breakdown.push({ label: 'סה״כ ימים לתשלום', amount: round2(effectiveDays), kind: 'totalDays' });

  return {
    dailyRateNIS: round2(clampedDailyRate),
    supplementDays,
    effectiveDays,
    totalNIS: round2(totalNIS),
    cappedByMonthlyMax,
    breakdown,
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
