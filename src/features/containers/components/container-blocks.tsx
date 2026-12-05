import { type Block, BlockPicker } from "@/components/block-picker";

const BLOCKS: readonly Block[] = [
  {
    name: "Image",
    tag: "The packaged app",
    what: "Your application and everything it needs, built once by Docker and frozen. The same image runs on your laptop and in AWS.",
    like: "A sealed shipping container: whatever is inside, every crane can lift it.",
  },
  {
    name: "Repository",
    tag: "Where images are kept",
    what: "A place in ECR (Elastic Container Registry) that stores the versions of one image. You push to it from your build, and ECS pulls from it.",
    like: "The warehouse shelf that holds every version of one product.",
  },
  {
    name: "Cluster",
    tag: "The grouping",
    what: "A named group in ECS (Elastic Container Service) that your tasks and services belong to. With Fargate it holds no servers. It is only a boundary.",
    like: "A department: it owns the work, not the building.",
  },
  {
    name: "Task definition",
    tag: "The recipe",
    what: "A versioned document that says which image to run, how much CPU and memory, which ports, which roles, and where logs go.",
    like: "A recipe card. Nothing is cooked until someone uses it.",
  },
  {
    name: "Task",
    tag: "One running copy",
    what: "A running instance of a task definition: one or more containers started together. A task that stops is gone. It is never restarted, only replaced.",
    like: "One dish cooked from the recipe.",
  },
  {
    name: "Service",
    tag: "The supervisor",
    what: "Keeps a chosen number of tasks running, replaces any that stop, registers them with a load balancer and rolls out new versions.",
    like: "A head chef who keeps four plates on the pass at all times.",
  },
  {
    name: "Fargate",
    tag: "The kitchen you rent",
    what: "Serverless capacity for tasks. You state CPU and memory, AWS finds and patches the machine, and you pay per second for what the task asked for.",
    like: "A fully staffed kitchen rented by the minute.",
  },
  {
    name: "Execution role",
    tag: "ECS's permissions",
    what: "The IAM role ECS itself uses to start your task: pull the image, fetch secrets, send logs.",
    like: "The delivery driver's pass to enter the warehouse.",
  },
  {
    name: "Task role",
    tag: "Your code's permissions",
    what: "The IAM role your application uses while it runs, to call S3, DynamoDB, SQS and so on.",
    like: "The chef's own keys to the pantry.",
  },
  {
    name: "Target group",
    tag: "The guest list for traffic",
    what: "The load balancer's list of healthy task addresses. The service adds each new task and removes each stopping one.",
    like: "The host's list of tables that are ready for guests.",
  },
];

export function ContainerBlocks() {
  return <BlockPicker blocks={BLOCKS} initial={3} />;
}
