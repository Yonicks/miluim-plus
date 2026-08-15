import AsyncStorage from '@react-native-async-storage/async-storage';
import { BreakdownLine, EmploymentStatus } from './calculator';

export type ChecklistItem = {
  id: string;
  label: string;
  dueDateISO?: string;
  done: boolean;
  reminderSet?: boolean;
};

export type Stint = {
  id: string;
  startDateISO: string;
  endDateISO: string;
  serviceDays: number;
  employmentStatus: EmploymentStatus;
  avgMonthlyIncome: number | null;
  dependents: number;
  totalNIS: number;
  dailyRateNIS: number;
  breakdown: BreakdownLine[];
  createdAtISO: string;
  checklist: ChecklistItem[];
};

const KEYS = {
  stints: '@miluimplus/stints',
  onboarded: '@miluimplus/onboarded',
  isPremium: '@miluimplus/isPremium',
  language: '@miluimplus/language',
  remindersEnabled: '@miluimplus/remindersEnabled',
} as const;

const FREE_TIER_STINT_LIMIT = 1;

/** All storage calls degrade gracefully (log + fallback) rather than throwing into the UI. */
async function safeGet<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch (e) {
    console.warn(`[storage] failed to read ${key}`, e);
    return fallback;
  }
}

async function safeSet(key: string, value: unknown): Promise<boolean> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    console.warn(`[storage] failed to write ${key}`, e);
    return false;
  }
}

export async function getStints(): Promise<Stint[]> {
  const stints = await safeGet<Stint[]>(KEYS.stints, []);
  return stints.sort((a, b) => (a.createdAtISO < b.createdAtISO ? 1 : -1));
}

export type SaveStintResult = { ok: true } | { ok: false; reason: 'free_tier_limit' };

export async function saveStint(stint: Stint): Promise<SaveStintResult> {
  const existing = await getStints();
  const isPremium = await getIsPremium();
  const alreadySaved = existing.some((s) => s.id === stint.id);

  if (!alreadySaved && !isPremium && existing.length >= FREE_TIER_STINT_LIMIT) {
    return { ok: false, reason: 'free_tier_limit' };
  }

  const next = alreadySaved
    ? existing.map((s) => (s.id === stint.id ? stint : s))
    : [...existing, stint];

  await safeSet(KEYS.stints, next);
  return { ok: true };
}

export async function deleteStint(id: string): Promise<void> {
  const existing = await getStints();
  await safeSet(KEYS.stints, existing.filter((s) => s.id !== id));
}

export async function getStint(id: string): Promise<Stint | undefined> {
  const stints = await getStints();
  return stints.find((s) => s.id === id);
}

export async function updateChecklistItem(
  stintId: string,
  itemId: string,
  patch: Partial<ChecklistItem>
): Promise<void> {
  const stints = await getStints();
  const next = stints.map((s) =>
    s.id === stintId
      ? { ...s, checklist: s.checklist.map((c) => (c.id === itemId ? { ...c, ...patch } : c)) }
      : s
  );
  await safeSet(KEYS.stints, next);
}

export async function getHasOnboarded(): Promise<boolean> {
  return safeGet<boolean>(KEYS.onboarded, false);
}

export async function setHasOnboarded(value: boolean): Promise<void> {
  await safeSet(KEYS.onboarded, value);
}

export async function getIsPremium(): Promise<boolean> {
  return safeGet<boolean>(KEYS.isPremium, false);
}

export async function setIsPremium(value: boolean): Promise<void> {
  await safeSet(KEYS.isPremium, value);
}

export async function getLanguage(): Promise<'he' | 'en'> {
  return safeGet<'he' | 'en'>(KEYS.language, 'he');
}

export async function setLanguage(value: 'he' | 'en'): Promise<void> {
  await safeSet(KEYS.language, value);
}

export async function getRemindersEnabled(): Promise<boolean> {
  return safeGet<boolean>(KEYS.remindersEnabled, true);
}

export async function setRemindersEnabled(value: boolean): Promise<void> {
  await safeSet(KEYS.remindersEnabled, value);
}

export { FREE_TIER_STINT_LIMIT };
