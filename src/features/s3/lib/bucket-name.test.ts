import { describe, expect, it } from "vitest";
import { isValidBucketName, validateBucketName } from "./bucket-name";

const failing = (name: string) =>
  validateBucketName(name)
    .filter((r) => !r.ok)
    .map((r) => r.id);

describe("validateBucketName", () => {
  it("accepts ordinary names", () => {
    expect(isValidBucketName("acme-reports")).toBe(true);
    expect(isValidBucketName("logs.acme.2026")).toBe(true);
  });

  it("checks the length", () => {
    expect(failing("ab")).toContain("length");
    expect(failing("a".repeat(64))).toContain("length");
  });

  it("rejects capitals, underscores and spaces", () => {
    expect(failing("Acme-Reports")).toContain("characters");
    expect(failing("acme_reports")).toContain("characters");
    expect(failing("acme reports")).toContain("characters");
  });

  it("requires a letter or number at both ends", () => {
    expect(failing("-acme")).toContain("edges");
    expect(failing("acme.")).toContain("edges");
  });

  it("rejects two dots in a row and IP-shaped names", () => {
    expect(failing("acme..reports")).toContain("dots");
    expect(failing("192.168.5.4")).toContain("ip");
  });

  it("reports every rule, passed or not", () => {
    expect(validateBucketName("acme-reports")).toHaveLength(5);
  });
});
