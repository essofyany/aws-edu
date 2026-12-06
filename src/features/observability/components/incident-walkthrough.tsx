import {
  type Actor,
  type WalkStep,
  Walkthrough,
} from "@/components/walkthrough";

const ACTORS: readonly Actor[] = [
  { name: "Alarm", note: "something is wrong" },
  { name: "Metrics", note: "how bad, since when" },
  { name: "Logs", note: "what exactly" },
  { name: "CloudTrail", note: "what changed" },
];

const STEPS: readonly WalkStep[] = [
  {
    actor: 0,
    title: "10:12, the phone buzzes",
    text: "The alarm on the load balancer's 5xx errors went into ALARM and sent a notification. It says that something is wrong, and nothing more.",
    wire: "ALARM api-5xx · HTTPCode_Target_5XX_Count > 10 for 2 of 3 minutes",
  },
  {
    actor: 1,
    title: "The dashboard shows the shape",
    text: "Response time at the 99th percentile tripled at 09:45. The number of healthy tasks keeps dropping from four to two and back. Tasks are dying and being replaced.",
    wire: "TargetResponseTime p99: 0.3 s → 2.9 s · HealthyHostCount: 4 ↔ 2",
  },
  {
    actor: 1,
    title: "Container Insights shows which tasks",
    text: "The service average looks fine, which is why nobody noticed earlier. Per task, memory climbs to 100% and then the task disappears. That pattern is a task being killed for running out of memory.",
    wire: "task 4f1c memory: 61% → 84% → 100% → gone",
  },
  {
    actor: 2,
    title: "The logs say what the tasks were doing",
    text: "One Logs Insights query, errors counted by route, puts almost all of them on a single endpoint, with the same message each time.",
    wire: 'filter level = "ERROR" | stats count(*) by route   →   /export 96%',
  },
  {
    actor: 3,
    title: "CloudTrail says what changed",
    text: "Searching for changes to the service just before 09:45 finds a deployment: a new task definition revision, three minutes earlier.",
    wire: "09:42 amina UpdateService acme-api → task definition acme-api:42",
  },
  {
    actor: 0,
    title: "Roll back, and the alarm clears",
    text: "The service is pointed back at revision 41. Errors stop, and the alarm returns to OK by itself. The export feature needs more memory or a streaming rewrite before it ships again.",
    wire: "10:26 OK api-5xx",
  },
];

export function IncidentWalkthrough() {
  return <Walkthrough actors={ACTORS} steps={STEPS} />;
}
