import { create } from "zustand";
import { DEFAULT_NETWORK, type NetworkConfig } from "../lib/packet-trace";

interface VpcState {
  network: NetworkConfig;
  toggle: (key: keyof NetworkConfig) => void;
  reset: () => void;
}

// Shared by the hero question and the packet tracer: break the network
// in one place and the answer changes in both.
export const useVpcStore = create<VpcState>((set) => ({
  network: DEFAULT_NETWORK,
  toggle: (key) =>
    set(({ network }) => ({ network: { ...network, [key]: !network[key] } })),
  reset: () => set({ network: DEFAULT_NETWORK }),
}));
