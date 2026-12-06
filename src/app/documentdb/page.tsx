import type { Metadata } from "next";
import { type ChapterLink, ChapterRail } from "@/components/chapter-rail";
import { Bench, Chapter, Chip, Note, SubHeading } from "@/components/ui";
import { ClusterPicker } from "@/features/documentdb/components/cluster-picker";
import { CompatMatrix } from "@/features/documentdb/components/compat-matrix";
import { ConnString } from "@/features/documentdb/components/conn-string";
import { ConnectChecker } from "@/features/documentdb/components/connect-checker";
import { DocdbBlocks } from "@/features/documentdb/components/docdb-blocks";
import { DocdbQuiz } from "@/features/documentdb/components/docdb-quiz";
import { FailureSim } from "@/features/documentdb/components/failure-sim";
import { HeroCompat } from "@/features/documentdb/components/hero-compat";
import { MigrationPlanner } from "@/features/documentdb/components/migration-planner";
import { MigrationWalkthrough } from "@/features/documentdb/components/migration-walkthrough";
import { ReadRouter } from "@/features/documentdb/components/read-router";
import { ReadinessCheckup } from "@/features/documentdb/components/readiness-checkup";
import { RestoreSim } from "@/features/documentdb/components/restore-sim";
import { StorageConfig } from "@/features/documentdb/components/storage-config";

export const metadata: Metadata = {
  title: "DocumentDB",
  description:
    "Amazon DocumentDB for MongoDB users, with things you can click: how it is built, connecting, compatibility, cost, backups and migration.",
};

