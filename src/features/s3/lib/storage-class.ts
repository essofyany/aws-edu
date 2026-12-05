export type ClassId =
  | "standard"
  | "intelligent-tiering"
  | "standard-ia"
  | "onezone-ia"
  | "glacier-ir"
  | "glacier-flexible"
  | "deep-archive";

export interface StorageClass {
  name: string;
  /** Rough storage price per GB, with S3 Standard as 100. */
  relPrice: number;
  /** Minimum days you are billed for, even if you delete sooner. */
  minDays: number;
  retrieval: string;
  goodFor: string;
}

export const CLASSES: Record<ClassId, StorageClass> = {
  standard: {
    name: "S3 Standard",
    relPrice: 100,
    minDays: 0,
    retrieval: "Milliseconds",
    goodFor:
      "Data that is read all the time: websites, app uploads, anything live.",
  },
  "intelligent-tiering": {
    name: "S3 Intelligent-Tiering",
    relPrice: 100,
    minDays: 0,
    retrieval: "Milliseconds",
    goodFor:
      "Data whose pattern you cannot predict. AWS watches each object and moves it to a cheaper tier when it goes quiet, for a small monitoring fee.",
  },
  "standard-ia": {
    name: "S3 Standard-IA",
    relPrice: 54,
    minDays: 30,
    retrieval: "Milliseconds, with a fee per GB read",
    goodFor:
      "Backups and older files you read about once a month but need at once when you do.",
  },
  "onezone-ia": {
    name: "S3 One Zone-IA",
    relPrice: 43,
    minDays: 30,
    retrieval: "Milliseconds, with a fee per GB read",
    goodFor:
      "Infrequent data you could rebuild, such as thumbnails. It lives in one zone only, so a zone loss can destroy it.",
  },
  "glacier-ir": {
    name: "S3 Glacier Instant Retrieval",
    relPrice: 17,
    minDays: 90,
    retrieval: "Milliseconds, with a higher fee per GB read",
    goodFor:
      "Archives read a few times a year that must still open immediately, like medical images.",
  },
  "glacier-flexible": {
    name: "S3 Glacier Flexible Retrieval",
    relPrice: 16,
    minDays: 90,
    retrieval: "Minutes to hours. You request a restore first",
    goodFor:
      "Archives where waiting is fine: old project files, yearly backups.",
  },
  "deep-archive": {
    name: "S3 Glacier Deep Archive",
    relPrice: 4,
    minDays: 180,
    retrieval: "Around 12 hours or more",
    goodFor:
      "Data you keep because you must, and hope never to read: compliance records.",
  },
};

export const CLASS_IDS = Object.keys(CLASSES) as ClassId[];

export interface Needs {
  access: "daily" | "monthly" | "rarely" | "unknown";
  retrieval: "instant" | "minutes" | "hours";
  /** Could you recreate the data if it were lost? */
  reproducible: boolean;
}

export function recommendClass(needs: Needs): ClassId {
  switch (needs.access) {
    case "unknown":
      return "intelligent-tiering";
    case "daily":
      return "standard";
    case "monthly":
      return needs.reproducible ? "onezone-ia" : "standard-ia";
    case "rarely":
      if (needs.retrieval === "instant") return "glacier-ir";
      return needs.retrieval === "minutes"
        ? "glacier-flexible"
        : "deep-archive";
  }
}

export interface LifecycleRules {
  toIa: boolean;
  toGlacier: boolean;
  expire: boolean;
}

export const LIFECYCLE_DAYS = { toIa: 30, toGlacier: 90, expire: 365 } as const;

export type LifecycleStage =
  | "standard"
  | "standard-ia"
  | "glacier-flexible"
  | "deleted";

/** Where one object sits, `day` days after it was uploaded. */
export function classOnDay(rules: LifecycleRules, day: number): LifecycleStage {
  if (rules.expire && day >= LIFECYCLE_DAYS.expire) return "deleted";
  if (rules.toGlacier && day >= LIFECYCLE_DAYS.toGlacier)
    return "glacier-flexible";
  if (rules.toIa && day >= LIFECYCLE_DAYS.toIa) return "standard-ia";
  return "standard";
}

/** Storage cost accumulated up to `day`, in relative price units per day. */
export function relativeCostToDay(rules: LifecycleRules, day: number): number {
  let total = 0;
  for (let d = 0; d < day; d++) {
    const stage = classOnDay(rules, d);
    if (stage === "deleted") break;
    total += CLASSES[stage].relPrice;
  }
  return total;
}
