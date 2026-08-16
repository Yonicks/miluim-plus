import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getStints,
  saveStint,
  deleteStint,
  getStint,
  updateChecklistItem,
  getIsPremium,
  setIsPremium,
  getRemindersEnabled,
  setRemindersEnabled,
  FREE_TIER_STINT_LIMIT,
  Stint,
} from '../storage';

function makeStint(overrides: Partial<Stint> = {}): Stint {
  return {
    id: overrides.id ?? `stint-${Math.random()}`,
    startDateISO: '2026-01-01T00:00:00.000Z',
    endDateISO: '2026-01-10T00:00:00.000Z',
    serviceDays: 10,
    employmentStatus: 'employed',
    avgMonthlyIncome: 14500,
    dependents: 0,
    totalNIS: 5000,
    dailyRateNIS: 500,
    breakdown: [],
    createdAtISO: '2026-01-11T00:00:00.000Z',
    checklist: [{ id: 'a', label: 'Do the thing', done: false }],
    ...overrides,
  };
}

describe('storage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('free tier allows exactly one saved stint, then blocks new saves', async () => {
    expect(FREE_TIER_STINT_LIMIT).toBe(1);

    const first = await saveStint(makeStint({ id: 'first' }));
    expect(first).toEqual({ ok: true });

    const second = await saveStint(makeStint({ id: 'second' }));
    expect(second).toEqual({ ok: false, reason: 'free_tier_limit' });

    const stints = await getStints();
    expect(stints.map((s) => s.id)).toEqual(['first']);
  });

  it('re-saving an already-saved stint (by id) updates it in place, not blocked by the free tier limit', async () => {
    await saveStint(makeStint({ id: 'a', totalNIS: 100 }));
    const result = await saveStint(makeStint({ id: 'a', totalNIS: 200 }));
    expect(result).toEqual({ ok: true });

    const stint = await getStint('a');
    expect(stint?.totalNIS).toBe(200);
  });

  it('premium users can save past the free tier limit', async () => {
    await setIsPremium(true);
    await saveStint(makeStint({ id: 'a' }));
    const result = await saveStint(makeStint({ id: 'b' }));
    expect(result).toEqual({ ok: true });
    expect(await getIsPremium()).toBe(true);
  });

  it('deleteStint removes only the targeted stint', async () => {
    await setIsPremium(true);
    await saveStint(makeStint({ id: 'a' }));
    await saveStint(makeStint({ id: 'b' }));

    await deleteStint('a');

    const stints = await getStints();
    expect(stints.map((s) => s.id)).toEqual(['b']);
  });

  it('updateChecklistItem patches only the targeted item on the targeted stint', async () => {
    await saveStint(makeStint({ id: 'a' }));
    await updateChecklistItem('a', 'a', { done: true, reminderSet: true });

    const stint = await getStint('a');
    expect(stint?.checklist[0]).toMatchObject({ done: true, reminderSet: true });
  });

  it('remindersEnabled defaults to true and persists once set', async () => {
    expect(await getRemindersEnabled()).toBe(true);
    await setRemindersEnabled(false);
    expect(await getRemindersEnabled()).toBe(false);
  });

  it('getStints degrades to an empty array instead of throwing on corrupt storage', async () => {
    await AsyncStorage.setItem('@miluimplus/stints', 'not json{{{');
    await expect(getStints()).resolves.toEqual([]);
  });
});
