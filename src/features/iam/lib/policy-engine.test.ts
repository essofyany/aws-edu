import { describe, expect, it } from "vitest";
import {
  evaluate,
  globMatch,
  type Policy,
  type PolicyRequest,
} from "./policy-engine";

const readReports: Policy = {
  name: "ReadReports",
  statements: [
    {
      effect: "Allow",
      actions: ["s3:GetObject", "s3:ListBucket"],
      resources: ["arn:aws:s3:::acme-reports", "arn:aws:s3:::acme-reports/*"],
    },
  ],
};
const adminAll: Policy = {
  name: "AdminAll",
  statements: [{ effect: "Allow", actions: ["*"], resources: ["*"] }],
};
const protectProd: Policy = {
  name: "ProtectProd",
  statements: [
    {
      effect: "Deny",
      actions: ["s3:Delete*"],
      resources: ["arn:aws:s3:::acme-prod/*"],
    },
  ],
};
const s3Boundary: Policy = {
  name: "S3OnlyBoundary",
  statements: [{ effect: "Allow", actions: ["s3:*"], resources: ["*"] }],
};

const read: PolicyRequest = {
  action: "s3:GetObject",
  resource: "arn:aws:s3:::acme-reports/q3.pdf",
};
const deleteProd: PolicyRequest = {
  action: "s3:DeleteObject",
  resource: "arn:aws:s3:::acme-prod/orders.db",
};
const stopServer: PolicyRequest = {
  action: "ec2:StopInstances",
  resource: "arn:aws:ec2:eu-west-1:123456789012:instance/i-0abc123",
};

describe("globMatch", () => {
  it("matches exact strings and * wildcards", () => {
    expect(globMatch("s3:GetObject", "s3:GetObject")).toBe(true);
    expect(globMatch("s3:Get*", "s3:GetObject")).toBe(true);
    expect(globMatch("*", "anything:AtAll")).toBe(true);
    expect(globMatch("s3:Get*", "s3:PutObject")).toBe(false);
  });

  it("treats regex metacharacters literally", () => {
    expect(globMatch("a.c", "abc")).toBe(false);
    expect(globMatch("a.c", "a.c")).toBe(true);
  });

  it("can ignore case, as IAM does for action names", () => {
    expect(globMatch("s3:getobject", "s3:GetObject")).toBe(false);
    expect(
      globMatch("s3:getobject", "s3:GetObject", { ignoreCase: true }),
    ).toBe(true);
  });
});

describe("evaluate", () => {
  it("denies implicitly when no policy is attached", () => {
    expect(evaluate([], read)).toEqual({
      allowed: false,
      kind: "implicit-deny",
      decidedBy: null,
    });
  });

  it("allows when a statement matches action and resource", () => {
    expect(evaluate([readReports], read)).toEqual({
      allowed: true,
      kind: "allow",
      decidedBy: "ReadReports",
    });
  });

  it("denies implicitly when the action matches but the resource does not", () => {
    const other: PolicyRequest = {
      action: "s3:GetObject",
      resource: "arn:aws:s3:::acme-prod/x",
    };
    expect(evaluate([readReports], other).kind).toBe("implicit-deny");
  });

  it("lets an explicit Deny beat an Allow, whatever the order", () => {
    const expected = {
      allowed: false,
      kind: "explicit-deny",
      decidedBy: "ProtectProd",
    };
    expect(evaluate([adminAll, protectProd], deleteProd)).toEqual(expected);
    expect(evaluate([protectProd, adminAll], deleteProd)).toEqual(expected);
  });

  it("denies when an Allow falls outside the permissions boundary", () => {
    expect(evaluate([adminAll], stopServer, s3Boundary)).toEqual({
      allowed: false,
      kind: "boundary-deny",
      decidedBy: "AdminAll",
    });
  });

  it("allows when both the policy and the boundary permit it", () => {
    expect(evaluate([adminAll], read, s3Boundary).allowed).toBe(true);
  });

  it("does not let a boundary grant anything by itself", () => {
    expect(evaluate([], read, s3Boundary).kind).toBe("implicit-deny");
  });
});
