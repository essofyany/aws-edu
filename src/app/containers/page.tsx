import type { Metadata } from "next";
import { type ChapterLink, ChapterRail } from "@/components/chapter-rail";
import { Bench, Chapter, Note, SubHeading } from "@/components/ui";
import { CapacityMix } from "@/features/containers/components/capacity-mix";
import { ContainerBlocks } from "@/features/containers/components/container-blocks";
import { ContainersQuiz } from "@/features/containers/components/containers-quiz";
import { DeploymentSim } from "@/features/containers/components/deployment-sim";
import { FargateSize } from "@/features/containers/components/fargate-size";
import { HeroTask } from "@/features/containers/components/hero-task";
import { ImageAddress } from "@/features/containers/components/image-address";
import { PlatformPicker } from "@/features/containers/components/platform-picker";
import { PushWalkthrough } from "@/features/containers/components/push-walkthrough";
import { RequestWalkthrough } from "@/features/containers/components/request-walkthrough";
import { RoleSorter } from "@/features/containers/components/role-sorter";
import { TagDemo } from "@/features/containers/components/tag-demo";
import { TaskTracer } from "@/features/containers/components/task-tracer";
import { TaskdefAnatomy } from "@/features/containers/components/taskdef-anatomy";

export const metadata: Metadata = {
  title: "Containers",
  description:
    "Containers on AWS explained with things you can click: ECR images, ECS task definitions, services, deployments and Fargate.",
};

const CHAPTERS: ChapterLink[] = [
  { id: "start", title: "The question" },
  { id: "map", title: "The map" },
  { id: "registry", title: "ECR and images" },
  { id: "taskdef", title: "Task definitions" },
  { id: "roles", title: "Two roles" },
  { id: "services", title: "Services" },
  { id: "network", title: "Networking" },
  { id: "tracer", title: "Why tasks stop" },
  { id: "capacity", title: "Capacity and cost" },
  { id: "quiz", title: "Quiz" },
];

const CARD = "rounded-lg border border-line bg-bg p-3.5";
const CARD_TITLE = "mb-1.5 text-[17px] font-bold";
const CARD_LIST = "list-disc pl-[18px] text-[15px] text-mute";
const TWO_UP = "grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3";
const SMALL_CARDS =
  "grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-2.5";
const SMALL_CARD =
  "rounded-lg border border-line bg-panel p-3 text-[14.5px] text-mute";
const SMALL_TITLE = "mb-1 block font-display text-base text-ink";

const ECR_FEATURES = [
  [
    "Scan on push",
    "ECR checks each new image against known vulnerabilities and reports what it finds.",
  ],
  [
    "Lifecycle policies",
    "Rules that delete old or untagged images for you, so the registry does not grow, and bill, forever.",
  ],
  [
    "Tag immutability",
    "A setting that stops a tag from ever being moved to another image.",
  ],
  [
    "Pull-through cache",
    "ECR keeps its own copy of images from public registries such as Docker Hub, so your tasks do not depend on them at start-up.",
  ],
] as const;

const STRATEGIES = [
  [
    "Rolling update",
    "The default. Replace tasks a few at a time within the two percentages above.",
  ],
  [
    "Blue/green",
    "Start a full second set, test it, then switch all traffic at once. The old set stays for a quick rollback.",
  ],
  [
    "Canary",
    "Send a small share of traffic to the new version first, watch it, then send the rest.",
  ],
  ["Linear", "Shift traffic in equal steps with a pause between each."],
] as const;

