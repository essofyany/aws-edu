import type { Metadata } from "next";
import { type ChapterLink, ChapterRail } from "@/components/chapter-rail";
import { Bench, Chapter, Chip, Note, SubHeading } from "@/components/ui";
import { AlarmSim } from "@/features/observability/components/alarm-sim";
import { HeroSignal } from "@/features/observability/components/hero-signal";
import { IncidentWalkthrough } from "@/features/observability/components/incident-walkthrough";
import { LogExplorer } from "@/features/observability/components/log-explorer";
import { MetricAnatomy } from "@/features/observability/components/metric-anatomy";
import { ObsBlocks } from "@/features/observability/components/obs-blocks";
import { ObsCheckup } from "@/features/observability/components/obs-checkup";
import { ObsQuiz } from "@/features/observability/components/obs-quiz";
import { StatExplorer } from "@/features/observability/components/stat-explorer";
import { ToolPicker } from "@/features/observability/components/tool-picker";
import { TrailSearch } from "@/features/observability/components/trail-search";
import { VisibilityMatrix } from "@/features/observability/components/visibility-matrix";

export const metadata: Metadata = {
  title: "Observability",
  description:
    "Monitoring on AWS explained with things you can click: CloudWatch metrics, logs and alarms, CloudTrail, and what you can and cannot see on EC2, ECS, Fargate and S3.",
};

