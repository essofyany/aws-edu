import type { Metadata } from "next";
import { type ChapterLink, ChapterRail } from "@/components/chapter-rail";
import { Bench, Chapter, Chip, Note, SubHeading } from "@/components/ui";
import { AccessChecker } from "@/features/secrets/components/access-checker";
import { DeliverySim } from "@/features/secrets/components/delivery-sim";
import { HeroPlace } from "@/features/secrets/components/hero-place";
import { LeakSpotter } from "@/features/secrets/components/leak-spotter";
import { NameAnatomy } from "@/features/secrets/components/name-anatomy";
import { ParamPaths } from "@/features/secrets/components/param-paths";
import { ReadWalkthrough } from "@/features/secrets/components/read-walkthrough";
import { RotationWalkthrough } from "@/features/secrets/components/rotation-walkthrough";
import { SecretBlocks } from "@/features/secrets/components/secret-blocks";
import { SecretsCheckup } from "@/features/secrets/components/secrets-checkup";
import { SecretsQuiz } from "@/features/secrets/components/secrets-quiz";
import { StorePicker } from "@/features/secrets/components/store-picker";

export const metadata: Metadata = {
  title: "Secrets",
  description:
    "Secrets on AWS explained with things you can click: Secrets Manager, Parameter Store, KMS, and how secrets reach an ECS task.",
};

const CHAPTERS: ChapterLink[] = [
  { id: "start", title: "The question" },
  { id: "map", title: "The map" },
  { id: "leaks", title: "Where secrets leak" },
  { id: "stores", title: "Two stores" },
  { id: "access", title: "Who can read it" },
  { id: "delivery", title: "Into the task" },
  { id: "rotation", title: "Rotation" },
  { id: "paths", title: "Config by path" },
  { id: "checkup", title: "Checkup" },
  { id: "quiz", title: "Quiz" },
];

const CARD = "rounded-lg border border-line bg-bg p-3.5";
const CARD_TITLE = "mb-1.5 text-[17px] font-bold";
const CARD_LIST = "list-disc pl-[18px] text-[15px] text-mute";
const TWO_UP = "grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3";
const TH =
  "border-b border-line px-2.5 py-[9px] text-left font-mono text-[12.5px] font-semibold text-mute uppercase";
const TD = "border-b border-line px-2.5 py-[9px] align-top";

const STORES = [
  [
    "Holds",
    "Secrets, often a JSON document with several fields",
    "Any setting: plain text, lists, or encrypted SecureStrings",
  ],
  ["Rotation", "Built in, on a schedule", "None. You change values yourself"],
  ["Size limit", "64 KB", "4 KB (8 KB for advanced parameters)"],
  [
    "Cost",
    "A monthly fee per secret, plus a fee per read",
    "Standard parameters are free",
  ],
  [
    "Reach for it when",
    "The value is a credential that should change regularly",
    "The value is configuration, or a secret that rarely changes",
  ],
] as const;

