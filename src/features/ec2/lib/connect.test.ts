import { describe, expect, it } from "vitest";
import { type ConnectSetup, canConnect } from "./connect";

const base: ConnectSetup = {
  publicIp: true,
  sgAllowsSsh: true,
  hasKey: true,
  instanceRole: true,
  outbound: true,
};
const failed = (r: ReturnType<typeof canConnect>) =>
  r.checks.find((c) => !c.ok)?.id;

describe("canConnect", () => {
  it("SSH needs an address, an open port and the key, in that order", () => {
    expect(canConnect("ssh", base).ok).toBe(true);
    expect(failed(canConnect("ssh", { ...base, publicIp: false }))).toBe(
      "address",
    );
    expect(failed(canConnect("ssh", { ...base, sgAllowsSsh: false }))).toBe(
      "port",
    );
    expect(failed(canConnect("ssh", { ...base, hasKey: false }))).toBe("key");
  });

  it("stops at the first failed check", () => {
    const r = canConnect("ssh", { ...base, publicIp: false, hasKey: false });
    expect(r.checks).toHaveLength(1);
  });

  it("Session Manager needs no public IP, open port or key", () => {
    const locked = {
      ...base,
      publicIp: false,
      sgAllowsSsh: false,
      hasKey: false,
    };
    expect(canConnect("ssm", locked).ok).toBe(true);
  });

  it("Session Manager needs an instance role and a way out to the service", () => {
    expect(failed(canConnect("ssm", { ...base, instanceRole: false }))).toBe(
      "role",
    );
    expect(failed(canConnect("ssm", { ...base, outbound: false }))).toBe(
      "outbound",
    );
  });
});
