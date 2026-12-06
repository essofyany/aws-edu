import type { Metadata } from "next";
import { type ChapterLink, ChapterRail } from "@/components/chapter-rail";
import { Bench, Chapter, Note, SubHeading } from "@/components/ui";
import { BehaviorMatcher } from "@/features/cloudfront/components/behavior-matcher";
import { CacheKeySim } from "@/features/cloudfront/components/cache-key-sim";
import { CfBlocks } from "@/features/cloudfront/components/cf-blocks";
import { CfCheckup } from "@/features/cloudfront/components/cf-checkup";
import { CfQuiz } from "@/features/cloudfront/components/cf-quiz";
import { DomainChecker } from "@/features/cloudfront/components/domain-checker";
import { EdgePicker } from "@/features/cloudfront/components/edge-picker";
import { HeroEdge } from "@/features/cloudfront/components/hero-edge";
import { LatencySim } from "@/features/cloudfront/components/latency-sim";
import { OriginAccess } from "@/features/cloudfront/components/origin-access";
import { ReleaseSim } from "@/features/cloudfront/components/release-sim";
import { TtlSim } from "@/features/cloudfront/components/ttl-sim";

export const metadata: Metadata = {
  title: "CloudFront",
  description:
    "Amazon CloudFront with things you can click: edge caching, behaviors, cache keys, TTLs, releasing a new version, private S3 origins and custom domains.",
};

