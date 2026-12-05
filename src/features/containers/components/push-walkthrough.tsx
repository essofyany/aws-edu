import {
  type Actor,
  type WalkStep,
  Walkthrough,
} from "@/components/walkthrough";

const ACTORS: readonly Actor[] = [
  { name: "Your build", note: "laptop or CI" },
  { name: "ECR", note: "private registry" },
  { name: "ECS", note: "starting a task" },
];

const STEPS: readonly WalkStep[] = [
  {
    actor: 0,
    title: "Build the image",
    text: "Docker follows your Dockerfile and produces an image made of layers. Each layer is one step: the base system, your dependencies, your code.",
    wire: "docker build -t acme/api:1.4.2 .",
  },
  {
    actor: 0,
    title: "Log Docker in to ECR",
    text: "ECR does not take a username and password. Your IAM identity asks for a temporary token, valid for 12 hours, and hands it to Docker.",
    wire: "aws ecr get-login-password | docker login --username AWS --password-stdin 123456789012.dkr.ecr.eu-west-1.amazonaws.com",
  },
  {
    actor: 0,
    title: "Tag it with the repository address",
    text: "Docker decides where to push from the image's name, so the name must start with the registry address.",
    wire: "docker tag acme/api:1.4.2 123456789012.dkr.ecr.eu-west-1.amazonaws.com/acme/api:1.4.2",
  },
  {
    actor: 1,
    title: "Push, and only the new layers travel",
    text: "ECR already has the layers that did not change since the last build. Usually only the small layer holding your code is uploaded.",
    wire: "docker push …/acme/api:1.4.2   →   3 layers already exist, 1 pushed",
  },
  {
    actor: 1,
    title: "ECR stores and scans it",
    text: "The image gets a digest, is encrypted at rest, and can be scanned for known vulnerabilities as soon as it arrives.",
    wire: "digest: sha256:4f8a91c2…   scan: 0 critical, 2 medium",
  },
  {
    actor: 2,
    title: "ECS pulls it when a task starts",
    text: "The task definition names the image. ECS uses the task execution role to pull it onto the machine that will run the task.",
    wire: "pull 123456789012.dkr.ecr.eu-west-1.amazonaws.com/acme/api:1.4.2",
  },
];

export function PushWalkthrough() {
  return <Walkthrough actors={ACTORS} steps={STEPS} />;
}
