import { Stint } from './storage';

/**
 * A calculation is shown on the Results screen before the user chooses to
 * save it. Rather than round-tripping the whole object through a URL param,
 * we keep the most recent draft in memory — simple, and this is exactly the
 * kind of ephemeral state that doesn't need to survive an app kill anyway.
 */
let currentDraft: Stint | null = null;

export function setDraftStint(stint: Stint): void {
  currentDraft = stint;
}

export function getDraftStint(): Stint | null {
  return currentDraft;
}

export function clearDraftStint(): void {
  currentDraft = null;
}
