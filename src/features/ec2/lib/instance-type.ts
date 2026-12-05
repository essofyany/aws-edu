export interface InstanceType {
  family: string;
  generation: number;
  attributes: string[];
  size: string;
}

export type SizedFamily = "t" | "m" | "c" | "r";

export interface SizeSpec {
  vcpu: number;
  memoryGiB: number;
}

const PATTERN = /^([a-z]+)(\d+)([a-z]*)\.([a-z0-9]+)$/;

export function parseInstanceType(name: string): InstanceType | null {
  const match = PATTERN.exec(name);
  if (!match) return null;
  const [, family, generation, attributes, size] = match;
  return {
    family,
    generation: Number(generation),
    attributes: [...attributes],
    size,
  };
}

// Burstable sizes do not follow the doubling rule below "large".
const BURSTABLE: Record<string, SizeSpec> = {
  micro: { vcpu: 2, memoryGiB: 1 },
  small: { vcpu: 2, memoryGiB: 2 },
  medium: { vcpu: 2, memoryGiB: 4 },
  large: { vcpu: 2, memoryGiB: 8 },
  xlarge: { vcpu: 4, memoryGiB: 16 },
  "2xlarge": { vcpu: 8, memoryGiB: 32 },
};

const VCPU: Record<string, number> = {
  large: 2,
  xlarge: 4,
  "2xlarge": 8,
  "4xlarge": 16,
};
const MEMORY_PER_VCPU: Record<Exclude<SizedFamily, "t">, number> = {
  c: 2,
  m: 4,
  r: 8,
};

export const SIZES: Record<SizedFamily, readonly string[]> = {
  t: Object.keys(BURSTABLE),
  m: Object.keys(VCPU),
  c: Object.keys(VCPU),
  r: Object.keys(VCPU),
};

export function sizeSpec(family: SizedFamily, size: string): SizeSpec | null {
  if (family === "t") return BURSTABLE[size] ?? null;
  const vcpu = VCPU[size];
  return vcpu ? { vcpu, memoryGiB: vcpu * MEMORY_PER_VCPU[family] } : null;
}
