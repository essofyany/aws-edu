import { beforeEach, describe, expect, it } from "vitest";
import { policiesFor, requestById } from "../data/world";
import { evaluate } from "../lib/policy-engine";
import { useIamStore } from "./iam-store";

describe("iam store", () => {
  beforeEach(() => useIamStore.getState().reset());

  it("starts each person in one group", () => {
    expect(useIamStore.getState().memberships.sara).toEqual(["Admins"]);
  });

  it("adds and removes a group membership", () => {
    const { toggleMembership } = useIamStore.getState();
    toggleMembership("amina", "Auditors");
    expect(useIamStore.getState().memberships.amina).toEqual([
      "Developers",
      "Auditors",
    ]);
    toggleMembership("amina", "Developers");
    expect(useIamStore.getState().memberships.amina).toEqual(["Auditors"]);
  });

  it("takes away Sara's delete on prod once she joins Developers", () => {
    const req = requestById("delprod");
    const before = useIamStore.getState().memberships;
    expect(evaluate(policiesFor(before, "sara"), req).allowed).toBe(true);

    useIamStore.getState().toggleMembership("sara", "Developers");
    const after = useIamStore.getState().memberships;
    expect(evaluate(policiesFor(after, "sara"), req).kind).toBe(
      "explicit-deny",
    );
  });
});
