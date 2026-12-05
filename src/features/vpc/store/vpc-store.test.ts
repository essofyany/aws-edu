import { beforeEach, describe, expect, it } from "vitest";
import { DEFAULT_NETWORK, trace } from "../lib/packet-trace";
import { useVpcStore } from "./vpc-store";

describe("vpc store", () => {
  beforeEach(() => useVpcStore.getState().reset());

  it("starts with a healthy network", () => {
    expect(useVpcStore.getState().network).toEqual(DEFAULT_NETWORK);
  });

  it("flips one switch at a time", () => {
    useVpcStore.getState().toggle("natGateway");
    const { network } = useVpcStore.getState();
    expect(network.natGateway).toBe(false);
    expect(network.igwAttached).toBe(true);
    expect(trace(network, "app", "internet").reached).toBe(false);
  });

  it("resets", () => {
    useVpcStore.getState().toggle("igwAttached");
    useVpcStore.getState().reset();
    expect(useVpcStore.getState().network.igwAttached).toBe(true);
  });
});
