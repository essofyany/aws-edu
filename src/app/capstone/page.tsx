import type { Metadata } from "next";
import { type ChapterLink, ChapterRail } from "@/components/chapter-rail";
import { Bench, Chapter, Note, SubHeading } from "@/components/ui";
import { BlastRadius } from "@/features/capstone/components/blast-radius";
import { CapstoneCheckup } from "@/features/capstone/components/capstone-checkup";
import { CapstoneQuiz } from "@/features/capstone/components/capstone-quiz";
import { DataPicker } from "@/features/capstone/components/data-picker";
import { DesignCompare } from "@/features/capstone/components/design-compare";
import { FilingOnce } from "@/features/capstone/components/filing-once";
import { HeroFiling } from "@/features/capstone/components/hero-filing";
import { NetworkChecker } from "@/features/capstone/components/network-checker";
import { SafeguardBoard } from "@/features/capstone/components/safeguard-board";
import { SubmissionWalkthrough } from "@/features/capstone/components/submission-walkthrough";
import { SystemMap } from "@/features/capstone/components/system-map";
import { ZoneLoss } from "@/features/capstone/components/zone-loss";

export const metadata: Metadata = {
  title: "Capstone: Front door of the court",
  description:
    "One real system on AWS, end to end: a court's public portal, staff dashboard, API, e-filing, email and document generation, built so that a filing cannot be lost.",
};

