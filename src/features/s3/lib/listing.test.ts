import { describe, expect, it } from "vitest";
import { listObjects } from "./listing";

const keys = [
  "readme.txt",
  "2025/q4/report.pdf",
  "2026/q1/report.pdf",
  "2026/q1/data.csv",
  "2026/q2/report.pdf",
  "logs/app.log",
];

describe("listObjects", () => {
  it("shows top-level objects and invents folders from the delimiter", () => {
    expect(listObjects(keys, "")).toEqual({
      folders: ["2025/", "2026/", "logs/"],
      objects: ["readme.txt"],
    });
  });

  it("descends by prefix", () => {
    expect(listObjects(keys, "2026/")).toEqual({
      folders: ["2026/q1/", "2026/q2/"],
      objects: [],
    });
    expect(listObjects(keys, "2026/q1/")).toEqual({
      folders: [],
      objects: ["2026/q1/data.csv", "2026/q1/report.pdf"],
    });
  });

  it("matches any prefix, not only folder-shaped ones", () => {
    expect(listObjects(keys, "2026/q").folders).toEqual([
      "2026/q1/",
      "2026/q2/",
    ]);
    expect(listObjects(keys, "re").objects).toEqual(["readme.txt"]);
  });

  it("returns nothing for a prefix no key has", () => {
    expect(listObjects(keys, "photos/")).toEqual({ folders: [], objects: [] });
  });
});
