import { type Situation, SituationPicker } from "@/components/situation-picker";

const SITUATIONS: readonly Situation[] = [
  {
    label: "An ordinary change to an API",
    use: "a rolling update with the circuit breaker",
    why: "New tasks replace old ones a few at a time. It needs no extra setup and costs nothing extra. For a short while both versions answer requests, so the change must be compatible with the previous version.",
  },
  {
    label: "I want to test the new version before any user sees it",
    use: "blue/green",
    why: "ECS starts a complete second set of tasks, the green one, next to the running blue set. You can test green through a separate listener, then switch all traffic at once. Going back is a switch too.",
  },
  {
    label: "Let a few users try it first",
    use: "canary",
    why: "A small share of traffic, such as 10 percent, goes to the new version for a set time. If its alarms stay quiet, the rest follows. A bad release hurts one user in ten.",
  },
  {
    label: "Move traffic over gradually",
    use: "linear",
    why: "Traffic shifts in equal steps with a pause between them, for example 20 percent every few minutes. Slower than a canary, and it gives a slow-growing problem time to show.",
  },
  {
    label: "The release needs a database change",
    use: "a one-off migration task, then a rolling update",
    why: "Run the migration as a separate ECS task before updating the service, and make it compatible with the code that is still running. Then a rollback of the code does not need a rollback of the data.",
  },
];

export function StrategyPicker() {
  return <SituationPicker situations={SITUATIONS} />;
}