const CHAPTERS: ChapterLink[] = [
  { id: "start", title: "The question" },
  { id: "map", title: "The map" },
  { id: "architecture", title: "How it is built" },
  { id: "connecting", title: "Connecting" },
  { id: "reads", title: "Reads and replicas" },
  { id: "compat", title: "Compatibility" },
  { id: "cost", title: "Sizing and cost" },
  { id: "backups", title: "Backups" },
  { id: "migration", title: "Migration" },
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
const TH =
  "border-b border-line px-2.5 py-[9px] text-left font-mono text-[12.5px] font-semibold text-mute uppercase";
const TD = "border-b border-line px-2.5 py-[9px] align-top";

const VERSUS = [
  [
    "Where data lives",
    "On each member's own disk",
    "On one shared cluster volume",
  ],
  [
    "Adding a replica",
    "Copies the whole data set first",
    "Attaches to the volume: minutes, at any size",
  ],
  [
    "Copies of the data",
    "One per member you run",
    "Six, across three zones, always",
  ],
  [
    "Durability settings",
    "You choose write concern and journaling",
    "Always majority, always journaled",
  ],
  ["Growing storage", "You resize disks", "The volume grows by itself"],
  [
    "Scaling writes",
    "Bigger server, or sharding",
    "Bigger instance. Sharding only in elastic clusters",
  ],
] as const;

const BILL = [
  [
    "Instances",
    "Per hour, for the primary and each replica. Usually the largest part.",
  ],
  ["Storage", "Per gigabyte a month, for one copy of your data, not six."],
  [
    "I/O",
    "Per million reads and writes to the volume, unless you choose I/O-Optimized.",
  ],
  ["Backups", "Storage for backups beyond the size of the cluster itself."],
] as const;

const WATCH = [
  [
    "CPU and memory",
    "Of each instance. A primary that runs hot is the usual reason to go up a size.",
  ],
  [
    "Connections",
    "Each instance size has a limit. Pool connections in the app, especially with many small tasks.",
  ],
  [
    "Replica lag",
    "How far replicas trail the primary. Normally milliseconds. Growing lag means replicas are overloaded.",
  ],
  [
    "Slow queries",
    "Turn on the profiler and slow operations are written to CloudWatch Logs, ready for Logs Insights.",
  ],
] as const;

export default function DocumentDbPage() {
  return (
    <div className="mx-auto grid max-w-[1180px] grid-cols-[minmax(0,1fr)] md:grid-cols-[230px_minmax(0,1fr)]">
      <ChapterRail
        service="DocumentDB"
        caption="AWS field guide · service 09 · for MongoDB users"
        chapters={CHAPTERS}
      />
      <main className="min-w-0 px-[clamp(16px,4vw,56px)] pb-24">
        <section
          id="start"
          className="grid scroll-mt-16 grid-cols-[minmax(0,1fr)] gap-[26px] pt-14 pb-10"
        >
          <h1 className="max-w-[13ch] text-[clamp(40px,6.4vw,76px)] font-extrabold tracking-[-0.035em]">
            Will my <span className="text-accent">MongoDB</span> app still{" "}
            <span className="text-accent">work</span>?
          </h1>
          <p className="text-[19px] text-mute">
            Amazon DocumentDB is not MongoDB. It is a different database engine
            that speaks MongoDB&apos;s protocol, so your driver, your queries
            and most of your code carry over. Most is not all. This guide is
            about the difference: what works unchanged, what needs one line
            altered, and what has to be rewritten before you migrate.
          </p>
          <HeroCompat />
          <p className="text-[15px] text-mute">
            Chapter 05 has the full list, switchable between engine versions.
            The chapters before it explain why DocumentDB behaves the way it
            does.
          </p>
        </section>

        <Chapter id="map" no="01" title="The map">
          <p>
            Ten building blocks. If you run a MongoDB replica set today, most
            have a familiar counterpart. The second one, the cluster volume,
            does not, and it explains almost everything else.
          </p>
          <Bench tag="pick a block">
            <DocdbBlocks />
          </Bench>
        </Chapter>

        <Chapter id="architecture" no="02" title="How it is built">
          <p>
            In a MongoDB replica set every member keeps its own full copy of the
            data and they replicate to each other. DocumentDB separates the two
            jobs. <b>Storage</b> is one shared volume that looks after its own
            copies. <b>Instances</b> are only compute: they read and write that
            volume and hold nothing themselves.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-[15px]">
              <thead>
                <tr>
                  <th className={TH}>
                    <span className="sr-only">Topic</span>
                  </th>
                  <th className={TH}>MongoDB replica set</th>
                  <th className={TH}>DocumentDB cluster</th>
                </tr>
              </thead>
              <tbody>
                {VERSUS.map(([topic, mongo, docdb]) => (
                  <tr key={topic}>
                    <td className={TD}>
                      <b>{topic}</b>
                    </td>
                    <td className={TD}>{mongo}</td>
                    <td className={TD}>{docdb}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            The practical result: replicas are about availability and read
            capacity, never about keeping your data safe. See what each failure
            costs with and without them.
          </p>
          <Bench tag="break the cluster">
            <FailureSim />
          </Bench>
          <Note>
            For production, run at least one replica in a different zone from
            the primary. It is the difference between a pause and an outage.
          </Note>
        </Chapter>

        <Chapter id="connecting" no="03" title="Connecting">
          <p>
            Your app connects with the same driver and the same kind of
            connection string. Four things in that string are different from
            what you use today. Click the parts.
          </p>
          <Bench tag="take the connection string apart">
            <ConnString />
          </Bench>
          <p>
            When a connection fails, it fails at one of five places, always in
            the same order. Set up the situation and see which one stops you.
          </p>
          <Bench tag="can the app connect?">
            <ConnectChecker />
          </Bench>
          <Note>
            From ECS, the cluster sits in private subnets like your tasks, and
            its security group allows port 27017 only from the tasks&apos;
            security group. The password comes from Secrets Manager, which can
            rotate it for you.
          </Note>
        </Chapter>

        <Chapter id="reads" no="04" title="Reads and replicas">
          <p>
            A cluster has one primary and up to fifteen replicas. Where each
            operation goes is decided by your driver, from the read preference
            in the connection string. Try the combinations.
          </p>
          <Bench tag="route an operation">
            <ReadRouter />
          </Bench>
          <div className={TWO_UP}>
            <div className={CARD}>
              <h4 className={CARD_TITLE}>Three kinds of endpoint</h4>
              <ul className={CARD_LIST}>
                <li>
                  <b>Cluster endpoint.</b> Always the primary. With{" "}
                  <code>replicaSet=rs0</code> it is the only one your app needs.
                </li>
                <li>
                  <b>Reader endpoint.</b> Spreads connections over the replicas.
                  For tools that cannot use replica set mode.
                </li>
                <li>
                  <b>Instance endpoint.</b> One specific instance. For pointing
                  a heavy report at a replica of its own.
                </li>
              </ul>
            </div>
            <div className={CARD}>
              <h4 className={CARD_TITLE}>What to watch in CloudWatch</h4>
              <ul className={CARD_LIST}>
                {WATCH.map(([name, text]) => (
                  <li key={name}>
                    <b>{name}.</b> {text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Chapter>

        <Chapter id="compat" no="05" title="Compatibility">
          <p>
            This is the chapter to keep open while you plan. Each row is
            something a MongoDB application commonly does, marked by what it
            takes to run on DocumentDB. Switch the target engine and two rows
            change.
          </p>
          <Bench tag="check your app">
            <CompatMatrix />
          </Bench>
          <Note>
            This list covers the differences that most often matter, not every
            operator. For your own code, the compatibility tool from AWS reads
            your source or your MongoDB logs and reports exactly what it finds
            unsupported.
          </Note>
        </Chapter>

        <Chapter id="cost" no="06" title="Sizing and cost">
          <p>A cluster&apos;s bill has four parts.</p>
          <div className={SMALL_CARDS}>
            {BILL.map(([name, text]) => (
              <div key={name} className={SMALL_CARD}>
                <b className={SMALL_TITLE}>{name}</b>
                {text}
              </div>
            ))}
          </div>
          <p>
            The I/O part is the one that surprises people, because it depends on
            how busy the database is. A second storage configuration removes it,
            in exchange for higher instance and storage prices. Which is cheaper
            depends on one number.
          </p>
          <Bench tag="choose a storage configuration">
            <StorageConfig />
          </Bench>
          <SubHeading>Which kind of cluster?</SubHeading>
          <Bench tag="pick your situation">
            <ClusterPicker />
          </Bench>
          <Note>
            For a new migration, engine 8.0 is the closest to current MongoDB
            drivers and removes the retryable writes change. Its limits today:
            no serverless instances and no elastic clusters.
          </Note>
        </Chapter>

        <Chapter id="backups" no="07" title="Backups">
          <p>
            DocumentDB backs up the volume continuously, with no load on your
            instances and nothing to schedule. You choose how far back it keeps,
            from 1 to 35 days, and within that period you can restore to any
            second. Someone ran a bad script. Can you get the data back?
          </p>
          <Bench tag="restore after a mistake">
            <RestoreSim />
          </Bench>
          <div className={TWO_UP}>
            <div className={CARD}>
              <h4 className={CARD_TITLE}>Automatic backups</h4>
              <ul className={CARD_LIST}>
                <li>Always on, kept for the retention period, then dropped.</li>
                <li>Allow restoring to any point in that period.</li>
                <li>
                  Deleted together with the cluster, unless you take a final
                  snapshot.
                </li>
              </ul>
            </div>
            <div className={CARD}>
              <h4 className={CARD_TITLE}>Manual snapshots</h4>
              <ul className={CARD_LIST}>
                <li>Taken when you ask, kept until you delete them.</li>
                <li>
                  Take one before a risky migration or a major version upgrade.
                </li>
                <li>
                  Can be copied to another region or shared with another
                  account.
                </li>
              </ul>
            </div>
          </div>
          <Note>
            Turn on deletion protection for production clusters. It is one
            checkbox that stops a mistaken delete, whether from a script or a
            tired person.
          </Note>
        </Chapter>

        <Chapter id="migration" no="08" title="Migration">
          <p>
            There are three ways to move the data, and the choice comes down to
            two questions: how much is there, and how long may the app be down?
          </p>
          <Bench tag="plan the move">
            <MigrationPlanner />
          </Bench>
          <SubHeading>An online migration, step by step</SubHeading>
          <Bench tag="follow the migration">
            <MigrationWalkthrough />
          </Bench>
          <SubHeading>Are you ready?</SubHeading>
          <p>
            Acme wants to migrate next month. Six things in their plan will hurt
            on the day. Fix each one.
          </p>
          <Bench tag="fix the plan">
            <div>
              <Chip>made-up project</Chip>
            </div>
            <ReadinessCheckup />
          </Bench>
          <Note>
            Before any of this, point a copy of the app at a small test cluster
            and run its test suite. That one afternoon finds most surprises.
          </Note>
        </Chapter>

        <Chapter id="quiz" no="09" title="Quiz">
          <p>Seven questions. Each explains itself once you answer.</p>
          <Bench>
            <DocdbQuiz />
          </Bench>
        </Chapter>
      </main>
    </div>
  );
}
