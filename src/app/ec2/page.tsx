import type { Metadata } from "next";
import { type ChapterLink, ChapterRail } from "@/components/chapter-rail";
import { Bench, Chapter, Note, SubHeading } from "@/components/ui";
import { ConnectChecker } from "@/features/ec2/components/connect-checker";
import { EbsPuzzle } from "@/features/ec2/components/ebs-puzzle";
import { Ec2Blocks } from "@/features/ec2/components/ec2-blocks";
import { Ec2Quiz } from "@/features/ec2/components/ec2-quiz";
import { HeroFate } from "@/features/ec2/components/hero-fate";
import { LaunchWalkthrough } from "@/features/ec2/components/launch-walkthrough";
import { LifecycleMachine } from "@/features/ec2/components/lifecycle-machine";
import { PricingCompare } from "@/features/ec2/components/pricing-compare";
import { ScalingSim } from "@/features/ec2/components/scaling-sim";
import { TypeDecoder } from "@/features/ec2/components/type-decoder";
import { WorkloadPicker } from "@/features/ec2/components/workload-picker";

export const metadata: Metadata = {
  title: "EC2",
  description:
    "AWS EC2 explained with things you can click: instance types, AMIs, the lifecycle, disks, pricing and scaling.",
};

const CHAPTERS: ChapterLink[] = [
  { id: "start", title: "The question" },
  { id: "map", title: "The map" },
  { id: "types", title: "Instance types" },
  { id: "launch", title: "AMIs and launch" },
  { id: "lifecycle", title: "Lifecycle" },
  { id: "storage", title: "Disks" },
  { id: "connect", title: "Getting in" },
  { id: "pricing", title: "Pricing" },
  { id: "scaling", title: "Scaling" },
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

const VOLUME_TYPES = [
  [
    "gp3",
    "General purpose SSD. The default, and right for most boot disks and applications.",
  ],
  [
    "io2",
    "High-performance SSD for databases that need many guaranteed operations per second.",
  ],
  [
    "st1 and sc1",
    "Hard-disk volumes for large, sequential or rarely read data, at a lower price.",
  ],
] as const;

const PRICING = [
  [
    "On-Demand",
    "No commitment, pay by the second. Use it for anything new, short-lived or unpredictable.",
  ],
  [
    "Savings Plans and Reserved Instances",
    "You commit to steady use for one or three years and get a lower rate. Use them for the base load that never goes away.",
  ],
  [
    "Spot",
    "Spare capacity at a deep discount. AWS can take it back with a two-minute warning, so use it for work that can be interrupted.",
  ],
] as const;

export default function Ec2Page() {
  return (
    <div className="mx-auto grid max-w-[1180px] grid-cols-[minmax(0,1fr)] md:grid-cols-[230px_minmax(0,1fr)]">
      <ChapterRail
        service="EC2"
        caption="AWS field guide · service 03"
        chapters={CHAPTERS}
      />
      <main className="min-w-0 px-[clamp(16px,4vw,56px)] pb-24">
        <section
          id="start"
          className="grid scroll-mt-16 grid-cols-[minmax(0,1fr)] gap-[26px] pt-14 pb-10"
        >
          <h1 className="max-w-[14ch] text-[clamp(40px,6.4vw,76px)] font-extrabold tracking-[-0.035em]">
            What <span className="text-accent">survives</span> when I press this{" "}
            <span className="text-accent">button</span>?
          </h1>
          <p className="text-[19px] text-mute">
            EC2 (Elastic Compute Cloud) rents you servers by the second. They
            are easy to start and just as easy to lose, so the question that
            matters most is what happens to your disk, your address and your
            bill when a server reboots, stops or is terminated.
          </p>
          <HeroFate />
          <p className="text-[15px] text-mute">
            Every answer assumes the default settings. The chapters below
            explain each piece, and chapter 04 lets you press the buttons
            yourself.
          </p>
        </section>

        <Chapter id="map" no="01" title="The map">
          <p>
            A server in AWS is assembled from parts. Some are the machine, some
            are its disks, some let you in, and the last two manage many
            machines at once.
          </p>
          <Bench tag="pick a block">
            <Ec2Blocks />
          </Bench>
          <Note>
            An instance lives in a subnet, behind a security group, and acts
            through an IAM role. The VPC and IAM guides cover those three. Here
            they are just parts you plug in.
          </Note>
        </Chapter>

        <Chapter id="types" no="02" title="Instance types">
          <p>
            AWS offers hundreds of server shapes, each with a name like{" "}
            <code>m7g.large</code>. The name is a code, and once you can read it
            you can size a server without a catalogue. Build one.
          </p>
          <Bench tag="build an instance type">
            <TypeDecoder />
          </Bench>
          <SubHeading>Which family for which job?</SubHeading>
          <Bench tag="pick a workload">
            <WorkloadPicker />
          </Bench>
          <Note>
            Start small. Changing the type later takes a stop, one setting and a
            start, so guessing too low costs minutes and guessing too high costs
            money every hour.
          </Note>
        </Chapter>

        <Chapter id="launch" no="03" title="AMIs and launch">
          <p>
            Every instance starts as a copy of an <b>AMI</b> (Amazon Machine
            Image): a saved disk holding an operating system and whatever was
            installed on it. AWS publishes plain ones such as Amazon Linux and
            Ubuntu, and you can save your own from a server you have set up.
          </p>
          <div className={TWO_UP}>
            <div className={CARD}>
              <h4 className={CARD_TITLE}>Bake it into the AMI</h4>
              <ul className={CARD_LIST}>
                <li>Things that are slow to install and rarely change.</li>
                <li>
                  New servers are ready in seconds, which matters when scaling.
                </li>
                <li>You must build a new image for every change.</li>
              </ul>
            </div>
            <div className={CARD}>
              <h4 className={CARD_TITLE}>Do it in user data</h4>
              <ul className={CARD_LIST}>
                <li>A script that runs once, at first boot.</li>
                <li>
                  Good for the last steps: fetch the newest code, set the
                  environment.
                </li>
                <li>
                  Every boot is slower, and a failing script means a broken
                  server.
                </li>
              </ul>
            </div>
          </div>
          <Bench tag="follow one launch">
            <LaunchWalkthrough />
          </Bench>
        </Chapter>

        <Chapter id="lifecycle" no="04" title="Lifecycle">
          <p>
            An instance is always in one state, and each state bills
            differently. Three buttons move it around. <b>Reboot</b> restarts it
            in place. <b>Stop</b> switches it off and hands the hardware back.{" "}
            <b>Terminate</b> deletes it for good.
          </p>
          <Bench tag="press the buttons">
            <LifecycleMachine />
          </Bench>
          <Note>
            Stopped is not free. The disks are still there and still billed.
            Only a terminated instance with its volumes deleted costs nothing.
          </Note>
        </Chapter>

        <Chapter id="storage" no="05" title="Disks">
          <p>
            An instance can have two kinds of disk, and they behave in opposite
            ways when the server goes away.
          </p>
          <div className={TWO_UP}>
            <div className={CARD}>
              <h4 className={CARD_TITLE}>EBS volume</h4>
              <ul className={CARD_LIST}>
                <li>A network disk, separate from the server.</li>
                <li>Survives a stop, and can outlive the instance.</li>
                <li>Tied to one Availability Zone.</li>
                <li>
                  Backed up with snapshots, which are incremental and regional.
                </li>
              </ul>
            </div>
            <div className={CARD}>
              <h4 className={CARD_TITLE}>Instance store</h4>
              <ul className={CARD_LIST}>
                <li>A disk inside the physical host.</li>
                <li>
                  Very fast, and already included in the price of types that
                  have it.
                </li>
                <li>Wiped on stop, terminate or host failure.</li>
                <li>
                  Only for caches, scratch space and data you can rebuild.
                </li>
              </ul>
            </div>
          </div>
          <p>
            The one EBS rule that surprises everyone is the zone. Try to move a
            volume&apos;s data to a server in another zone.
          </p>
          <Bench tag="move data across zones">
            <EbsPuzzle />
          </Bench>
          <SubHeading>Volume types you will see</SubHeading>
          <div className={SMALL_CARDS}>
            {VOLUME_TYPES.map(([name, text]) => (
              <div key={name} className={SMALL_CARD}>
                <b className={SMALL_TITLE}>{name}</b>
                {text}
              </div>
            ))}
          </div>
        </Chapter>

        <Chapter id="connect" no="06" title="Getting in">
          <p>
            There are two common ways to get a shell on an instance. <b>SSH</b>{" "}
            is the classic one: a network path, an open port and a key file.{" "}
            <b>Session Manager</b> turns it around: the instance calls out to
            AWS, and you connect through AWS with your IAM identity. No open
            port, no key to lose.
          </p>
          <Bench tag="can I connect?">
            <ConnectChecker />
          </Bench>
          <Note>
            Code on the instance needs AWS access too, and the answer is the
            same as in the IAM guide: attach a role. Never copy access keys onto
            a server.
          </Note>
        </Chapter>

        <Chapter id="pricing" no="07" title="Pricing">
          <p>
            The same server has three prices, depending on what you promise AWS.
            The right one depends mostly on how many hours a day the server
            really runs.
          </p>
          <Bench tag="compare the bill">
            <PricingCompare />
          </Bench>
          <div className={SMALL_CARDS}>
            {PRICING.map(([name, text]) => (
              <div key={name} className={SMALL_CARD}>
                <b className={SMALL_TITLE}>{name}</b>
                {text}
              </div>
            ))}
          </div>
        </Chapter>

        <Chapter id="scaling" no="08" title="Scaling">
          <p>
            One big server is a single point of failure, and it is the wrong
            size most of the day. The AWS answer is many small identical servers
            behind a <b>load balancer</b>, managed by an{" "}
            <b>Auto Scaling group</b> that adds and removes them as traffic
            moves.
          </p>
          <Bench tag="send some traffic">
            <ScalingSim />
          </Bench>
          <Note>
            This only works if servers are disposable: built from an AMI,
            configured by user data, with nothing important on their own disks.
            That is why state lives elsewhere, in a database or in S3.
          </Note>
        </Chapter>

        <Chapter id="quiz" no="09" title="Quiz">
          <p>Seven questions. Each explains itself once you answer.</p>
          <Bench>
            <Ec2Quiz />
          </Bench>
        </Chapter>
      </main>
    </div>
  );
}
