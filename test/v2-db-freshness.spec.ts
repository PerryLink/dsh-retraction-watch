import { describe, expect, it } from 'vitest';
import { checkRetractionDbFreshness } from '../src/v2-db-freshness.js';

describe('dsh-retraction-watch v2 stale DB warning', () => {
  it('emits Stale Retraction DB Warning when snapshot exceeds maxAgeDays', () => {
    const fresh = checkRetractionDbFreshness({
      lastSyncedIso: '2026-12-15T00:00:00Z',
      nowIso: '2026-12-18T00:00:00Z',
      maxAgeDays: 14,
    });
    expect(fresh.stale).toBe(false);
    expect(fresh.warning).toBeUndefined();

    const stale = checkRetractionDbFreshness({
      lastSyncedIso: '2026-11-01T00:00:00Z',
      nowIso: '2026-12-18T00:00:00Z',
      maxAgeDays: 14,
    });
    expect(stale.stale).toBe(true);
    expect(stale.warning).toContain('Stale Retraction DB Warning');
  });
});