const CHAPTERS: ChapterLink[] = [
  { id: "start", title: "The question" },
  { id: "map", title: "The whole system" },
  { id: "journey", title: "One submission" },
  { id: "queues", title: "Why queues" },
  { id: "gaps", title: "Closing every gap" },
  { id: "network", title: "Who can reach whom" },
  { id: "identity", title: "What each may do" },
  { id: "data", title: "Protecting the data" },
  { id: "running", title: "Running it" },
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

const RULES = [
  [
    "Store first, then answer",
    "The API says yes only after the submission is in the database. Nothing after that moment can lose it.",
  ],
  [
    "Queues between steps",
    "Nothing slow or fragile happens inside the citizen's request. Each later step takes its work from a queue, so one part being down delays the others and breaks nothing.",
  ],
  [
    "One door in, one door out",
    "Requests enter through CloudFront only. Traffic leaves through NAT gateways only, from addresses the court can recognise.",
  ],
  [
    "Least privilege, everywhere",
    "Each service has its own role, its own secret and its own network rules, and nothing more than its code uses.",
  ],
] as const;

const ALARMS = [
  [
    "A message in the e-filing dead-letter queue",
    "A filing failed five times",
    "Page the on-call engineer. Show it to staff as needing attention.",
  ],
  [
    "Oldest e-filing message older than 30 minutes",
    "The court is down, or the workers are stuck",
    "Page. Check the court's status, then the service.",
  ],
  [
    "Oldest documents job older than 15 minutes",
    "Doc-gen is down or overloaded",
    "Page. The instance may need replacing.",
  ],
  [
    "Unhealthy targets or 5xx at the load balancer",
    "The portal or API is failing",
    "Page. Look at the last deployment first.",
  ],
  [
    "A DocumentDB failover",
    "A database instance or a zone was lost",
    "Notify. It recovers by itself. Confirm afterwards.",
  ],
  [
    "An ECS deployment failed",
    "A release was rolled back",
    "Notify the team that shipped it.",
  ],
  [
    "No submissions during office hours",
    "Something upstream is broken in a way no error shows",
    "Page. Silence is a signal too.",
  ],
] as const;

export default function CapstonePage() {
  return (
    <div className="mx-auto grid max-w-[1180px] grid-cols-[minmax(0,1fr)] md:grid-cols-[230px_minmax(0,1fr)]">
      <ChapterRail
        service="Capstone"
        caption="Front door of the court"
        chapters={CHAPTERS}
      />
      <main className="min-w-0 px-[clamp(16px,4vw,56px)] pb-24">
        <section
          id="start"
          className="grid scroll-mt-16 grid-cols-[minmax(0,1fr)] gap-[26px] pt-14 pb-10"
        >
          <h1 className="max-w-[14ch] text-[clamp(40px,6.4vw,76px)] font-extrabold tracking-[-0.035em]">
            Can a court <span className="text-accent">filing</span> be{" "}
            <span className="text-accent">lost</span>?
          </h1>
          <p className="text-[19px] text-mute">
            This lesson puts every service you have learned to work in one real
            system: a court&apos;s front door. A citizen answers a legal
            interview for a divorce or a protection order, documents are
            generated, and the case is filed with the court. Six applications
            share the work. Two things matter more than anything else here: a
            filing must never disappear, and what people tell the court must
            stay private.
          </p>
          <HeroFiling />
          <p className="text-[15px] text-mute">
            The same six failures, two designs. The rest of this lesson is the
            design that keeps the stamp green, and why each piece is there.
          </p>
        </section>

        <Chapter id="map" no="01" title="The whole system">
          <p>
            Twenty-four parts in eight layers, from the citizen&apos;s browser
            at the top to the court&apos;s own system at the edge of your
            control. Click any part to see what it does, how it stays up, how it
            is protected and what it talks to.
          </p>
          <Bench tag="explore the system">
            <SystemMap />
          </Bench>
          <SubHeading>Four rules behind the layout</SubHeading>
          <div className={SMALL_CARDS}>
            {RULES.map(([title, text]) => (
              <div key={title} className={SMALL_CARD}>
                <b className={SMALL_TITLE}>{title}</b>
                {text}
              </div>
            ))}
          </div>
          <Note>
            Try the case database: two connections, the API for the cases and
            the e-filing service for its ledger. Then the API: it is the only
            part that reads a case, and the only one the front ends ever call.
          </Note>
        </Chapter>

        <Chapter id="journey" no="02" title="One submission">
          <p>
            Follow a single filing from the citizen&apos;s click to the
            court&apos;s case number. Watch for step three: the citizen is
            finished long before the court has heard anything.
          </p>
          <Bench tag="follow a filing">
            <SubmissionWalkthrough />
          </Bench>
          <Note>
            The <code>Idempotency-Key</code> in the first step is created by the
            portal once per submission. If the citizen&apos;s connection drops
            and the browser sends the same request again, the API recognises the
            key and returns the same reference number.
          </Note>
        </Chapter>

        <Chapter id="queues" no="03" title="Why queues">
          <p>
            The obvious way to build this is one request that does everything:
            save, generate, file, email, respond. It is simpler, and it works on
            a good day. Put the two designs side by side on a bad one.
          </p>
          <Bench tag="one failure, two designs">
            <DesignCompare />
          </Bench>
          <p>
            Look at the mail provider outage. In the simple design the filing
            succeeds and the citizen is told it failed, so they file again. A
            failure in the least important step corrupted the most important
            one. Separate queues are what keep steps from hurting each other.
          </p>
          <Note>
            Doc-gen is called directly: the API sends the submission details and
            a format, and gets a document back. A direct call is fine here,
            because the caller is a job from a queue and not the citizen&apos;s
            request. If doc-gen is slow or down, the job is tried again and
            nobody sees an error.
          </Note>
          <Note>
            The documents come from prepared DOCX templates whose placeholders
            are filled from the submission, and the citizen never previews them.
            So no one ever waits on doc-gen. That also covers a bad template: a
            broken placeholder fails every job the same way, the jobs collect in
            the dead-letter queue, the alarm fires, and they are sent again once
            the template is fixed.
          </Note>
        </Chapter>

        <Chapter id="gaps" no="04" title="Closing every gap">
          <p>
            Queues turn most failures into delays. They do not, by themselves,
            make loss impossible. E-filing is the one thing this system cannot
            get wrong, so every remaining gap gets its own safeguard. Turn them
            on one at a time.
          </p>
          <Bench tag="can a filing still be lost?">
            <SafeguardBoard />
          </Bench>
          <SubHeading>One submission, one filing</SubHeading>
          <p>
            Every submission has its own ID, even two from the same person. The
            court must receive each one exactly once. A queue cannot promise
            that by itself, because it may deliver a message twice. So the
            e-filing service keeps its own record of what it has sent. Start
            without it and see how a duplicate happens.
          </p>
          <Bench tag="try to file it twice">
            <FilingOnce />
          </Bench>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
            <div className={CARD}>
              <h3 className={CARD_TITLE}>How the ledger works</h3>
              <ul className={CARD_LIST}>
                <li>
                  One collection with a unique index on the submission ID. Two
                  tasks that try to claim the same ID cannot both succeed.
                </li>
                <li>
                  The claim is written before the call to the court, and marked
                  filed, with the court&apos;s case number, after it.
                </li>
                <li>
                  The e-filing service&apos;s database user can touch this
                  collection only. It cannot read a single case.
                </li>
              </ul>
            </div>
            <div className={CARD}>
              <h3 className={CARD_TITLE}>The one case it cannot decide</h3>
              <ul className={CARD_LIST}>
                <li>
                  A timeout or a crash leaves an attempt with no answer. The
                  court may have the filing or not.
                </li>
                <li>
                  If the court can be asked about a submission ID, the service
                  asks and carries on by itself.
                </li>
                <li>
                  If it cannot, the filing is set aside and an alarm tells a
                  person. Never twice and never lost, at the price of a phone
                  call on a rare day.
                </li>
              </ul>
            </div>
            <div className={CARD}>
              <h3 className={CARD_TITLE}>Saving the job with the submission</h3>
              <ul className={CARD_LIST}>
                <li>
                  Writing to the database and sending to a queue are two
                  actions. A crash between them leaves a saved submission that
                  nothing will ever process.
                </li>
                <li>
                  So the job is first written to the database, in the same
                  transaction as the submission, and sent from there. This is
                  known as the outbox pattern.
                </li>
                <li>
                  A DocumentDB transaction must finish within one minute, which
                  is ample for two small writes.
                </li>
              </ul>
            </div>
            <div className={CARD}>
              <h3 className={CARD_TITLE}>Two questions for the court</h3>
              <ul className={CARD_LIST}>
                <li>
                  Can a filing carry your submission ID as a reference, and will
                  a second filing with the same reference be refused? That would
                  make the court a second guard.
                </li>
                <li>
                  Can you ask whether a filing with a given reference exists?
                  That removes the phone call.
                </li>
                <li>
                  Neither is required for the design to be safe. Each makes it
                  need people less often.
                </li>
              </ul>
            </div>
          </div>
        </Chapter>

        <Chapter id="network" no="05" title="Who can reach whom">
          <p>
            Everything runs in one VPC across three zones. Nothing in it has a
            public address. Security groups name exactly which part may open a
            connection to which, and refuse the rest. Ask about any pair.
          </p>
          <Bench tag="try a connection">
            <NetworkChecker />
          </Bench>
          <div className={SMALL_CARDS}>
            <div className={SMALL_CARD}>
              <b className={SMALL_TITLE}>Three kinds of subnet</b>Private
              subnets for the load balancer and every task. Isolated subnets,
              with no route out at all, for the database. Small public subnets
              that hold only the NAT gateways.
            </div>
            <div className={SMALL_CARD}>
              <b className={SMALL_TITLE}>Outbound rules matter too</b>Only the
              e-filing service may connect to the court&apos;s address. A
              compromised portal cannot call out to an attacker&apos;s server,
              because its outbound rules allow the VPC and nothing beyond.
            </div>
            <div className={SMALL_CARD}>
              <b className={SMALL_TITLE}>The dashboard is on the internet</b>
              Staff can reach it from anywhere, so the network does not protect
              it. Sign-in does: single sign-on with a second factor, short
              sessions, a rate limit on the sign-in pages, and an audit trail of
              every change.
            </div>
          </div>
        </Chapter>

        <Chapter id="identity" no="06" title="What each may do">
          <p>
            Network rules decide who can connect. IAM roles decide what a
            service can do once it reaches S3, a queue or a secret. The test of
            a design is what happens after something is broken into. The bench
            starts with the common shortcut.
          </p>
          <Bench tag="break into a service">
            <BlastRadius />
          </Bench>
          <Note>
            The portal and the dashboard hold no permissions and no secrets by
            design. They are the parts strangers can send requests to, so they
            are the parts trusted with nothing.
          </Note>
        </Chapter>

        <Chapter id="data" no="07" title="Protecting the data">
          <p>
            People tell this system about their marriage, their children and
            sometimes about violence at home. Follow each kind of data to where
            it rests and see what stands around it.
          </p>
          <Bench tag="where does it live?">
            <DataPicker />
          </Bench>
          <Note>
            The decision for now is attachments. If the court later asks for
            links, nothing in the pipeline has to change: the documents already
            live in the bucket, so the switch is a download page on the portal
            and a different email template.
          </Note>
        </Chapter>

        <Chapter id="running" no="08" title="Running it">
          <p>
            A design is only reliable if it survives the loss of a whole data
            centre. Start with the cheapest layout and lose a zone. Then spend
            where it counts.
          </p>
          <Bench tag="lose a zone">
            <ZoneLoss />
          </Bench>
          <SubHeading>The alarms that matter</SubHeading>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse text-[15px]">
              <thead>
                <tr>
                  <th className={TH}>Signal</th>
                  <th className={TH}>It means</th>
                  <th className={TH}>What happens</th>
                </tr>
              </thead>
              <tbody>
                {ALARMS.map(([signal, means, action]) => (
                  <tr key={signal}>
                    <td className={TD}>
                      <b>{signal}</b>
                    </td>
                    <td className={TD}>{means}</td>
                    <td className={TD}>{action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className={TWO_UP}>
            <div className={CARD}>
              <h3 className={CARD_TITLE}>Shipping changes</h3>
              <ul className={CARD_LIST}>
                <li>
                  One workflow and one deploy role per service, logging in with
                  OIDC.
                </li>
                <li>
                  Staging first, in its own AWS account, then production after
                  an approval.
                </li>
                <li>
                  Rolling updates with the circuit breaker. Workers finish the
                  message in hand before they stop.
                </li>
              </ul>
            </div>
            <div className={CARD}>
              <h3 className={CARD_TITLE}>Following one filing</h3>
              <ul className={CARD_LIST}>
                <li>
                  The submission ID travels in every message and every log line.
                </li>
                <li>
                  One Logs Insights query on that ID shows the filing&apos;s
                  path through all six services.
                </li>
                <li>
                  The status in the database is the record staff see. The logs
                  are for engineers.
                </li>
              </ul>
            </div>
          </div>
          <p>
            Here is this system with six flaws built in. Pick the fix for each.
          </p>
          <Bench tag="fix the system">
            <CapstoneCheckup />
          </Bench>
        </Chapter>

        <Chapter id="quiz" no="09" title="Quiz">
          <p>Seven questions. Each one explains itself after you answer.</p>
          <Bench tag="check yourself">
            <CapstoneQuiz />
          </Bench>
        </Chapter>
      </main>
    </div>
  );
}
