import { calculateReservePay, rates } from '../calculator';

/**
 * These fixtures are hand-derived directly from the documented formula
 * (btl.gov.il, see rates.json.source / lastVerifiedDate) — they verify the
 * code matches the formula, not that the formula itself is still current.
 * Before shipping: spot-check 2-3 of these against a live calculator
 * (e.g. miluim-manager.co.il) as a second, independent sanity check.
 */
describe('calculateReservePay', () => {
  it('employed, 21-day stint (exact multiple of 7 — no weekly supplement)', () => {
    const result = calculateReservePay({
      employmentStatus: 'employed',
      avgMonthlyIncome: 14500,
      serviceDays: 21,
    });
    expect(result.dailyRateNIS).toBeCloseTo(483.33, 2);
    expect(result.supplementDays).toBe(0);
    expect(result.effectiveDays).toBe(21);
    expect(result.totalNIS).toBeCloseTo(10150.0, 1);
    expect(result.cappedByMonthlyMax).toBe(false);
  });

  it('employed, 22-day stint (remainder 1 -> +0.4 day supplement)', () => {
    const result = calculateReservePay({
      employmentStatus: 'employed',
      avgMonthlyIncome: 14500,
      serviceDays: 22,
    });
    expect(result.supplementDays).toBeCloseTo(0.4, 5);
    expect(result.effectiveDays).toBeCloseTo(22.4, 5);
    expect(result.totalNIS).toBeCloseTo(10826.67, 1);
  });

  it('self-employed gets the +25% supplement on top of the base rate', () => {
    const result = calculateReservePay({
      employmentStatus: 'self_employed',
      avgMonthlyIncome: 10000,
      serviceDays: 7,
    });
    expect(result.dailyRateNIS).toBeCloseTo(416.67, 2);
    expect(result.totalNIS).toBeCloseTo(2916.67, 1);
    expect(result.breakdown.some((b) => b.label.includes('עצמאים'))).toBe(true);
  });

  it('student/unknown-income falls back to the fixed statutory daily rate', () => {
    const result = calculateReservePay({
      employmentStatus: 'student',
      avgMonthlyIncome: null,
      serviceDays: 5,
    });
    expect(result.dailyRateNIS).toBe(rates.fixedDailyRateNIS);
    expect(result.effectiveDays).toBeCloseTo(7, 5); // 5 + 2.0 supplement (remainder 5)
    expect(result.totalNIS).toBeCloseTo(2301.32, 1);
  });

  it('clamps an unrealistically high income to the max daily rate', () => {
    const result = calculateReservePay({
      employmentStatus: 'employed',
      avgMonthlyIncome: 100000,
      serviceDays: 1,
    });
    expect(result.dailyRateNIS).toBe(rates.caps.maxDailyNIS);
  });

  it('clamps a long, high-income stint to the max monthly total and flags it', () => {
    const result = calculateReservePay({
      employmentStatus: 'employed',
      avgMonthlyIncome: 100000,
      serviceDays: 30,
    });
    expect(result.totalNIS).toBe(rates.caps.maxMonthlyNIS);
    expect(result.cappedByMonthlyMax).toBe(true);
  });

  it('employed with no income supplied falls back to the fixed rate instead of dividing by zero', () => {
    const result = calculateReservePay({
      employmentStatus: 'employed',
      avgMonthlyIncome: null,
      serviceDays: 3,
    });
    expect(result.dailyRateNIS).toBe(rates.fixedDailyRateNIS);
  });

  it('throws on non-positive service days rather than silently returning zero', () => {
    expect(() =>
      calculateReservePay({ employmentStatus: 'employed', avgMonthlyIncome: 10000, serviceDays: 0 })
    ).toThrow();
  });
});
