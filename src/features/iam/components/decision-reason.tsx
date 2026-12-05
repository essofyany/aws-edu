import type { Decision } from "../lib/policy-engine";

export function DecisionReason({
  decision,
  who,
}: {
  decision: Decision;
  who?: string;
}) {
  const by = <b className="text-ink">{decision.decidedBy}</b>;
  switch (decision.kind) {
    case "allow":
      return <>{by} has an Allow that matches, and nothing denies it.</>;
    case "explicit-deny":
      return (
        <>{by} contains an explicit Deny. A Deny always beats every Allow.</>
      );
    case "boundary-deny":
      return (
        <>
          {by} allows it, but the permissions boundary does not, so the request
          stays denied.
        </>
      );
    case "implicit-deny":
      return (
        <>
          No policy {who ? `attached to ${who}` : "in play"} allows this. With
          no Allow, the default answer is deny (an implicit deny).
        </>
      );
  }
}
