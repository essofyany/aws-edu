import { describe, expect, it } from "vitest";
import { billing, fate, nextState } from "./lifecycle";

describe("nextState", () => {
  it("moves a running instance", () => {
    expect(nextState("running", "reboot")).toBe("running");
    expect(nextState("running", "stop")).toBe("stopped");
    expect(nextState("running", "terminate")).toBe("terminated");
  });

  it("only lets a stopped instance start or terminate", () => {
    expect(nextState("stopped", "start")).toBe("running");
    expect(nextState("stopped", "terminate")).toBe("terminated");
    expect(nextState("stopped", "reboot")).toBeNull();
    expect(nextState("stopped", "stop")).toBeNull();
  });

  it("refuses impossible moves", () => {
    expect(nextState("running", "start")).toBeNull();
    expect(nextState("terminated", "start")).toBeNull();
  });
});

describe("fate", () => {
  it("keeps disks and addresses through a reboot, but not memory", () => {
    expect(fate("reboot", "rootVolume").kept).toBe(true);
    expect(fate("reboot", "instanceStore").kept).toBe(true);
    expect(fate("reboot", "publicIp").kept).toBe(true);
    expect(fate("reboot", "memory").kept).toBe(false);
  });

  it("stop keeps EBS, wipes the instance store and releases the public IP", () => {
    expect(fate("stop", "rootVolume").kept).toBe(true);
    expect(fate("stop", "dataVolume").kept).toBe(true);
    expect(fate("stop", "instanceStore").kept).toBe(false);
    expect(fate("stop", "publicIp").kept).toBe(false);
    expect(fate("stop", "elasticIp").kept).toBe(true);
    expect(fate("stop", "privateIp").kept).toBe(true);
  });

  it("terminate deletes the root volume but not an extra data volume", () => {
    expect(fate("terminate", "rootVolume").kept).toBe(false);
    expect(fate("terminate", "dataVolume").kept).toBe(true);
    expect(fate("terminate", "privateIp").kept).toBe(false);
    expect(fate("terminate", "elasticIp").kept).toBe(true);
  });

  it("always explains itself", () => {
    expect(fate("stop", "instanceStore").why.length).toBeGreaterThan(20);
  });
});

describe("billing", () => {
  it("charges compute only while running, storage until terminated", () => {
    expect(billing("running")).toEqual({ compute: true, storage: true });
    expect(billing("stopped")).toEqual({ compute: false, storage: true });
    expect(billing("terminated")).toEqual({ compute: false, storage: false });
  });
});
