export type StorageConfig = "standard" | "io-optimized";

/** AWS's rule of thumb: I/O-optimized pays off once I/O is more than this share of the bill. */
export const IO_BREAK_EVEN_PERCENT = 25;

export function cheaperStorage(ioSharePercent: number): StorageConfig {
  return ioSharePercent > IO_BREAK_EVEN_PERCENT ? "io-optimized" : "standard";
}

/**
 * Both configurations for the same cluster, with the standard bill as 100.
 * I/O-optimized drops the I/O charge and raises the rest so that the two
 * meet at the break-even share. Illustrative, not a price list.
 */
export function relativeBill(ioSharePercent: number): {
  standard: number;
  ioOptimized: number;
} {
  const markup = 100 / (100 - IO_BREAK_EVEN_PERCENT);
  return {
    standard: 100,
    ioOptimized: Math.round((100 - ioSharePercent) * markup),
  };
}

/** Point-in-time restore reaches back as far as the backup retention period. */
export function canRestore(retentionDays: number, daysAgo: number): boolean {
  return daysAgo <= retentionDays;
}

export type MigrationApproach = "offline" | "online" | "hybrid";

/** AWS's guidance: offline if downtime is fine, otherwise online, or hybrid above about 1 TB. */
export function migrationApproach(input: {
  sizeGb: number;
  downtimeOk: boolean;
}): MigrationApproach {
  if (input.downtimeOk) return "offline";
  return input.sizeGb > 1000 ? "hybrid" : "online";
}