const CHAPTERS: ChapterLink[] = [
  { id: "start", title: "The question" },
  { id: "map", title: "The map" },
  { id: "tools", title: "Which tool" },
  { id: "metrics", title: "Metrics" },
  { id: "logs", title: "Logs" },
  { id: "alarms", title: "Alarms" },
  { id: "visibility", title: "What you can see" },
  { id: "trail", title: "CloudTrail" },
  { id: "practice", title: "In practice" },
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

const KINDS = [
  [
    "There by default",
    "AWS measures it from the outside and sends it to CloudWatch without being asked. Mostly numbers about its own services.",
  ],
  [
    "Must be turned on",
    "AWS can collect it, but only after you flip a setting or install an agent. Often because it costs money or lives inside your machine.",
  ],
  [
    "You must build it",
    "Only your application knows it. If the code does not print it, publish it or trace it, it does not exist.",
  ],
  [
    "Not possible",
    "On the other side of the line between you and AWS. No setting reveals it.",
  ],
] as const;

const ALARM_ACTIONS = [
  [
    "Notify people",
    "Send to an SNS topic that reaches email, chat or a paging tool.",
  ],
  [
    "Scale",
    "Add or remove ECS tasks or EC2 instances. This is how Auto Scaling works underneath.",
  ],
  [
    "Combine",
    "A composite alarm fires only when several others agree, such as high errors and high latency together.",
  ],
] as const;

export default function ObservabilityPage() {
  return (
    <div className="mx-auto grid max-w-[1180px] grid-cols-[minmax(0,1fr)] md:grid-cols-[230px_minmax(0,1fr)]">
      <ChapterRail
        service="Observability"
        caption="AWS field guide · service 08 · CloudWatch, CloudTrail"
        chapters={CHAPTERS}
      />
      <main className="min-w-0 px-[clamp(16px,4vw,56px)] pb-24">
        <section
          id="start"
          className="grid scroll-mt-16 grid-cols-[minmax(0,1fr)] gap-[26px] pt-14 pb-10"
        >
          <h1 className="max-w-[12ch] text-[clamp(40px,6.4vw,76px)] font-extrabold tracking-[-0.035em]">
            Can I <span className="text-accent">see</span> this, or am I{" "}
            <span className="text-accent">blind</span>?
          </h1>
          <p className="text-[19px] text-mute">
            <b>CloudWatch</b> collects numbers and logs from almost everything
            in AWS, and <b>CloudTrail</b> records who changed what. Together
            they show a great deal, but not everything, and the gaps are where
            outages hide. The useful skill is knowing, before something breaks,
            which things you can already see and which you cannot.
          </p>
          <HeroSignal />
          <p className="text-[15px] text-mute">
            Chapter 06 lists every signal for EC2, ECS and Fargate, S3, the load
            balancer and your own app, sorted by how much work it takes to see
            it.
          </p>
        </section>

        <Chapter id="map" no="01" title="The map">
          <p>
            Ten building blocks. Most belong to CloudWatch. The last is a
            separate service that is easy to confuse with it.
          </p>
          <Bench tag="pick a block">
            <ObsBlocks />
          </Bench>
          <Note>
            CloudWatch tells you how your system is behaving. CloudTrail tells
            you what people and programs did to it. An incident usually needs
            both.
          </Note>
        </Chapter>

        <Chapter id="tools" no="02" title="Which tool">
          <p>
            Every monitoring question is one of a few kinds, and each kind has
            its tool. Getting this match right saves more time than any
            dashboard.
          </p>
          <Bench tag="pick a question">
            <ToolPicker />
          </Bench>
        </Chapter>

        <Chapter id="metrics" no="03" title="Metrics">
          <p>
            A metric is a number measured again and again. Every one in
            CloudWatch is identified the same way, and reading that address
            tells you what a graph is really showing. Click the parts.
          </p>
          <Bench tag="take a metric apart">
            <MetricAnatomy />
          </Bench>
          <SubHeading>The statistic changes the story</SubHeading>
          <p>
            Each point on a graph squeezes many measurements into one number.
            Which number you pick decides what you notice. Here is one minute of
            real-looking traffic.
          </p>
          <Bench tag="choose a statistic">
            <StatExplorer />
          </Bench>
          <div className={TWO_UP}>
            <div className={CARD}>
              <h4 className={CARD_TITLE}>How fine, how long</h4>
              <ul className={CARD_LIST}>
                <li>
                  Most AWS metrics arrive once a minute. EC2 is every five
                  minutes unless you pay for detailed monitoring.
                </li>
                <li>
                  One-minute points are kept for 15 days, five-minute points for
                  63 days, hourly points for 15 months.
                </li>
                <li>
                  Anything shorter than a minute is invisible in a standard
                  metric.
                </li>
              </ul>
            </div>
            <div className={CARD}>
              <h4 className={CARD_TITLE}>Metrics of your own</h4>
              <ul className={CARD_LIST}>
                <li>
                  Publish numbers only your app knows: orders, queue depth,
                  cache hits.
                </li>
                <li>
                  The easy way from a container is a specially shaped JSON log
                  line that CloudWatch turns into a metric.
                </li>
                <li>Each distinct series is billed, so keep dimensions few.</li>
              </ul>
            </div>
          </div>
        </Chapter>

        <Chapter id="logs" no="04" title="Logs">
          <p>
            A log line is the only signal that says, in words, what happened.
            CloudWatch Logs keeps them in <b>log groups</b>, one per
            application, and <b>Logs Insights</b> lets you ask questions of
            them. Build a query.
          </p>
          <Bench tag="question the logs">
            <LogExplorer />
          </Bench>
          <div className={TWO_UP}>
            <div className={CARD}>
              <h4 className={CARD_TITLE}>Getting logs in</h4>
              <ul className={CARD_LIST}>
                <li>
                  ECS and Fargate: whatever the container prints, if the task
                  definition has a log configuration.
                </li>
                <li>
                  EC2: nothing, until the CloudWatch agent is told which files
                  to ship.
                </li>
                <li>
                  Write one JSON object per line. Then every field can be
                  filtered and counted, as above.
                </li>
              </ul>
            </div>
            <div className={CARD}>
              <h4 className={CARD_TITLE}>What they cost you later</h4>
              <ul className={CARD_LIST}>
                <li>
                  You pay to ingest each gigabyte, and again each month to keep
                  it.
                </li>
                <li>
                  A new log group never expires. Set a retention period on every
                  one.
                </li>
                <li>
                  Never log secrets or personal data. Logs are read by many
                  people and kept a long time.
                </li>
              </ul>
            </div>
          </div>
        </Chapter>

        <Chapter id="alarms" no="05" title="Alarms">
          <p>
            Nobody watches a dashboard at night. An alarm watches one metric for
            you and changes state when it stays past a threshold for long
            enough. How long is the whole art: change the rule and see how often
            the same minute of trouble would wake you.
          </p>
          <Bench tag="tune an alarm">
            <AlarmSim />
          </Bench>
          <div className={SMALL_CARDS}>
            {ALARM_ACTIONS.map(([name, text]) => (
              <div key={name} className={SMALL_CARD}>
                <b className={SMALL_TITLE}>{name}</b>
                {text}
              </div>
            ))}
          </div>
        </Chapter>

        <Chapter id="visibility" no="06" title="What you can see">
          <p>
            This is the chapter to keep open. Every signal falls into one of
            four kinds, depending on who has to do the work before it exists.
          </p>
          <div className={SMALL_CARDS}>
            {KINDS.map(([name, text]) => (
              <div key={name} className={SMALL_CARD}>
                <b className={SMALL_TITLE}>{name}</b>
                {text}
              </div>
            ))}
          </div>
          <Bench tag="filter by service">
            <VisibilityMatrix />
          </Bench>
          <Note>
            The pattern: AWS shows you its side for free, charges for a closer
            look at yours, and cannot know anything your code does not say. The
            list is a selection of the signals that matter most, not a complete
            catalogue.
          </Note>
        </Chapter>

        <Chapter id="trail" no="07" title="CloudTrail">
          <p>
            Every action in AWS is an API call, whether it comes from the
            console, a script or a running task. CloudTrail writes each one
            down. At 10:03 someone made a bucket public. Find out who, and
            whether anything was taken.
          </p>
          <Bench tag="search the trail">
            <TrailSearch />
          </Bench>
        </Chapter>

        <Chapter id="practice" no="08" title="In practice">
          <p>
            One real-shaped incident, using everything above in the order you
            would reach for it.
          </p>
          <Bench tag="follow one incident">
            <IncidentWalkthrough />
          </Bench>
          <SubHeading>Close the gaps before you need them</SubHeading>
          <p>
            Each step of that investigation depended on something that had been
            switched on earlier. Acme&apos;s other account has none of it. Fix
            each gap.
          </p>
          <Bench tag="set up the basics">
            <div>
              <Chip>made-up account</Chip>
            </div>
            <ObsCheckup />
          </Bench>
          <Note>
            For traces, instrument new services with OpenTelemetry. The older
            X-Ray SDKs and daemon are in maintenance and lose support in
            February 2027, while the tracing service itself carries on.
          </Note>
        </Chapter>

        <Chapter id="quiz" no="09" title="Quiz">
          <p>Seven questions. Each explains itself once you answer.</p>
          <Bench>
            <ObsQuiz />
          </Bench>
        </Chapter>
      </main>
    </div>
  );
}