export default function SecretsPage() {
  return (
    <div className="mx-auto grid max-w-[1180px] grid-cols-[minmax(0,1fr)] md:grid-cols-[230px_minmax(0,1fr)]">
      <ChapterRail
        service="Secrets"
        caption="AWS field guide · service 07 · Secrets Manager, Parameter Store, KMS"
        chapters={CHAPTERS}
      />
      <main className="min-w-0 px-[clamp(16px,4vw,56px)] pb-24">
        <section
          id="start"
          className="grid scroll-mt-16 grid-cols-[minmax(0,1fr)] gap-[26px] pt-14 pb-10"
        >
          <h1 className="max-w-[13ch] text-[clamp(40px,6.4vw,76px)] font-extrabold tracking-[-0.035em]">
            Who can <span className="text-accent">see</span> this{" "}
            <span className="text-accent">password</span>?
          </h1>
          <p className="text-[19px] text-mute">
            Every app needs a few things nobody else should know: a database
            password, an API key, a signing key. The risk is rarely a clever
            attack. It is the password sitting somewhere that far more people
            can read than you realise. Move it around and see.
          </p>
          <HeroPlace />
          <p className="text-[15px] text-mute">
            AWS has two services built for this, <b>Secrets Manager</b> and{" "}
            <b>Parameter Store</b>, with <b>KMS</b> doing the encryption
            underneath. The rest of this guide is how to use them from ECS and
            EC2.
          </p>
        </section>

        <Chapter id="map" no="01" title="The map">
          <p>
            Nine building blocks: two places to keep values, the key that locks
            them, what happens to a value over time, and the roles and records
            around it.
          </p>
          <Bench tag="pick a block">
            <SecretBlocks />
          </Bench>
          <Note>
            Notice what is missing: a password to fetch your passwords. Access
            is granted to an IAM role, so the task proves who it is with
            temporary credentials it never has to store.
          </Note>
        </Chapter>

        <Chapter id="leaks" no="02" title="Where secrets leak">
          <p>
            Before the right way, the wrong ways. Seven lines from one project
            follow. Four of them leak a secret and three are fine. Click the
            ones you would flag in a review.
          </p>
          <Bench tag="spot the leaks">
            <LeakSpotter />
          </Bench>
          <Note>
            The rule behind all four: a secret should exist in clear text in
            exactly one place, the memory of the process that uses it.
          </Note>
        </Chapter>

        <Chapter id="stores" no="03" title="Two stores">
          <p>
            Both services keep a value encrypted, hand it out only through IAM,
            and record every read. They differ in what they add on top, and in
            price.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-[15px]">
              <thead>
                <tr>
                  <th className={TH}>
                    <span className="sr-only">Property</span>
                  </th>
                  <th className={TH}>Secrets Manager</th>
                  <th className={TH}>Parameter Store</th>
                </tr>
              </thead>
              <tbody>
                {STORES.map(([property, sm, ps]) => (
                  <tr key={property}>
                    <td className={TD}>
                      <b>{property}</b>
                    </td>
                    <td className={TD}>{sm}</td>
                    <td className={TD}>{ps}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Bench tag="pick a value to store">
            <StorePicker />
          </Bench>
          <SubHeading>How they are named</SubHeading>
          <p>
            You will paste these names into task definitions and IAM policies,
            so it pays to read them. Click the parts.
          </p>
          <Bench tag="take a name apart">
            <NameAnatomy />
          </Bench>
        </Chapter>

        <Chapter id="access" no="04" title="Who can read it">
          <p>
            Reading a secret is an ordinary AWS API call, decided by the rules
            from the IAM guide. Follow one read from the task to the vault and
            back.
          </p>
          <Bench tag="follow one read">
            <ReadWalkthrough />
          </Bench>
          <p>
            The step people miss is the key. With the default AWS managed key,
            permission to read the secret is enough. With a key you created
            yourself, the role needs a second permission. Set up a role and see
            whether it gets in.
          </p>
          <Bench tag="can this role read it?">
            <AccessChecker />
          </Bench>
          <Note>
            A customer managed key costs a little each month. In return you
            decide exactly who may use it, you can share secrets across
            accounts, and you can switch the key off to lock everything at once.
          </Note>
        </Chapter>

        <Chapter id="delivery" no="05" title="Into the task">
          <p>
            A secret in a vault is only half the job. It has to reach your code,
            and there are two ways, with one big difference between them.
          </p>
          <div className={TWO_UP}>
            <div className={CARD}>
              <h4 className={CARD_TITLE}>Injected at start</h4>
              <ul className={CARD_LIST}>
                <li>
                  You list the secret in the task definition&apos;s{" "}
                  <code>secrets</code> block.
                </li>
                <li>
                  ECS fetches it with the execution role and sets an environment
                  variable.
                </li>
                <li>
                  Your code changes nothing: it reads the variable as always.
                </li>
                <li>The value is fixed for the life of the task.</li>
              </ul>
            </div>
            <div className={CARD}>
              <h4 className={CARD_TITLE}>Fetched while running</h4>
              <ul className={CARD_LIST}>
                <li>Your code calls Secrets Manager with the AWS SDK.</li>
                <li>
                  It uses the task role, and should cache the answer for a few
                  minutes.
                </li>
                <li>
                  A little more code, and the app must handle a failed fetch.
                </li>
                <li>It picks up a changed value without a restart.</li>
              </ul>
            </div>
          </div>
          <p>
            The difference shows the moment a secret changes. Rotate it and
            watch both tasks.
          </p>
          <Bench tag="rotate and see who notices">
            <DeliverySim />
          </Bench>
          <Note>
            On EC2 the same two choices exist, minus the injection: your code or
            a start-up script fetches the value using the instance&apos;s role.
          </Note>
        </Chapter>

        <Chapter id="rotation" no="06" title="Rotation">
          <p>
            A password that never changes is known to everyone who ever saw it.
            Rotation replaces it on a schedule, in the vault and in the database
            together, so a leaked copy stops working by itself.
          </p>
          <Bench tag="follow one rotation">
            <RotationWalkthrough />
          </Bench>
          <Note>
            You rarely write the rotation function. AWS supplies ready-made ones
            for its databases, DocumentDB included. For zero downtime there is a
            two-user variant: it alternates between two database users, so the
            previous password keeps working for one more cycle.
          </Note>
        </Chapter>

        <Chapter id="paths" no="07" title="Config by path">
          <p>
            Parameter Store names are paths, and that is its best feature. Put
            the environment and the service in the name, and one line of IAM can
            grant a whole branch, or stop at one leaf. Change the policy and see
            what it opens.
          </p>
          <Bench tag="scope a policy">
            <ParamPaths />
          </Bench>
          <Note>
            Ordinary settings live here too, next to the secrets. Changing a
            timeout or a feature flag becomes a parameter update and a new
            deployment, with no new image to build.
          </Note>
        </Chapter>

        <Chapter id="checkup" no="08" title="Checkup">
          <p>
            Acme&apos;s secrets were set up one urgent ticket at a time. Six
            things are wrong. Fix each one and read why it matters.
          </p>
          <Bench tag="tidy up the secrets">
            <div>
              <Chip>made-up account</Chip>
            </div>
            <SecretsCheckup />
          </Bench>
        </Chapter>

        <Chapter id="quiz" no="09" title="Quiz">
          <p>Seven questions. Each explains itself once you answer.</p>
          <Bench>
            <SecretsQuiz />
          </Bench>
        </Chapter>
      </main>
    </div>
  );
}
