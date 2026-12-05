import { create } from "zustand";
import { type BucketConfig, DEFAULT_BUCKET } from "../lib/access";

interface S3State {
  bucket: BucketConfig;
  toggle: (key: keyof BucketConfig) => void;
  reset: () => void;
}

// Shared by the hero question and the access simulator.
export const useS3Store = create<S3State>((set) => ({
  bucket: DEFAULT_BUCKET,
  toggle: (key) =>
    set(({ bucket }) => ({ bucket: { ...bucket, [key]: !bucket[key] } })),
  reset: () => set({ bucket: DEFAULT_BUCKET }),
}));
