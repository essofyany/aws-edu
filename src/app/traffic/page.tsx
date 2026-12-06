import type { Metadata } from "next";
import { type ChapterLink, ChapterRail } from "@/components/chapter-rail";
import { Bench, Chapter, Note, SubHeading } from "@/components/ui";
import { CertChecker } from "@/features/traffic/components/cert-checker";
import { CertWalkthrough } from "@/features/traffic/components/cert-walkthrough";
import { DnsWalkthrough } from "@/features/traffic/components/dns-walkthrough";
import { HealthSim } from "@/features/traffic/components/health-sim";
import { HeroRequest } from "@/features/traffic/components/hero-request";
import { RecordAnatomy } from "@/features/traffic/components/record-anatomy";
import { RecordChooser } from "@/features/traffic/components/record-chooser";
import { RequestTracer } from "@/features/traffic/components/request-tracer";
import { RoutingSim } from "@/features/traffic/components/routing-sim";
import { RuleMatcher } from "@/features/traffic/components/rule-matcher";
import { TrafficBlocks } from "@/features/traffic/components/traffic-blocks";
import { TrafficQuiz } from "@/features/traffic/components/traffic-quiz";
import { TtlSim } from "@/features/traffic/components/ttl-sim";

export const metadata: Metadata = {
  title: "Traffic",
  description:
    "DNS and load balancing on AWS explained with things you can click: Route 53 records and routing policies, ACM certificates, listeners, rules and health checks.",
};

