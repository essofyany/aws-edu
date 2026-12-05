import { type Situation, SituationPicker } from "@/components/situation-picker";

const PLATFORMS: readonly Situation[] = [
  {
    label: "I want containers running, no servers to manage",
    use: "ECS on Fargate",
    why: "You describe the task and AWS runs it. No instances to size, patch or scale. This is where most teams should start, and what this guide teaches.",
  },
  {
    label: "A simple web app or API, and I want a URL fast",
    use: "ECS Express Mode",
    why: "One step, starting from an image, creates a Fargate service with a load balancer, HTTPS, auto scaling and a URL. It is plain ECS underneath, so you can customise it later. It replaced App Runner, which closed to new customers in April 2026.",
  },
  {
    label: "I need GPUs, special hardware or the lowest cost at scale",
    use: "ECS on EC2 capacity",
    why: "Tasks run on instances in your account. With **ECS Managed Instances** AWS provisions and patches those instances for you. With your own Auto Scaling group, you do. Either way you can pick instance types and use Savings Plans.",
  },
  {
    label: "My team already runs Kubernetes",
    use: "Amazon EKS",
    why: "EKS is managed Kubernetes. Choose it for the Kubernetes API and ecosystem, not for simplicity: ECS does the same job with far fewer moving parts.",
  },
  {
    label: "Short jobs triggered by events",
    use: "Lambda with a container image",
    why: "Lambda can run an image from ECR for up to 15 minutes per invocation and bills only while it runs. Good for glue code and bursts, not for long-lived services.",
  },
];

export function PlatformPicker() {
  return <SituationPicker situations={PLATFORMS} />;
}
