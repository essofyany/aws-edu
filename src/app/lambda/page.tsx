import type { Metadata } from "next";
import { type ChapterLink, ChapterRail } from "@/components/chapter-rail";
import { Bench, Chapter, Note, SubHeading } from "@/components/ui";
import { ComputePicker } from "@/features/lambda/components/compute-picker";
import { ConcurrencySim } from "@/features/lambda/components/concurrency-sim";
import { CostCalc } from "@/features/lambda/components/cost-calc";
import { EnvPool } from "@/features/lambda/components/env-pool";
import { HandlerAnatomy } from "@/features/lambda/components/handler-anatomy";
import { HeroFit } from "@/features/lambda/components/hero-fit";
import { InvokeSim } from "@/features/lambda/components/invoke-sim";
import { LambdaBlocks } from "@/features/lambda/components/lambda-blocks";
import { LambdaCheckup } from "@/features/lambda/components/lambda-checkup";
import { LambdaQuiz } from "@/features/lambda/components/lambda-quiz";
import { LimitChecker } from "@/features/lambda/components/limit-checker";

export const metadata: Metadata = {
  title: "Lambda",
  description:
    "AWS Lambda with things you can click: handlers, the three ways a function is invoked, cold starts, cost against a container, limits and concurrency.",
};

const CHAPTERS: ChapterLink[] = [
  { id: "start", title: "The question" },
  { id: "map", title: "The map" },
  { id: "handler", title: "The handler" },
  { id: "invoke", title: "Three ways in" },
  { id: "cold", title: "Cold and warm" },
  { id: "cost", title: "Memory, time, money" },
  { id: "limits", title: "The walls" },
  { id: "concurrency", title: "Concurrency" },
  { id: "containers", title: "Lambda or a container" },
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

const KINDS = [
  [
    "Your code is",
    "A handler that receives an event",
    "An ordinary HTTP server listening on a port",
  ],
  ["Requests per environment", "One at a time", "Many at once, up to 128"],
  [
    "You pay for",
    "Each request, and its running time",
    "Each request, the CPU it really uses, and memory",
  ],
  ["Longest run", "30 minutes", "15 minutes"],
  [
    "Languages",
    "Node.js, Python, Java, .NET, Ruby and more",
    "Node.js only, at launch",
  ],
  ["Meant for", "Events, queues, schedules, glue", "APIs and web apps"],
] as const;

const WALLS = [
  ["Run time", "30 minutes at most. It was 15 until November 2026."],
  [
    "Memory",
    "128 MB to 10,240 MB. CPU grows with it: about one vCPU at 1,769 MB.",
  ],
  [
    "Request and response",
    "6 MB each when the caller waits. 1 MB for an asynchronous event.",
  ],
  [
    "Package",
    "250 MB unzipped as a zip file, or a container image of up to 10 GB.",
  ],
  [
    "Concurrency",
    "1,000 environments at once per Region by default, shared by all functions. It can be raised.",
  ],
  [
    "Scaling speed",
    "Each function can add 1,000 environments every 10 seconds.",
  ],
] as const;

export default function LambdaPage() {
  return (
    <div className="mx-auto grid max-w-[1180px] grid-cols-[minmax(0,1fr)] md:grid-cols-[230px_minmax(0,1fr)]">
      <ChapterRail service="Lambda" caption="Functions" chapters={CHAPTERS} />
      <main className="min-w-0 px-[clamp(16px,4vw,56px)] pb-24">
        <section
          id="start"
          className="grid scroll-mt-16 grid-cols-[minmax(0,1fr)] gap-[26px] pt-14 pb-10"
        >
          <h1 className="max-w-[14ch] text-[clamp(40px,6.4vw,76px)] font-extrabold tracking-[-0.035em]">
            Should this be a <span className="text-accent">function</span> or a{" "}
            <span className="text-accent">container</span>?
          </h1>
          <p className="text-[19px] text-mute">
            With ECS you run a service: tasks that are always up, waiting for
            work. Lambda turns that around. You hand AWS a piece of code, and it
            runs only when something happens: a file arrives, a message lands, a
            schedule ticks. Nothing runs in between and nothing is billed. That
            suits some work very well and other work not at all.
          </p>
          <HeroFit />
          <p className="text-[15px] text-mute">
            Three things decide the answer: how long the work runs, how much it
            needs, and how often it is idle. The chapters below take them one at
            a time.
          </p>
        </section>

        <Chapter id="map" no="01" title="The map">
          <p>
            Ten building blocks. If you know ECS, an execution environment is a
            task that AWS starts and stops for you, the execution role is the
            task role, and concurrency is the task count.
          </p>
          <Bench tag="pick a block">
            <LambdaBlocks />
          </Bench>
        </Chapter>

        <Chapter id="handler" no="02" title="The handler">
          <p>
            A function has no <code>main</code>, no server and no loop. It
            exports one handler, and Lambda calls it with an event. Here is a
            complete worker for an SQS queue that saves orders to MongoDB. Click
            a line.
          </p>
          <Bench tag="read the handler">
            <HandlerAnatomy />
          </Bench>
          <Note>
            Compare this with the queue worker from the messaging lesson. There
            you wrote the polling loop, the deletes and the scaling. Here Lambda
            does all three, and your code is only the part in the middle.
          </Note>
        </Chapter>

        <Chapter id="invoke" no="03" title="Three ways in">
          <p>
            Every trigger uses one of three ways to call a function, and the way
            decides what happens when your code fails. This is the part of
            Lambda people learn from an incident. Learn it here.
          </p>
          <Bench tag="make it fail">
            <InvokeSim />
          </Bench>
          <div className={SMALL_CARDS}>
            <div className={SMALL_CARD}>
              <b className={SMALL_TITLE}>Synchronous</b>The caller is on the
              line. Keep these fast, and let the caller handle errors.
            </div>
            <div className={SMALL_CARD}>
              <b className={SMALL_TITLE}>Asynchronous</b>Lambda queues the event
              for you. Always set an on-failure destination, or failed events
              vanish.
            </div>
            <div className={SMALL_CARD}>
              <b className={SMALL_TITLE}>Polling</b>Lambda reads a queue or
              stream for you. Retries follow the source&apos;s rules, so give
              the queue a dead-letter queue.
            </div>
          </div>
        </Chapter>

        <Chapter id="cold" no="04" title="Cold and warm">
          <p>
            Your code runs inside an <b>execution environment</b>, a small
            private virtual machine. Starting one takes time: fetch the code,
            start Node.js, run everything outside your handler. That delay is a{" "}
            <b>cold start</b>. Afterwards the environment is kept for a while
            and reused, and those calls are warm.
          </p>
          <Bench tag="send some requests">
            <EnvPool />
          </Bench>
          <div className={TWO_UP}>
            <div className={CARD}>
              <h3 className={CARD_TITLE}>What makes a cold start long</h3>
              <ul className={CARD_LIST}>
                <li>A large bundle with many dependencies to load.</li>
                <li>
                  Heavy start-up work: a framework booting, connections opening.
                </li>
                <li>Too little memory, which also means too little CPU.</li>
              </ul>
            </div>
            <div className={CARD}>
              <h3 className={CARD_TITLE}>When it matters</h3>
              <ul className={CARD_LIST}>
                <li>
                  For queue workers and schedules, almost never. Nobody is
                  waiting.
                </li>
                <li>
                  For an API a person is waiting on, it can. Provisioned
                  concurrency keeps a set number of environments warm, for an
                  hourly fee.
                </li>
                <li>
                  Bundle and tree-shake your code. It is the cheapest fix.
                </li>
              </ul>
            </div>
          </div>
        </Chapter>

        <Chapter id="cost" no="05" title="Memory, time, money">
          <p>
            The bill has two parts: a small fee per request, and the memory you
            chose multiplied by how long each call ran, counted by the
            millisecond. There is no charge for being deployed. That makes the
            comparison with a container a question of how busy the code is.
          </p>
          <Bench tag="function or container?">
            <CostCalc />
          </Bench>
          <Note>
            Every account also gets one million requests and 400,000 GB-seconds
            free each month, permanently. A small scheduled job or a lightly
            used worker often costs nothing at all.
          </Note>
        </Chapter>

        <Chapter id="limits" no="06" title="The walls">
          <p>
            A function runs inside fixed limits. Most never matter. The few that
            do decide whether a job can be a function at all.
          </p>
          <div className={SMALL_CARDS}>
            {WALLS.map(([title, text]) => (
              <div key={title} className={SMALL_CARD}>
                <b className={SMALL_TITLE}>{title}</b>
                {text}
              </div>
            ))}
          </div>
          <Bench tag="check a job against the walls">
            <LimitChecker />
          </Bench>
        </Chapter>

        <Chapter id="concurrency" no="07" title="Concurrency">
          <p>
            Because an environment serves one request at a time, the number of
            environments running is simple arithmetic: requests per second
            multiplied by seconds per request. Lambda adds them without being
            asked, up to a limit.
          </p>
          <Bench tag="turn up the traffic">
            <ConcurrencySim />
          </Bench>
          <SubHeading>The database is the real limit</SubHeading>
          <p>
            Lambda will happily run 800 copies of your code. Each holds a
            connection, and MongoDB or DocumentDB has a ceiling on connections.
            For a queue-driven function, cap the concurrency of the trigger or
            the function, and let the queue hold the rest. Scaling without limit
            is only useful when everything behind the function scales too.
          </p>
        </Chapter>

        <Chapter id="containers" no="08" title="Lambda or a container">
          <p>
            The choice is less sharp than it used to be. A function can be
            packaged as a container image from ECR, up to 10 GB, so your
            Dockerfile skills carry over. And since October 2026 there is a
            second kind of function that runs a normal web server.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-[15px]">
              <thead>
                <tr>
                  <th className={TH}>
                    <span className="sr-only">Topic</span>
                  </th>
                  <th className={TH}>Event Function</th>
                  <th className={TH}>Web Function</th>
                </tr>
              </thead>
              <tbody>
                {KINDS.map(([topic, eventFn, webFn]) => (
                  <tr key={topic}>
                    <td className={TD}>
                      <b>{topic}</b>
                    </td>
                    <td className={TD}>{eventFn}</td>
                    <td className={TD}>{webFn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Everything earlier in this lesson describes Event Functions, the
            kind Lambda has always had. Pick a situation to see which form of
            compute suits it.
          </p>
          <Bench tag="what should run this?">
            <ComputePicker />
          </Bench>
          <p>
            Here is a function setup with six common flaws. Pick the fix for
            each.
          </p>
          <Bench tag="fix the function">
            <LambdaCheckup />
          </Bench>
        </Chapter>

        <Chapter id="quiz" no="09" title="Quiz">
          <p>Seven questions. Each one explains itself after you answer.</p>
          <Bench tag="check yourself">
            <LambdaQuiz />
          </Bench>
        </Chapter>
      </main>
    </div>
  );
}