const CHAPTERS: ChapterLink[] = [
  { id: "start", title: "The question" },
  { id: "map", title: "The map" },
  { id: "dns", title: "How DNS answers" },
  { id: "records", title: "Records and alias" },
  { id: "policies", title: "Routing policies" },
  { id: "certs", title: "Certificates" },
  { id: "balancers", title: "Load balancers" },
  { id: "health", title: "Health checks" },
  { id: "tracer", title: "Request tracer" },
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

const BALANCERS = [
  [
    "Understands",
    "HTTP and HTTPS: hosts, paths, headers",
    "Raw TCP, UDP and TLS connections",
  ],
  ["Routes by", "Rules on the request", "Port only"],
  ["Address", "A DNS name whose IPs change", "One fixed IP per zone"],
  [
    "Extras",
    "Redirects, fixed responses, login, web firewall",
    "Very high throughput, keeps the client's IP",
  ],
  [
    "Use it for",
    "Web apps and APIs. The default for ECS services",
    "Non-HTTP protocols, or when a fixed IP is required",
  ],
] as const;

const ERRORS = [
  [
    "502 Bad Gateway",
    "The task answered badly: it closed the connection or crashed mid-request. Look at the app's logs.",
  ],
  [
    "503 Service Unavailable",
    "The target group has no targets. Look at why tasks are not starting.",
  ],
  [
    "504 Gateway Time-out",
    "The task did not answer in time: a security group in the way, or a slow request. Look at the network, then the app.",
  ],
] as const;

export default function TrafficPage() {
  return (
    <div className="mx-auto grid max-w-[1180px] grid-cols-[minmax(0,1fr)] md:grid-cols-[230px_minmax(0,1fr)]">
      <ChapterRail
        service="Traffic"
        caption="AWS field guide · service 06 · Route 53, ACM, load balancers"
        chapters={CHAPTERS}
      />
      <main className="min-w-0 px-[clamp(16px,4vw,56px)] pb-24">
        <section
          id="start"
          className="grid scroll-mt-16 grid-cols-[minmax(0,1fr)] gap-[26px] pt-14 pb-10"
        >
          <h1 className="max-w-[13ch] text-[clamp(40px,6.4vw,76px)] font-extrabold tracking-[-0.035em]">
            Where does this <span className="text-accent">request</span> end{" "}
            <span className="text-accent">up</span>?
          </h1>
          <p className="text-[19px] text-mute">
            Between a user typing <code>api.acme.example</code> and one of your
            tasks answering sit three services. <b>Route 53</b> turns the name
            into an address, <b>ACM</b> supplies the certificate that makes it
            HTTPS, and a <b>load balancer</b> picks a healthy task. Seven links
            in all, and each one fails in its own recognisable way.
          </p>
          <HeroRequest />
          <p className="text-[15px] text-mute">
            Learn which symptom belongs to which link and you know where to
            look. Chapter 08 puts all seven switches in your hands.
          </p>
        </section>

        <Chapter id="map" no="01" title="The map">
          <p>
            Ten building blocks, in the order a request meets them: five for the
            name, one for trust, four for the front door.
          </p>
          <Bench tag="pick a block">
            <TrafficBlocks />
          </Bench>
          <Note>
            You can buy a domain anywhere and still use Route 53 for its DNS.
            What matters is that the registrar lists Route 53&apos;s four name
            servers for the domain.
          </Note>
        </Chapter>

        <Chapter id="dns" no="02" title="How DNS answers">
          <p>
            DNS is the internet&apos;s phone book: names in, addresses out. No
            single server knows everything. A chain of them each knows who to
            ask next, and everyone remembers answers for a while to keep it
            fast.
          </p>
          <Bench tag="follow one lookup">
            <DnsWalkthrough />
          </Bench>
          <SubHeading>What a record looks like</SubHeading>
          <p>
            Every line in a hosted zone has the same four parts. Pick a record
            type and click each part.
          </p>
          <Bench tag="take a record apart">
            <RecordAnatomy />
          </Bench>
        </Chapter>

        <Chapter id="records" no="03" title="Records and alias">
          <p>
            The question you will face most often is which record to create. It
            depends on two things: whether the name is the bare domain, and what
            it should point at.
          </p>
          <Bench tag="choose a record">
            <RecordChooser />
          </Bench>
          <SubHeading>Why a change takes time</SubHeading>
          <p>
            Route 53 serves a changed record within about a minute. The rest of
            the world keeps its remembered copy until the old TTL runs out.
            Change a record and wait.
          </p>
          <Bench tag="wait for the TTL">
            <TtlSim />
          </Bench>
          <Note>
            Before a planned move, lower the TTL to a minute a day ahead. After
            the move, raise it again. Alias records to load balancers already
            use a short TTL.
          </Note>
        </Chapter>

        <Chapter id="policies" no="04" title="Routing policies">
          <p>
            A name can have more than one answer, and a <b>routing policy</b>{" "}
            decides which one each user gets. Acme runs the same service in two
            regions. Change the policy, move the user, and break an endpoint.
          </p>
          <Bench tag="route users to two regions">
            <RoutingSim />
          </Bench>
          <Note>
            All but simple routing can use Route 53 health checks, which call
            your endpoint from around the world and stop handing out an address
            that does not answer.
          </Note>
        </Chapter>

        <Chapter id="certs" no="05" title="Certificates">
          <p>
            HTTPS needs a certificate: proof, signed by a trusted authority,
            that the server really speaks for the name in the address bar. ACM
            (AWS Certificate Manager) issues them, keeps the private key out of
            your hands, and renews them for you.
          </p>
          <Bench tag="get a certificate">
            <CertWalkthrough />
          </Bench>
          <SubHeading>Which names does it cover?</SubHeading>
          <p>
            A certificate is valid only for the names written on it. The classic
            mistake is a wildcard that does not cover what you assumed.
          </p>
          <Bench tag="test a certificate">
            <CertChecker />
          </Bench>
          <Note>
            A certificate lives in one region and must be in the same region as
            the load balancer that uses it. CloudFront is the exception: its
            certificates must be in us-east-1.
          </Note>
        </Chapter>

        <Chapter id="balancers" no="06" title="Load balancers">
          <p>
            A load balancer gives many changing tasks one stable front door. It
            sits in public subnets across at least two zones and scales by
            itself. AWS offers two you will actually choose between.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-[15px]">
              <thead>
                <tr>
                  <th className={TH}>
                    <span className="sr-only">Property</span>
                  </th>
                  <th className={TH}>Application Load Balancer</th>
                  <th className={TH}>Network Load Balancer</th>
                </tr>
              </thead>
              <tbody>
                {BALANCERS.map(([property, alb, nlb]) => (
                  <tr key={property}>
                    <td className={TD}>
                      <b>{property}</b>
                    </td>
                    <td className={TD}>{alb}</td>
                    <td className={TD}>{nlb}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            On an Application Load Balancer, a <b>listener</b> accepts
            connections on a port and its <b>rules</b> decide where each request
            goes. One load balancer can front many services this way. Send it
            some requests.
          </p>
          <Bench tag="match a request to a rule">
            <RuleMatcher />
          </Bench>
          <Note>
            The usual pair of listeners: HTTPS on 443 with your rules and
            certificate, and HTTP on 80 whose only job is to redirect to HTTPS.
          </Note>
        </Chapter>

        <Chapter id="health" no="07" title="Health checks">
          <p>
            A <b>target group</b> is the list of tasks behind a rule. The load
            balancer calls a health path on each one, over and over, and only
            sends users to those that keep answering. It never acts on one
            result. It waits for a run of them.
          </p>
          <Bench tag="break and heal a task">
            <HealthSim />
          </Bench>
          <div className={TWO_UP}>
            <div className={CARD}>
              <h4 className={CARD_TITLE}>
                Settings that shape your deployments
              </h4>
              <ul className={CARD_LIST}>
                <li>
                  <b>Deregistration delay.</b> How long a leaving task may
                  finish open requests. The default is 300 seconds, which is why
                  ECS deployments can feel slow. Short API calls are fine with
                  30.
                </li>
                <li>
                  <b>Health path.</b> Point it at a cheap endpoint that answers
                  200 without touching the database.
                </li>
              </ul>
            </div>
            <div className={CARD}>
              <h4 className={CARD_TITLE}>When everything looks unhealthy</h4>
              <ul className={CARD_LIST}>
                <li>
                  If every target in a group fails its checks, the load balancer
                  sends traffic to all of them anyway. A broken health path
                  should not take the whole site down.
                </li>
                <li>
                  An empty target group is different: there is nowhere to send,
                  so users get 503.
                </li>
              </ul>
            </div>
          </div>
        </Chapter>

        <Chapter id="tracer" no="08" title="Request tracer">
          <p>
            Here is the whole path with every link exposed. Break one and see
            where the request dies and what the user gets. The three 5xx codes
            are the ones you will meet most.
          </p>
          <Bench tag="break the path">
            <RequestTracer />
          </Bench>
          <div className={SMALL_CARDS}>
            {ERRORS.map(([name, text]) => (
              <div key={name} className={SMALL_CARD}>
                <b className={SMALL_TITLE}>{name}</b>
                {text}
              </div>
            ))}
          </div>
        </Chapter>

        <Chapter id="quiz" no="09" title="Quiz">
          <p>Seven questions. Each explains itself once you answer.</p>
          <Bench>
            <TrafficQuiz />
          </Bench>
        </Chapter>
      </main>
    </div>
  );
}
