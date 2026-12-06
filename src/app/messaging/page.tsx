import type { Metadata } from "next";
import { type ChapterLink, ChapterRail } from "@/components/chapter-rail";
import { Bench, Chapter, Note, SubHeading } from "@/components/ui";
import { EventAnatomy } from "@/features/messaging/components/event-anatomy";
import { FanoutSim } from "@/features/messaging/components/fanout-sim";
import { FifoSim } from "@/features/messaging/components/fifo-sim";
import { HeroFate } from "@/features/messaging/components/hero-fate";
import { MsgBlocks } from "@/features/messaging/components/msg-blocks";
import { MsgCheckup } from "@/features/messaging/components/msg-checkup";
import { MsgQuiz } from "@/features/messaging/components/msg-quiz";
import { OrderWalkthrough } from "@/features/messaging/components/order-walkthrough";
import { QueueSim } from "@/features/messaging/components/queue-sim";
import { RuleMatcher } from "@/features/messaging/components/rule-matcher";
import { ServicePicker } from "@/features/messaging/components/service-picker";
import { TimeoutSim } from "@/features/messaging/components/timeout-sim";
import { WorkerScaling } from "@/features/messaging/components/worker-scaling";

export const metadata: Metadata = {
  title: "Messaging",
  description:
    "Amazon SQS, SNS and EventBridge with things you can click: queues, retries, dead letters, ordering, fan-out, event rules and queue workers on ECS.",
};

const CHAPTERS: ChapterLink[] = [
  { id: "start", title: "The question" },
  { id: "map", title: "The map" },
  { id: "which", title: "Queue, topic or bus" },
  { id: "queues", title: "Queues" },
  { id: "timeouts", title: "Timeouts and retries" },
  { id: "ordering", title: "Order and duplicates" },
  { id: "fanout", title: "Topics and fan-out" },
  { id: "events", title: "Events and rules" },
  { id: "workers", title: "Workers on ECS" },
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
    "Shape",
    "One sender, one receiver",
    "One sender, many receivers",
    "Many senders, many receivers, sorted by content",
  ],
  [
    "Who gets a message",
    "One consumer",
    "Every subscriber",
    "Every rule that matches",
  ],
  [
    "How it arrives",
    "Consumers ask for it (pull)",
    "Pushed to subscribers",
    "Pushed to targets",
  ],
  [
    "If nobody is ready",
    "It waits, up to 14 days",
    "Retried for a while, then gone",
    "Retried for up to a day, then gone",
  ],
  [
    "Filtering",
    "None",
    "A filter policy per subscription",
    "An event pattern per rule",
  ],
  [
    "Typical use",
    "Background jobs",
    "Fan-out and alerts",
    "Reacting to AWS events, schedules",
  ],
] as const;

const NUMBERS = [
  ["Visibility timeout", "30 seconds by default, up to 12 hours."],
  ["Retention", "4 days by default, from 1 minute to 14 days."],
  ["Message size", "Up to 1 MiB. Put anything larger in S3 and send the key."],
  ["Long polling", "A receive can wait up to 20 seconds for a message."],
  ["Batch", "Up to 10 messages per send, receive or delete."],
  ["Delay", "A message can be held back for up to 15 minutes."],
] as const;

const QUEUE_TYPES = [
  {
    title: "Standard queue",
    points: [
      "Practically unlimited throughput.",
      "At least once: a message can occasionally arrive twice.",
      "Best-effort order: usually close to the order sent, never promised.",
      "The right default for background jobs.",
    ],
  },
  {
    title: "FIFO queue",
    points: [
      "Strict order within a message group.",
      "Drops a duplicate sent within five minutes.",
      "Lower throughput, and a stuck message blocks its group.",
      "The name must end in .fifo. Choose it at creation: a queue cannot be converted.",
    ],
  },
] as const;

