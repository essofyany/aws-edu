"use client";

import { useState } from "react";
import { type Check, CheckList } from "@/components/check-list";
import { audit, LEAST_PRIVILEGE, STEPS } from "../lib/permissions";

const PUSH_ACTIONS = STEPS.find((s) => s.id === "push")?.needs ?? [];

const GRANTS: readonly {
  id: string;
  label: string;
  note: string;
  actions: readonly string[];
  extra?: boolean;
}[] = [
  {
    id: "ecr:GetAuthorizationToken",
    label: "ecr:GetAuthorizationToken",
    note: "log Docker in to the registry",
    actions: ["ecr:GetAuthorizationToken"],
  },
  {
    id: "ecr-push",
    label: "The five ECR upload actions",
    note: "on the acme-api repository only",
    actions: PUSH_ACTIONS,
  },
  {
    id: "ecs:RegisterTaskDefinition",
    label: "ecs:RegisterTaskDefinition",
    note: "create the new revision",
    actions: ["ecs:RegisterTaskDefinition"],
  },
  {
    id: "iam:PassRole",
    label: "iam:PassRole",
    note: "on the task's two roles only",
    actions: ["iam:PassRole"],
  },
  {
    id: "ecs:UpdateService",
    label: "ecs:UpdateService",
    note: "on the acme-api service only",
    actions: ["ecs:UpdateService"],
  },
  {
    id: "ecs:DescribeServices",
    label: "ecs:DescribeServices",
    note: "see whether the deployment settled",
    actions: ["ecs:DescribeServices"],
  },
  {
    id: "ecs:*",
    label: "ecs:*",
    note: "everything in ECS",
    actions: ["ecs:*"],
    extra: true,
  },
  {
    id: "iam:*",
    label: "iam:*",
    note: "everything in IAM",
    actions: ["iam:*"],
    extra: true,
  },
  {
    id: "*",
    label: "AdministratorAccess",
    note: "every action on every resource",
    actions: ["*"],
    extra: true,
  },
];

const NEEDED = GRANTS.filter((g) => !g.extra).map((g) => g.id);

const DAMAGE: Record<string, string> = {
  "*": "delete every resource in the account, read every secret, or create new admin users",
  "iam:*":
    "create an administrator for themselves and keep it after the workflow ends",
  "ecs:*":
    "delete the service and the cluster, or run any container they like with the task's role",
};

export function PermissionAudit() {
  const [on, setOn] = useState<readonly string[]>(NEEDED);
  const toggle = (id: string) =>
    setOn(on.includes(id) ? on.filter((x) => x !== id) : [...on, id]);
  const granted = GRANTS.filter((g) => on.includes(g.id)).flatMap(
    (g) => g.actions,
  );
  const result = audit(granted);

  const blockedIndex = result.steps.findIndex((s) => !s.ok);
  const shown =
    blockedIndex === -1
      ? result.steps
      : result.steps.slice(0, blockedIndex + 1);
  const checks: Check[] = shown.map((step, i) => ({
    id: step.id,
    question: STEPS[i].name,
    ok: step.ok,
    detail: step.ok
      ? `Allowed: ${STEPS[i].needs.length === 1 ? STEPS[i].needs[0] : `${STEPS[i].needs.length} actions`}.`
      : `AccessDenied: the role is not authorized to perform ${step.missing[0]}${step.missing.length > 1 ? ` (and ${step.missing.length - 1} more)` : ""}.`,
  }));

  const blocked = STEPS.find((s) => s.id === result.blockedAt);
  const worst = ["*", "iam:*", "ecs:*"].find((e) => result.excess.includes(e));

  return (
    <>
      <div className="flex flex-wrap gap-2.5">
        <button type="button" className="btn" onClick={() => setOn(NEEDED)}>
          Least privilege
        </button>
        <button type="button" className="btn" onClick={() => setOn(["*"])}>
          AdministratorAccess
        </button>
        <button type="button" className="btn" onClick={() => setOn([])}>
          Nothing
        </button>
      </div>
      <div className="grid gap-[18px] md:grid-cols-2">
        <fieldset className="grid content-start gap-1.5">
          <legend className="mb-1.5 font-display font-bold">
            The deploy role allows
          </legend>
          {GRANTS.map((grant) => (
            <label
              key={grant.id}
              className={`flex items-start gap-2.5 rounded-md border px-2.5 py-1.5 text-[14.5px] ${
                grant.extra ? "border-dashed border-line" : "border-line bg-bg"
              }`}
            >
              <input
                type="checkbox"
                data-grant={grant.id}
                className="mt-1 size-[17px] shrink-0"
                checked={on.includes(grant.id)}
                onChange={() => toggle(grant.id)}
              />
              <span className="min-w-0">
                <b className="font-mono text-[13.5px] [overflow-wrap:anywhere]">
                  {grant.label}
                </b>
                <span className="block text-[13.5px] text-mute">
                  {grant.note}
                </span>
              </span>
            </label>
          ))}
        </fieldset>
        <div className="grid content-start gap-2">
          <b className="font-display">The pipeline runs</b>
          <CheckList checks={checks} />
        </div>
      </div>
      <p
        className="border-t border-dashed border-line pt-3.5 text-[15.5px]"
        aria-live="polite"
      >
        <b
          data-testid="perm-verdict"
          className={
            blocked || result.excess.length > 0 ? "text-deny" : "text-allow"
          }
        >
          {blocked
            ? `Blocked at: ${blocked.name}.`
            : result.excess.length > 0
              ? "It deploys, and can do far more than deploy."
              : "It deploys, with nothing to spare."}
        </b>{" "}
        <span className="text-mute">
          {blocked
            ? "The run fails at that step with an AccessDenied error naming the missing action, which tells you exactly what to add."
            : worst
              ? `Anyone who can change a workflow file in this repository can now ${DAMAGE[worst]}.`
              : `These ${LEAST_PRIVILEGE.length} actions are everything a deploy to ECS needs. If the workflow file is tampered with, the worst it can do is deploy a bad image to this one service.`}
        </span>
      </p>
    </>
  );
}
