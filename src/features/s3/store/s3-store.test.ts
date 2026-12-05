import { beforeEach, describe, expect, it } from "vitest";
import { DEFAULT_BUCKET, evaluateAccess } from "../lib/access";
import { useS3Store } from "./s3-store";

describe("s3 store", () => {
  beforeEach(() => useS3Store.getState().reset());

  it("starts as a private bucket", () => {
    expect(useS3Store.getState().bucket).toEqual(DEFAULT_BUCKET);
  });

  it("takes two switches to make the bucket public", () => {
    const { toggle } = useS3Store.getState();
    toggle("publicReadPolicy");
    expect(
      evaluateAccess(useS3Store.getState().bucket, "stranger").allowed,
    ).toBe(false);
    toggle("blockPublicAccess");
    expect(
      evaluateAccess(useS3Store.getState().bucket, "stranger").allowed,
    ).toBe(true);
  });
});
