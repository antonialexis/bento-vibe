import { DEFAULT_BENTO_STATE, type BentoState } from '../types/bento';
import { sanitizeBentoState } from './sanitize';

export const BENTO_STORAGE_KEY = 'bentovibe:state:v1';

export function loadBentoFromStorage(): BentoState {
  if (typeof window === 'undefined') {
    return sanitizeBentoState(DEFAULT_BENTO_STATE);
  }
  try {
    const raw = window.localStorage.getItem(BENTO_STORAGE_KEY);
    if (!raw) return sanitizeBentoState(DEFAULT_BENTO_STATE);
    const parsed: unknown = JSON.parse(raw);
    return sanitizeBentoState(parsed);
  } catch {
    return sanitizeBentoState(DEFAULT_BENTO_STATE);
  }
}

export function saveBentoToStorage(state: BentoState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BENTO_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode write errors
  }
}
