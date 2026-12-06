export interface Env {
  id: number;
  /** Requests this environment has served. */
  uses: number;
}

export interface Pool {
  envs: Env[];
  /** Environments ever created, for stable IDs. */
  created: number;
}

export function emptyPool(): Pool {
  return { envs: [], created: 0 };
}

/**
 * `n` requests arrive at the same moment. An environment serves one request
 * at a time, so idle ones are reused and the rest are started cold.
 */
export function invoke(
  pool: Pool,
  n: number,
): { pool: Pool; cold: number; warm: number } {
  const warm = Math.min(n, pool.envs.length);
  const cold = n - warm;
  const reused = pool.envs.map((env, i) =>
    i < warm ? { ...env, uses: env.uses + 1 } : env,
  );
  const started = Array.from({ length: cold }, (_, i) => ({
    id: pool.created + i + 1,
    uses: 1,
  }));
  return {
    pool: { envs: [...reused, ...started], created: pool.created + cold },
    cold,
    warm,
  };
}

/** Nothing arrives for a while, and Lambda reclaims the idle environments. */
export function idle(pool: Pool): Pool {
  return { ...pool, envs: [] };
}