const CHAPTERS: ChapterLink[] = [
  { id: "start", title: "The question" },
  { id: "map", title: "The map" },
  { id: "edge", title: "Why an edge" },
  { id: "behaviors", title: "Behaviors" },
  { id: "key", title: "The cache key" },
  { id: "ttl", title: "How long to keep it" },
  { id: "release", title: "Releasing a version" },
  { id: "origin", title: "A private origin" },
  { id: "domain", title: "Domain, API, code" },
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

const EXPIRY = [
  [
    "When a copy expires",
    "The edge asks the origin whether the file changed. If not, the origin answers 304 with no body and the copy is good for another round.",
  ],
  [
    "stale-while-revalidate",
    "The origin can let the edge serve the old copy at once and refresh it in the background, so no visitor waits for the check.",
  ],
  [
    "stale-if-error",
    "The origin can let the edge keep serving the old copy while the origin is down or returning errors.",
  ],
  [
    "Browsers cache too",
    "The same max-age tells the visitor's browser how long to keep its own copy. An invalidation cannot reach those.",
  ],
] as const;

const PLANS = [
  [
    "Pay as you go",
    "Per gigabyte sent and per request, with a monthly free allowance. Cheap at small scale, and open-ended if traffic spikes.",
  ],
  [
    "Flat-rate plans",
    "Since late 2025: Free, Pro, Business and Premium, at a fixed monthly price with no overage charges. They bundle the firewall, DDoS protection and DNS.",
  ],
] as const;

export default function CloudFrontPage() {
  return (
    <div className="mx-auto grid max-w-[1180px] grid-cols-[minmax(0,1fr)] md:grid-cols-[230px_minmax(0,1fr)]">
      <ChapterRail
        service="CloudFront"
        caption="The edge cache"
        chapters={CHAPTERS}
      />
      <main className="min-w-0 px-[clamp(16px,4vw,56px)] pb-24">
        <section
          id="start"
          className="grid scroll-mt-16 grid-cols-[minmax(0,1fr)] gap-[26px] pt-14 pb-10"
        >
          <h1 className="max-w-[14ch] text-[clamp(40px,6.4vw,76px)] font-extrabold tracking-[-0.035em]">
            Who answers: the <span className="text-accent">edge</span> or the{" "}
            <span className="text-accent">origin</span>?
          </h1>
          <p className="text-[19px] text-mute">
            Your bucket and your load balancer live in one Region. Your visitors
            live everywhere. CloudFront is a network of servers in hundreds of
            cities that sits between the two. Each one keeps copies of your
            content and answers nearby visitors by itself, and passes on to your
            servers only what it cannot answer. Almost everything about using it
            well comes down to one question per request.
          </p>
          <HeroEdge />
          <p className="text-[15px] text-mute">
            An answer from the edge is fast and free of load on your servers. It
            can also be out of date. The chapters below are about getting the
            first without the second.
          </p>
        </section>

        <Chapter id="map" no="01" title="The map">
          <p>
            Ten building blocks. Read them as a chain of shops: branches near
            the customers, a warehouse far away, and a handbook that says what
            each branch may keep on its shelves and for how long.
          </p>
          <Bench tag="pick a block">
            <CfBlocks />
          </Bench>
        </Chapter>

        <Chapter id="edge" no="02" title="Why an edge">
          <p>
            Distance is time. Before the first byte of a page arrives, the
            browser and the server exchange several messages to set up a secure
            connection, and each one crosses the whole distance. A visitor far
            from your Region pays that several times over.
          </p>
          <Bench tag="move the visitor">
            <LatencySim />
          </Bench>
          <Note>
            Look at the middle bar. Even when nothing is cached, the visitor
            sets up the connection with a server nearby, and that server talks
            to your origin over connections it keeps open. That is why putting
            an API behind CloudFront helps even with caching off.
          </Note>
        </Chapter>

        <Chapter id="behaviors" no="03" title="Behaviors">
          <p>
            One distribution usually fronts several things: a bucket of static
            files, an API, perhaps a bucket of images. A <b>behavior</b> is a
            rule for a path pattern that says which origin answers and how to
            cache. Type a path or pick one.
          </p>
          <Bench tag="which rule handles it?">
            <BehaviorMatcher />
          </Bench>
          <p>
            Try <code>/api/avatar.jpg</code>. It matches two patterns, and the
            one listed first wins. Then try <code>/API/orders</code>.
          </p>
        </Chapter>

        <Chapter id="key" no="04" title="The cache key">
          <p>
            When a request arrives, the edge must decide whether it already
            holds the answer. It compares the request&apos;s <b>cache key</b>{" "}
            with the keys of what it has stored. You choose what goes into the
            key, and that choice decides both how often the cache helps and
            whether it serves the right thing.
          </p>
          <Bench tag="five requests, one cache">
            <CacheKeySim />
          </Bench>
          <Note>
            What the origin receives is a separate setting, the origin request
            policy. You can forward a header or cookie to your server without
            making it part of the key.
          </Note>
        </Chapter>

        <Chapter id="ttl" no="05" title="How long to keep it">
          <p>
            Every cached copy has a time to live. Your origin proposes it with a{" "}
            <code>Cache-Control</code> header, and the cache policy sets the
            limits it must stay within.
          </p>
          <Bench tag="who decides the TTL?">
            <TtlSim />
          </Bench>
          <div className={SMALL_CARDS}>
            {EXPIRY.map(([title, text]) => (
              <div key={title} className={SMALL_CARD}>
                <b className={SMALL_TITLE}>{title}</b>
                {text}
              </div>
            ))}
          </div>
          <Note>
            For files in S3, the header is metadata you set on the object when
            you upload it. Your deploy script is where the TTL of a static site
            is really decided.
          </Note>
        </Chapter>

        <Chapter id="release" no="06" title="Releasing a version">
          <p>
            Caching makes one thing harder: changing your site. You upload a new
            build, and edges around the world still hold the old one. There is a
            wrong way and a right way to deal with that. The bench starts with
            the wrong way.
          </p>
          <Bench tag="ship a new build">
            <ReleaseSim />
          </Bench>
          <div className={TWO_UP}>
            <div className={CARD}>
              <h3 className={CARD_TITLE}>The recipe</h3>
              <ul className={CARD_LIST}>
                <li>
                  Scripts, styles and images get a hash in their name and a TTL
                  of a year. Next.js and every modern bundler do the naming for
                  you.
                </li>
                <li>
                  HTML pages keep their names and get a TTL of minutes, or are
                  invalidated on each release.
                </li>
                <li>Upload the assets first and the pages last.</li>
              </ul>
            </div>
            <div className={CARD}>
              <h3 className={CARD_TITLE}>About invalidation</h3>
              <ul className={CARD_LIST}>
                <li>
                  It clears paths at every edge, and takes a little while to
                  reach them all.
                </li>
                <li>
                  It is a good last step in a deploy for the few pages whose
                  names are fixed.
                </li>
                <li>
                  It cannot touch copies already in visitors&apos; browsers.
                </li>
              </ul>
            </div>
          </div>
        </Chapter>

        <Chapter id="origin" no="07" title="A private origin">
          <p>
            If the bucket behind your site is public, CloudFront is only a
            suggestion: anyone who learns the bucket&apos;s address can go
            around it. The bucket should accept requests from your distribution
            and from nobody else. The bench starts with the careless setup.
          </p>
          <Bench tag="lock the bucket">
            <OriginAccess />
          </Bench>
          <Note>
            The same idea exists for a load balancer. A VPC origin lets
            CloudFront reach a load balancer in private subnets, so it needs no
            public address at all.
          </Note>
        </Chapter>

        <Chapter id="domain" no="08" title="Domain, API, code">
          <p>
            A distribution comes with a name like{" "}
            <code>d111abcdef8.cloudfront.net</code>. To serve your own name over
            HTTPS, four things must line up. The first is the one that catches
            everyone whose stack lives outside the United States.
          </p>
          <Bench tag="make the name work">
            <DomainChecker />
          </Bench>
          <SubHeading>Beyond caching files</SubHeading>
          <p>
            CloudFront can also run small pieces of code, protect paths and
            front your API. Pick what you want to do.
          </p>
          <Bench tag="what do I use for this?">
            <EdgePicker />
          </Bench>
          <div className={TWO_UP}>
            {PLANS.map(([title, text]) => (
              <div key={title} className={CARD}>
                <h3 className={CARD_TITLE}>{title}</h3>
                <p className="text-[15px] text-mute">{text}</p>
              </div>
            ))}
          </div>
          <p>
            Here is a distribution with six common flaws. Pick the fix for each.
          </p>
          <Bench tag="fix the distribution">
            <CfCheckup />
          </Bench>
        </Chapter>

        <Chapter id="quiz" no="09" title="Quiz">
          <p>Seven questions. Each one explains itself after you answer.</p>
          <Bench tag="check yourself">
            <CfQuiz />
          </Bench>
        </Chapter>
      </main>
    </div>
  );
}
