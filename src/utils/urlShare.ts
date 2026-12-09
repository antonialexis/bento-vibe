import {
  compressToEncodedURIComponent,
  decompressFromEncodedURIComponent,
} from 'lz-string';
import type { BentoState } from '../types/bento';
import { isBentoEnvelope, sanitizeBentoState } from './sanitize';

export const SHARE_HASH_PREFIX = '#v=';

export function hasShareHash(hash: string): boolean {
  const trimmed = hash.trim();
  return trimmed.startsWith(SHARE_HASH_PREFIX) || trimmed.startsWith('v=');
}

function extractSharePayload(hash: string): string | null {
  const trimmed = hash.trim();
  if (trimmed.startsWith(SHARE_HASH_PREFIX)) {
    return trimmed.slice(SHARE_HASH_PREFIX.length);
  }
  if (trimmed.startsWith('v=')) {
    return trimmed.slice(2);
  }
  return null;
}

export function encodeBentoToHash(state: BentoState): string {
  const normalized = sanitizeBentoState(state);
  const compressed = compressToEncodedURIComponent(JSON.stringify(normalized));
  return `${SHARE_HASH_PREFIX}${compressed}`;
}

export function decodeBentoFromHash(hash: string): BentoState | null {
  const payload = extractSharePayload(hash);
  if (!payload) return null;

  try {
    const decompressed = decompressFromEncodedURIComponent(payload);
    if (!decompressed) return null;

    const parsed: unknown = JSON.parse(decompressed);
    if (!isBentoEnvelope(parsed)) return null;

    return sanitizeBentoState(parsed);
  } catch {
    return null;
  }
}
