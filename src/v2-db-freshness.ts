export const DEFAULT_RETRACTION_DB_MAX_AGE_DAYS = 14;

export interface RetractionDbFreshness {
  stale: boolean;
  ageDays: number;
  maxAgeDays: number;
  warning?: string;
}

/**
 * Evaluates local offline Retraction Watch SQLite/CSV snapshot freshness and emits
 * an explicit Stale Retraction DB Warning when overdue.
 */
export function checkRetractionDbFreshness(input: {
  lastSyncedIso: string;
  nowIso?: string;
  maxAgeDays?: number;
}): RetractionDbFreshness {
  const maxAgeDays = input.maxAgeDays ?? DEFAULT_RETRACTION_DB_MAX_AGE_DAYS;
  const syncedMs = Date.parse(input.lastSyncedIso);
  const nowMs = Date.parse(input.nowIso ?? new Date().toISOString());

  if (!Number.isFinite(syncedMs) || !Number.isFinite(nowMs)) {
    return {
      stale: true,
      ageDays: Infinity,
      maxAgeDays,
      warning: 'Stale Retraction DB Warning: invalid or missing sync timestamp.',
    };
  }

  const ageDays = Math.max(0, (nowMs - syncedMs) / (24 * 60 * 60 * 1000));
  const stale = ageDays > maxAgeDays;
  return {
    stale,
    ageDays: Number(ageDays.toFixed(1)),
    maxAgeDays,
    ...(stale
      ? { warning: `Stale Retraction DB Warning: local snapshot is ${ageDays.toFixed(1)} days old (limit ${maxAgeDays}d). Sync before final submission.` }
      : {}),
  };
}
