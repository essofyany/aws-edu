export interface NameRule {
  id: "length" | "characters" | "edges" | "dots" | "ip";
  text: string;
  ok: boolean;
}

/** The naming rules for general purpose buckets, each marked passed or failed. */
export function validateBucketName(name: string): NameRule[] {
  return [
    {
      id: "length",
      text: "Between 3 and 63 characters",
      ok: name.length >= 3 && name.length <= 63,
    },
    {
      id: "characters",
      text: "Only lowercase letters, numbers, dots and hyphens",
      ok: /^[a-z0-9.-]*$/.test(name),
    },
    {
      id: "edges",
      text: "Starts and ends with a letter or number",
      ok: /^[a-z0-9]/.test(name) && /[a-z0-9]$/.test(name),
    },
    { id: "dots", text: "No two dots in a row", ok: !name.includes("..") },
    {
      id: "ip",
      text: "Not shaped like an IP address",
      ok: !/^\d+\.\d+\.\d+\.\d+$/.test(name),
    },
  ];
}

export function isValidBucketName(name: string): boolean {
  return validateBucketName(name).every((rule) => rule.ok);
}
