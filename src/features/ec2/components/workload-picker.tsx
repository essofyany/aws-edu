import { type Situation, SituationPicker } from "@/components/situation-picker";

const WORKLOADS: readonly Situation[] = [
  {
    label: "A small website or a test server",
    use: "a burstable type such as t3.micro or t4g.small",
    why: "It idles most of the time and needs power only in short bursts, which is exactly what the T family is priced for.",
  },
  {
    label: "A typical web application",
    use: "a general purpose type such as m7g.large",
    why: "Steady traffic with no special needs. The M family balances CPU and memory, and Graviton keeps the price down.",
  },
  {
    label: "Video encoding or batch number-crunching",
    use: "a compute optimized type such as c7g.2xlarge",
    why: "The work is limited by CPU, so paying for extra memory would be waste.",
  },
  {
    label: "A database or an in-memory cache",
    use: "a memory optimized type such as r7g.xlarge",
    why: "The data set has to fit in memory to be fast. The R family gives twice the memory of M for each CPU.",
  },
  {
    label: "Training a machine learning model",
    use: "an accelerated type from the G or P families",
    why: "These come with GPUs. They are expensive, so people often run them only for the length of the job.",
  },
];

export function WorkloadPicker() {
  return <SituationPicker situations={WORKLOADS} initial={1} />;
}