export default function ContainersPage() {
  return (
    <div className="mx-auto grid max-w-[1180px] grid-cols-[minmax(0,1fr)] md:grid-cols-[230px_minmax(0,1fr)]">
      <ChapterRail
        service="Containers"
        caption="AWS field guide · service 05 · ECR, ECS, Fargate"
        chapters={CHAPTERS}
      />
      <main className="min-w-0 px-[clamp(16px,4vw,56px)] pb-24">
        <section
          id="start"
          className="grid scroll-mt-16 grid-cols-[minmax(0,1fr)] gap-[26px] pt-14 pb-10"
        >
          <h1 className="max-w-[13ch] text-[clamp(40px,6.4vw,76px)] font-extrabold tracking-[-0.035em]">
            Will my task <span className="text-accent">start</span>, and{" "}
            <span className="text-accent">stay</span> up?
          </h1>
          <p className="text-[19px] text-mute">
            You already build images. On AWS, three services take one from your
            laptop to production: <b>ECR</b> stores it, <b>ECS</b> runs it and
            keeps it running, and <b>Fargate</b> supplies the machine so you
            never see one. Most of the daily work is one question: the task was
            told to start, so why is it not running?
          </p>
          <HeroTask />
          <p className="text-[15px] text-mute">
            The messages are the stopped reasons ECS really shows. Chapter 07
            walks through all seven stages with every switch exposed.
          </p>
        </section>

        <Chapter id="map" no="01" title="The map">
          <p>
            Ten building blocks. Two are about the image, four about running it,
            one about where it runs, two about permissions and one about
            traffic.
          </p>
          <Bench tag="pick a block">
            <ContainerBlocks />
          </Bench>
          <SubHeading>Where should my container run?</SubHeading>
          <p>
            AWS has several ways to run a container. They differ in how much of
            the machinery you want to own.
          </p>
          <Bench tag="pick your situation">
            <PlatformPicker />
          </Bench>
          <Note>
            ECS itself costs nothing. You pay for what your tasks run on:
            Fargate by the second for the CPU and memory you ask for, or the EC2
            instances underneath.
          </Note>
        </Chapter>

        <Chapter id="registry" no="02" title="ECR and images">
          <p>
            ECR (Elastic Container Registry) is a private Docker registry inside
            your account. Access is plain IAM, images are encrypted, and ECS can
            pull from it without any password. An image there has a long
            address. Click its parts.
          </p>
          <Bench tag="take an image address apart">
            <ImageAddress />
          </Bench>
          <Bench tag="follow one push">
            <PushWalkthrough />
          </Bench>
          <SubHeading>Tags move, digests do not</SubHeading>
          <p>
            A tag is a sticky note on an image, and by default anyone who can
            push may move it. Push a few builds and watch what each tag points
            at. Then switch on immutability and try again.
          </p>
          <Bench tag="push some builds">
            <TagDemo />
          </Bench>
          <div className={SMALL_CARDS}>
            {ECR_FEATURES.map(([name, text]) => (
              <div key={name} className={SMALL_CARD}>
                <b className={SMALL_TITLE}>{name}</b>
                {text}
              </div>
            ))}
          </div>
        </Chapter>

        <Chapter id="taskdef" no="03" title="Task definitions">
          <p>
            A task definition is to ECS what a Compose file is to Docker on your
            laptop: which image, how big, which ports, which settings. It is
            JSON, it is versioned, and nothing runs until a task or service uses
            it. Click a line.
          </p>
          <Bench tag="read a task definition">
            <TaskdefAnatomy />
          </Bench>
          <SubHeading>Sizing a Fargate task</SubHeading>
          <p>
            On Fargate you cannot pick any CPU and memory you like. Each CPU
            size comes with a fixed menu of memory sizes.
          </p>
          <Bench tag="pick a size">
            <FargateSize />
          </Bench>
          <Note>
            Fargate bills per second for the size you declare, from the moment
            the image starts downloading until the task stops. Each task also
            gets 20 GiB of temporary disk that disappears with it.
          </Note>
        </Chapter>

        <Chapter id="roles" no="04" title="Two roles">
          <p>
            Every task can carry two IAM roles, and mixing them up is the most
            common ECS mistake. The <b>execution role</b> is for ECS, to get
            your container started. The <b>task role</b> is for your code, once
            it is running. Sort these six actions.
          </p>
          <Bench tag="which role needs it?">
            <RoleSorter />
          </Bench>
          <Note>
            A quick test: could the call happen before your first line of code
            runs? Then it is the execution role. Does your code make it? Task
            role.
          </Note>
        </Chapter>

        <Chapter id="services" no="05" title="Services">
          <p>
            A lone task is like <code>docker run</code>: when it stops, it is
            gone. A <b>service</b> is the supervisor on top. You give it a task
            definition and a number, and it keeps that many healthy tasks
            running, across zones, for as long as it exists.
          </p>
          <p>
            Deploying means pointing the service at a new task definition
            revision. How it swaps old tasks for new is set by two percentages.
            Change them and watch the rollout.
          </p>
          <Bench tag="roll out a new version">
            <DeploymentSim />
          </Bench>
          <SubHeading>Four ways to deploy</SubHeading>
          <div className={SMALL_CARDS}>
            {STRATEGIES.map(([name, text]) => (
              <div key={name} className={SMALL_CARD}>
                <b className={SMALL_TITLE}>{name}</b>
                {text}
              </div>
            ))}
          </div>
          <Note>
            All four are built into ECS. Blue/green, canary and linear need a
            load balancer, since they work by shifting traffic between two sets
            of tasks.
          </Note>
        </Chapter>

        <Chapter id="network" no="06" title="Networking">
          <p>
            Everything from the VPC guide applies, with one twist: on Fargate
            every task is its own network citizen. Tasks normally live in
            private subnets, and a load balancer in the public subnets is the
            only way in.
          </p>
          <Bench tag="follow one request">
            <RequestWalkthrough />
          </Bench>
          <div className={TWO_UP}>
            <div className={CARD}>
              <h4 className={CARD_TITLE}>
                What a task in a private subnet still needs
              </h4>
              <ul className={CARD_LIST}>
                <li>A way to reach ECR to pull its image.</li>
                <li>A way to reach CloudWatch Logs and Secrets Manager.</li>
                <li>
                  Either one NAT gateway covers all of that, or VPC endpoints do
                  it without the internet.
                </li>
              </ul>
            </div>
            <div className={CARD}>
              <h4 className={CARD_TITLE}>Security groups, two of them</h4>
              <ul className={CARD_LIST}>
                <li>Load balancer: allow 443 from the internet.</li>
                <li>
                  Tasks: allow the app port only from the load balancer&apos;s
                  security group.
                </li>
                <li>
                  Database: allow its port only from the tasks&apos; security
                  group.
                </li>
              </ul>
            </div>
          </div>
        </Chapter>

        <Chapter id="tracer" no="07" title="Why tasks stop">
          <p>
            A task goes through seven stages on its way to serving traffic,
            always in the same order. When one fails, the task stops and ECS
            records a reason. Learn the seven, and a stopped task tells you
            where to look. Break things.
          </p>
          <Bench tag="break a task">
            <TaskTracer />
          </Bench>
          <Note>
            In real life: open the stopped task in the console and read its
            stopped reason, then the container&apos;s logs in CloudWatch. For a
            look inside a running container, ECS Exec gives you a shell without
            SSH.
          </Note>
        </Chapter>

        <Chapter id="capacity" no="08" title="Capacity and cost">
          <p>
            A service scales by changing its task count, usually automatically,
            to keep average CPU or requests per task near a target. Where those
            tasks run is a separate choice, and it decides the bill.
          </p>
          <div className={TWO_UP}>
            <div className={CARD}>
              <h4 className={CARD_TITLE}>Fargate</h4>
              <ul className={CARD_LIST}>
                <li>No servers to see, size or patch.</li>
                <li>Pay per task, per second.</li>
                <li>Each task is isolated on its own.</li>
                <li>No GPUs, and no access to the host.</li>
              </ul>
            </div>
            <div className={CARD}>
              <h4 className={CARD_TITLE}>EC2 capacity</h4>
              <ul className={CARD_LIST}>
                <li>Tasks share instances in your account.</li>
                <li>
                  Pay per instance, full or empty, so it only wins when packed
                  well.
                </li>
                <li>Any instance type, GPUs included.</li>
                <li>ECS Managed Instances removes most of the upkeep.</li>
              </ul>
            </div>
          </div>
          <p>
            Fargate also comes in a <b>Spot</b> flavour: the same tasks at a
            deep discount, which AWS may take back at two minutes&apos; notice.
            A capacity provider strategy mixes the two. Keep a base that is
            always safe and put the rest on Spot.
          </p>
          <Bench tag="mix Fargate and Spot">
            <CapacityMix />
          </Bench>
        </Chapter>

        <Chapter id="quiz" no="09" title="Quiz">
          <p>Seven questions. Each explains itself once you answer.</p>
          <Bench>
            <ContainersQuiz />
          </Bench>
        </Chapter>
      </main>
    </div>
  );
}