const WATCH = [
  [
    "Age of the oldest message",
    "The best single signal. If it climbs, workers are stuck or too few.",
  ],
  ["Messages visible", "The backlog. This is what worker scaling follows."],
  ["Messages not visible", "How many are being processed right now."],
  [
    "Messages in the dead-letter queue",
    "Should be zero. Alarm on anything above.",
  ],
] as const;

export default function MessagingPage() {
  return (
    <div className="mx-auto grid max-w-[1180px] grid-cols-[minmax(0,1fr)] md:grid-cols-[230px_minmax(0,1fr)]">
      <ChapterRail
        service="Messaging"
        caption="SQS, SNS, EventBridge"
        chapters={CHAPTERS}
      />
      <main className="min-w-0 px-[clamp(16px,4vw,56px)] pb-24">
        <section
          id="start"
          className="grid scroll-mt-16 grid-cols-[minmax(0,1fr)] gap-[26px] pt-14 pb-10"
        >
          <h1 className="max-w-[14ch] text-[clamp(40px,6.4vw,76px)] font-extrabold tracking-[-0.035em]">
            What happens to a <span className="text-accent">message</span> when
            something <span className="text-accent">breaks</span>?
          </h1>
          <p className="text-[19px] text-mute">
            When one service calls another directly, both must be up at the same
            moment, and a failure in one becomes a failure in the other.
            Messaging puts something in between that holds the work: a queue, a
            topic or an event bus. The services stop depending on each
            other&apos;s uptime. In exchange you have to know what happens to a
            message when things go wrong, because that is now where your
            reliability lives.
          </p>
          <HeroFate />
          <p className="text-[15px] text-mute">
            Four of those six endings are settings you choose. The chapters
            below show which.
          </p>
        </section>

        <Chapter id="map" no="01" title="The map">
          <p>
            Ten building blocks across three services. The first three are
            ideas, the next four are things you create, and the last two are the
            settings that decide what happens on a bad day.
          </p>
          <Bench tag="pick a block">
            <MsgBlocks />
          </Bench>
        </Chapter>

        <Chapter id="which" no="02" title="Queue, topic or bus">
          <p>
            The three services overlap, which is why people mix them up. The
            quickest way to tell them apart is to ask who should receive the
            message.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-[15px]">
              <thead>
                <tr>
                  <th className={TH}>
                    <span className="sr-only">Topic</span>
                  </th>
                  <th className={TH}>SQS queue</th>
                  <th className={TH}>SNS topic</th>
                  <th className={TH}>EventBridge bus</th>
                </tr>
              </thead>
              <tbody>
                {VERSUS.map(([topic, sqs, sns, bus]) => (
                  <tr key={topic}>
                    <td className={TD}>
                      <b>{topic}</b>
                    </td>
                    <td className={TD}>{sqs}</td>
                    <td className={TD}>{sns}</td>
                    <td className={TD}>{bus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Bench tag="which one fits?">
            <ServicePicker />
          </Bench>
          <Note>
            They are meant to be combined. The most common design on AWS is a
            topic or a bus in front, for routing, and a queue behind it for
            every consumer, for safety.
          </Note>
        </Chapter>

        <Chapter id="queues" no="03" title="Queues">
          <p>
            A queue has one rule that explains everything else:{" "}
            <b>receiving a message does not remove it</b>. Receiving only hides
            it for a while. The worker must delete it after the work is done. If
            the worker dies first, the message comes back by itself.
          </p>
          <Bench tag="run a queue">
            <QueueSim />
          </Bench>
          <p>
            Try this: let a worker take a message and crash, three times in a
            row. The message ends in the dead-letter queue. That is the queue
            protecting your workers from a message they can never process.
          </p>
          <SubHeading>The numbers worth knowing</SubHeading>
          <div className={SMALL_CARDS}>
            {NUMBERS.map(([title, text]) => (
              <div key={title} className={SMALL_CARD}>
                <b className={SMALL_TITLE}>{title}</b>
                {text}
              </div>
            ))}
          </div>
          <Note>
            Workers should always use long polling. With a wait time of zero, an
            idle worker asks thousands of times an hour and is told
            &quot;nothing&quot; each time, and every request is billed.
          </Note>
        </Chapter>

        <Chapter id="timeouts" no="04" title="Timeouts and retries">
          <p>
            The visibility timeout is how long the queue waits before deciding a
            worker has died. Too short, and healthy workers get their jobs given
            away. Too long, and a real crash is noticed late.
          </p>
          <Bench tag="race the timeout">
            <TimeoutSim />
          </Bench>
          <div className={TWO_UP}>
            <div className={CARD}>
              <h3 className={CARD_TITLE}>Setting the timeout</h3>
              <ul className={CARD_LIST}>
                <li>Start from your slowest normal job and add a margin.</li>
                <li>
                  For jobs of unpredictable length, the worker can extend the
                  timeout of the message it holds while it is still working.
                </li>
                <li>
                  A worker that knows it cannot do the job can set the timeout
                  to zero, which hands the message back at once.
                </li>
              </ul>
            </div>
            <div className={CARD}>
              <h3 className={CARD_TITLE}>Setting the dead-letter queue</h3>
              <ul className={CARD_LIST}>
                <li>
                  The max receive count is how many attempts a message gets.
                  Three to five suits most jobs.
                </li>
                <li>
                  Give the dead-letter queue the longest retention, 14 days, so
                  you have time to look.
                </li>
                <li>
                  After fixing the cause, redrive sends the messages back to the
                  original queue.
                </li>
              </ul>
            </div>
          </div>
        </Chapter>

        <Chapter id="ordering" no="05" title="Order and duplicates">
          <p>
            A standard queue trades two guarantees for speed. Messages can
            arrive in a different order from the one they were sent in, and now
            and then one arrives twice. Most jobs do not care. Some do.
          </p>
          <Bench tag="take them out of order">
            <FifoSim />
          </Bench>
          <div className={TWO_UP}>
            {QUEUE_TYPES.map((type) => (
              <div key={type.title} className={CARD}>
                <h3 className={CARD_TITLE}>{type.title}</h3>
                <ul className={CARD_LIST}>
                  {type.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <SubHeading>Duplicates are your code&apos;s job</SubHeading>
          <p>
            Even a FIFO queue redelivers a message whose worker crashed. So
            every handler should be safe to run twice with the same message,
            which is called being idempotent. The usual way: store the ID of
            each message you have finished, and skip one you have seen. With
            MongoDB, a unique index on that ID does it in one write.
          </p>
          <Note>
            A group ID on a standard queue means something different. It does
            not order anything. It marks which tenant a message belongs to, so
            that one customer who floods the queue does not delay everyone else.
            AWS calls this fair queues.
          </Note>
        </Chapter>

        <Chapter id="fanout" no="06" title="Topics and fan-out">
          <p>
            A queue gives each message to one consumer. When several services
            must each react to the same thing, publish it to an SNS topic
            instead. Every subscription gets its own copy, and each subscription
            can carry a <b>filter policy</b> so it only receives the messages it
            cares about.
          </p>
          <Bench tag="publish a message">
            <FanoutSim />
          </Bench>
          <p>
            A topic stores nothing. If a subscriber cannot be reached, SNS
            retries for a while and then discards the message. That is why the
            subscribers above are queues: the topic does the copying, and each
            queue does the keeping. Follow one order through.
          </p>
          <Bench tag="one order, three services">
            <OrderWalkthrough />
          </Bench>
          <div className={SMALL_CARDS}>
            <div className={SMALL_CARD}>
              <b className={SMALL_TITLE}>The queue needs a policy</b>A queue
              accepts messages from a topic only if its access policy allows
              that topic to send. Forgetting it is the classic reason nothing
              arrives.
            </div>
            <div className={SMALL_CARD}>
              <b className={SMALL_TITLE}>Raw message delivery</b>By default SNS
              wraps your message in its own JSON envelope. Turn on raw delivery
              for a queue subscription to receive exactly what was published.
            </div>
            <div className={SMALL_CARD}>
              <b className={SMALL_TITLE}>Filter on attributes or body</b>A
              policy matches message attributes by default. Set its scope to the
              message body to match fields inside your JSON instead.
            </div>
          </div>
        </Chapter>

        <Chapter id="events" no="07" title="Events and rules">
          <p>
            EventBridge is a router for <b>events</b>: small JSON records saying
            that something happened. Every AWS account has a <b>default bus</b>{" "}
            that AWS services already write to. When a task stops, an alarm
            fires or a deployment finishes, an event is there whether or not
            anyone is listening. Every event has the same envelope.
          </p>
          <Bench tag="read an event">
            <EventAnatomy />
          </Bench>
          <p>
            A <b>rule</b> holds an event pattern, which has the same shape as
            the events it wants, and up to five targets. The matching works like
            an SNS filter policy, with one addition: a pattern can reach into
            nested fields.
          </p>
          <Bench tag="which rules fire?">
            <RuleMatcher />
          </Bench>
          <div className={TWO_UP}>
            <div className={CARD}>
              <h3 className={CARD_TITLE}>When delivery fails</h3>
              <ul className={CARD_LIST}>
                <li>
                  A rule retries its target for up to 24 hours and 185 attempts
                  by default.
                </li>
                <li>
                  After that the event is dropped, unless the target has a
                  dead-letter queue. Add one.
                </li>
                <li>
                  S3 sends its events to the bus only after you turn that on for
                  the bucket.
                </li>
              </ul>
            </div>
            <div className={CARD}>
              <h3 className={CARD_TITLE}>Scheduler</h3>
              <ul className={CARD_LIST}>
                <li>
                  EventBridge Scheduler starts a target at fixed times, with a
                  cron or rate expression, or once at a given moment.
                </li>
                <li>
                  It can run an ECS task directly, which makes it the
                  replacement for a cron server.
                </li>
                <li>Schedules have a time zone, so 02:00 means 02:00.</li>
              </ul>
            </div>
          </div>
          <Note>
            Since September 2026 there are two kinds of bus you can create. The
            older kind, with rules and targets as shown here, is now labelled
            Custom Event Bus - Classic. The new Custom Event Bus replaces rules
            with <b>subscribers</b>, keeps events for a period you set so they
            can be replayed, and can deliver in order. Its retry defaults are
            much shorter: 5 attempts or 300 seconds. The ideas in this chapter
            carry over; the default bus for AWS events is what you will meet
            first.
          </Note>
        </Chapter>

        <Chapter id="workers" no="08" title="Workers on ECS">
          <p>
            A queue worker is an ECS service like your API, minus the load
            balancer. Nothing calls it. It runs a loop: ask the queue for
            messages, process them, delete them, ask again. Its task role needs
            permission to receive and delete on that one queue.
          </p>
          <p>
            Because the queue holds the work, the number of workers can follow
            the backlog rather than being guessed in advance.
          </p>
          <Bench tag="size the workers">
            <WorkerScaling />
          </Bench>
          <SubHeading>What to watch</SubHeading>
          <div className={SMALL_CARDS}>
            {WATCH.map(([title, text]) => (
              <div key={title} className={SMALL_CARD}>
                <b className={SMALL_TITLE}>{title}</b>
                {text}
              </div>
            ))}
          </div>
          <p>
            Here is a worker setup with six common flaws. Pick the fix for each.
          </p>
          <Bench tag="fix the setup">
            <MsgCheckup />
          </Bench>
          <Note>
            In NestJS, a worker is an application without an HTTP listener:
            create it with an application context, start the polling loop in a
            provider, and stop the loop in a shutdown hook so the message in
            hand is finished before the task exits.
          </Note>
        </Chapter>

        <Chapter id="quiz" no="09" title="Quiz">
          <p>Seven questions. Each one explains itself after you answer.</p>
          <Bench tag="check yourself">
            <MsgQuiz />
          </Bench>
        </Chapter>
      </main>
    </div>
  );
}
