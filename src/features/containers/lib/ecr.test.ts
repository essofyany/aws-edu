import { describe, expect, it } from "vitest";
import { newRepository, pushImage, untaggedImages } from "./ecr";

describe("pushImage", () => {
  it("stores a new image under its tag", () => {
    const { repo, error } = pushImage(
      newRepository(false),
      "1.4.2",
      "sha256:aaa",
    );
    expect(error).toBeNull();
    expect(repo.tags).toEqual({ "1.4.2": "sha256:aaa" });
    expect(repo.images).toEqual(["sha256:aaa"]);
  });

  it("lets a mutable tag move to a new image, leaving the old one untagged", () => {
    let repo = pushImage(newRepository(false), "latest", "sha256:aaa").repo;
    repo = pushImage(repo, "latest", "sha256:bbb").repo;
    expect(repo.tags.latest).toBe("sha256:bbb");
    expect(untaggedImages(repo)).toEqual(["sha256:aaa"]);
  });

  it("refuses to move a tag in an immutable repository", () => {
    const first = pushImage(newRepository(true), "1.4.2", "sha256:aaa").repo;
    const second = pushImage(first, "1.4.2", "sha256:bbb");
    expect(second.error).toContain("ImageTagAlreadyExistsException");
    expect(second.repo).toEqual(first);
  });

  it("still accepts new tags in an immutable repository", () => {
    const first = pushImage(newRepository(true), "1.4.2", "sha256:aaa").repo;
    expect(pushImage(first, "1.4.3", "sha256:bbb").error).toBeNull();
  });

  it("can give one image several tags", () => {
    let repo = pushImage(newRepository(false), "1.4.2", "sha256:aaa").repo;
    repo = pushImage(repo, "latest", "sha256:aaa").repo;
    expect(repo.images).toEqual(["sha256:aaa"]);
    expect(untaggedImages(repo)).toEqual([]);
  });
});
