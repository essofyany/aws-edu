import type { Metadata } from "next";
import { type ChapterLink, ChapterRail } from "@/components/chapter-rail";
import { Bench, Chapter, Chip, Note, SubHeading } from "@/components/ui";
import { AccessSimulator } from "@/features/s3/components/access-simulator";
import { AddressExplorer } from "@/features/s3/components/address-explorer";
import { BucketNameChecker } from "@/features/s3/components/bucket-name-checker";
import { ClassPicker } from "@/features/s3/components/class-picker";
import { HeroAccess } from "@/features/s3/components/hero-access";
import { KeyBrowser } from "@/features/s3/components/key-browser";
import { LifecycleTimeline } from "@/features/s3/components/lifecycle-timeline";
import { PresignWalkthrough } from "@/features/s3/components/presign-walkthrough";
import { S3Blocks } from "@/features/s3/components/s3-blocks";
import { S3Checkup } from "@/features/s3/components/s3-checkup";
import { S3Quiz } from "@/features/s3/components/s3-quiz";
import { VersionStack } from "@/features/s3/components/version-stack";

export const metadata: Metadata = {
  title: "S3",
  description:
    "Amazon S3 explained with things you can click: buckets, keys, versioning, storage classes, lifecycle rules and access.",
};

const CHAPTERS: ChapterLink[] = [
  { id: "start", title: "The question" },
  { id: "map", title: "The map" },
  { id: "objects", title: "Buckets and objects" },
  { id: "versioning", title: "Versioning" },
  { id: "classes", title: "Storage classes" },
  { id: "lifecycle", title: "Lifecycle rules" },
  { id: "access", title: "Who gets in" },
  { id: "presigned", title: "Presigned links" },
  { id: "checkup", title: "Checkup" },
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

const LAYERS = [
  [
    "IAM policy",
    "Attached to a user or role. Says what that identity may do in S3. This is the everyday tool for people and applications in your own account.",
  ],
  [
    "Bucket policy",
    "Attached to the bucket. Says who may touch its objects, including other accounts, AWS services, or everyone.",
  ],
  [
    "Block Public Access",
    "Four switches above both. While they are on, no policy can open the bucket to the internet.",
  ],
] as const;

export default function S3Page() {
  return (
    <div className="mx-auto grid max-w-[1180px] grid-cols-[minmax(0,1fr)] md:grid-cols-[230px_minmax(0,1fr)]">
      <ChapterRail
        service="S3"
        caption="AWS field guide · service 04"
        chapters={CHAPTERS}
      />
      <main className="min-w-0 px-[clamp(16px,4vw,56px)] pb-24">
        <section
          id="start"
          className="grid scroll-mt-16 grid-cols-[minmax(0,1fr)] gap-[26px] pt-14 pb-10"
        >
          <h1 className="max-w-[12ch] text-[clamp(40px,6.4vw,76px)] font-extrabold tracking-[-0.035em]">
            Who can <span className="text-accent">open</span> this{" "}
            <span className="text-accent">file</span>?
          </h1>
          <p className="text-[19px] text-mute">
            S3 (Simple Storage Service) keeps files, which it calls objects, in
            containers called buckets. It holds any amount of data and almost
            never loses any. The part people get wrong is the first question you
            should ask of every bucket: who can read what is in it?
          </p>
          <HeroAccess />
          <p className="text-[15px] text-mute">
            The bucket is Acme&apos;s, with brand-new default settings. Chapter
            06 lets you change them, and the answer above changes with it.
          </p>
        </section>

        <Chapter id="map" no="01" title="The map">
          <p>
            Ten building blocks. The first four are what you store and how it is
            named. The next three control cost and safety over time. The last
            three decide who gets in.
          </p>
          <Bench tag="pick a block">
            <S3Blocks />
          </Bench>
          <Note>
            What people keep in S3: backups, uploads from users, logs, static
            websites, and the raw data behind analytics. If it is a file and it
            must not get lost, it usually ends up here.
          </Note>
        </Chapter>

        <Chapter id="objects" no="02" title="Buckets and objects">
          <p>
            An object is found by two things: the bucket it is in and its key.
            The same object can be written as three different addresses,
            depending on who is reading. Click the parts.
          </p>
          <Bench tag="take an address apart">
            <AddressExplorer />
          </Bench>
          <SubHeading>Folders are an illusion</SubHeading>
          <p>
            S3 stores a flat list of keys. When a tool shows folders, it has
            asked S3 for keys that start with a prefix and grouped them at the
            next slash. Click through the console on the right and watch which
            keys on the left match.
          </p>
          <Bench tag="browse by prefix">
            <KeyBrowser />
          </Bench>
          <SubHeading>Naming a bucket</SubHeading>
          <p>
            By default all bucket names share one global namespace: if anyone,
            in any account, already has <code>acme-reports</code>, you cannot
            have it. Since 2026 you can instead create buckets in a namespace
            reserved for your own account and region. Either way, the name has
            to follow a few rules. Type one.
          </p>
          <Bench tag="check a bucket name">
            <BucketNameChecker />
          </Bench>
          <div className={TWO_UP}>
            <div className={CARD}>
              <h4 className={CARD_TITLE}>What S3 gives you</h4>
              <ul className={CARD_LIST}>
                <li>
                  Copies in at least three Availability Zones, in most storage
                  classes.
                </li>
                <li>
                  Designed for 99.999999999% durability, the famous eleven
                  nines.
                </li>
                <li>
                  Objects of any size up to 50 TB, and as many as you like.
                </li>
                <li>
                  A read straight after a write always returns the new data.
                </li>
              </ul>
            </div>
            <div className={CARD}>
              <h4 className={CARD_TITLE}>What S3 is not</h4>
              <ul className={CARD_LIST}>
                <li>
                  Not a disk. You cannot change a few bytes; you upload the
                  object again.
                </li>
                <li>
                  Not a file system. There are no real folders and no file
                  locking.
                </li>
                <li>
                  Not a database. You fetch by key; you do not search inside
                  objects.
                </li>
              </ul>
            </div>
          </div>
        </Chapter>

        <Chapter id="versioning" no="03" title="Versioning">
          <p>
            Out of the box, uploading to an existing key replaces the object and
            deleting it is final. Versioning is a bucket setting that changes
            both: S3 keeps every version, and a delete becomes something you can
            undo.
          </p>
          <Bench tag="overwrite and delete">
            <VersionStack />
          </Bench>
        </Chapter>

        <Chapter id="classes" no="04" title="Storage classes">
          <p>
            Every object has a storage class, and the trade is always the same:
            the less you pay to keep it, the more it costs, in money or in
            waiting, to get it back. Answer three questions about your data.
          </p>
          <Bench tag="choose a class">
            <ClassPicker />
          </Bench>
          <Note>
            The colder classes bill a minimum storage time. Delete an object
            from Deep Archive after a week and you still pay for 180 days, so
            they only suit data that really stays.
          </Note>
        </Chapter>

        <Chapter id="lifecycle" no="05" title="Lifecycle rules">
          <p>
            Most data is busy when it is new and forgotten a few months later. A
            lifecycle rule moves objects down the classes as they age, or
            deletes them, on a schedule you set once. Switch rules on and drag
            the object through time.
          </p>
          <Bench tag="age an object">
            <LifecycleTimeline />
          </Bench>
          <Note>
            Rules can target a prefix such as <code>logs/</code> and can clean
            up old versions too, which is how versioning stays affordable.
          </Note>
        </Chapter>

        <Chapter id="access" no="06" title="Who gets in">
          <p>
            A new bucket is private: only identities in your account with the
            right IAM permissions can use it. Three layers decide every request.
          </p>
          <div className={SMALL_CARDS}>
            {LAYERS.map(([name, text]) => (
              <div key={name} className={SMALL_CARD}>
                <b className={SMALL_TITLE}>{name}</b>
                {text}
              </div>
            ))}
          </div>
          <p>
            The decision rule is the one from the IAM guide: an explicit Deny
            wins, otherwise something must Allow. What S3 adds is the block on
            top. Try to make the bucket public.
          </p>
          <Bench tag="open and close the bucket">
            <AccessSimulator />
          </Bench>
          <Note>
            Most leaked-bucket stories are a public-read policy on a bucket that
            had Block Public Access turned off. Keep it on unless the bucket is
            a public website on purpose.
          </Note>
        </Chapter>

        <Chapter id="presigned" no="07" title="Presigned links">
          <p>
            Your users are not IAM users, yet they need their own files. Making
            the bucket public is wrong, and passing every download through your
            server is slow. A presigned link solves both: your app signs a URL
            that works for one object, for a few minutes.
          </p>
          <Bench tag="follow one download">
            <PresignWalkthrough />
          </Bench>
        </Chapter>

        <Chapter id="checkup" no="08" title="Checkup">
          <p>
            Acme&apos;s buckets grew without a plan. Six things are wrong. Fix
            each one and read why it matters.
          </p>
          <Bench tag="secure the buckets">
            <div>
              <Chip>made-up account</Chip>
            </div>
            <S3Checkup />
          </Bench>
          <Note>
            One thing you do not have to fix: encryption at rest. S3 has
            encrypted every new object by default since 2023.
          </Note>
        </Chapter>

        <Chapter id="quiz" no="09" title="Quiz">
          <p>Seven questions. Each explains itself once you answer.</p>
          <Bench>
            <S3Quiz />
          </Bench>
        </Chapter>
      </main>
    </div>
  );
}
