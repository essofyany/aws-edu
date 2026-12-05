import { describe, expect, it } from "vitest";
import { current, emptyObject, put, remove, undelete } from "./versioning";

describe("without versioning", () => {
  it("an overwrite replaces the object and a delete is final", () => {
    let o = put(put(emptyObject(false)));
    expect(o.versions).toHaveLength(1);
    expect(current(o)?.id).toBe("v2");
    o = remove(o);
    expect(o.versions).toHaveLength(0);
    expect(current(o)).toBeNull();
    expect(undelete(o)).toEqual(o);
  });
});

describe("with versioning", () => {
  it("an overwrite keeps the old version underneath", () => {
    const o = put(put(emptyObject(true)));
    expect(o.versions.map((v) => v.id)).toEqual(["v2", "v1"]);
    expect(current(o)?.id).toBe("v2");
  });

  it("a delete only adds a marker on top", () => {
    const o = remove(put(emptyObject(true)));
    expect(o.versions.map((v) => v.kind)).toEqual(["delete-marker", "object"]);
    expect(current(o)).toBeNull();
  });

  it("removing the marker brings the object back", () => {
    const o = undelete(remove(put(emptyObject(true))));
    expect(current(o)?.id).toBe("v1");
    expect(o.versions).toHaveLength(1);
  });

  it("undelete does nothing when the top is not a marker", () => {
    const o = put(emptyObject(true));
    expect(undelete(o)).toEqual(o);
  });
});
