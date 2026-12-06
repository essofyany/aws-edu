import type { Metadata } from "next";
import { type ChapterLink, ChapterRail } from "@/components/chapter-rail";
import { Bench, Chapter, Note, SubHeading } from "@/components/ui";
import { AzOutage } from "@/features/vpc/components/az-outage";
import { CidrExplorer } from "@/features/vpc/components/cidr-explorer";
import { HeroTrace } from "@/features/vpc/components/hero-trace";
import { NatWalkthrough } from "@/features/vpc/components/nat-walkthrough";
import { PacketTracer } from "@/features/vpc/components/packet-tracer";
import { RouteExplorer } from "@/features/vpc/components/route-explorer";
import { SgTester } from "@/features/vpc/components/sg-tester";
import { SubnetMap } from "@/features/vpc/components/subnet-map";
import { VpcBlocks } from "@/features/vpc/components/vpc-blocks";
import { VpcQuiz } from "@/features/vpc/components/vpc-quiz";

export const metadata: Metadata = {
  title: "VPC",
  description:
    "AWS networking explained with things you can click: regions, zones, VPCs, subnets, route tables, gateways and firewalls.",
};

const CHAPTERS: ChapterLink[] = [
  { id: "start", title: "The question" },
  { id: "map", title: "The map" },
  { id: "zones", title: "Regions and zones" },
  { id: "cidr", title: "VPC and CIDR" },
  { id: "subnets", title: "Subnets" },
  { id: "routes", title: "Route tables" },
  { id: "gateways", title: "Gateways" },
  { id: "firewalls", title: "Firewalls" },
  { id: "tracer", title: "Packet tracer" },
  { id: "quiz", title: "Quiz" },
];

const CARD = "rounded-lg border border-line bg-bg p-3.5";
const CARD_TITLE = "mb-1.5 text-[17px] font-bold";
const CARD_LIST = "list-disc pl-[18px] text-[15px] text-mute";
const TWO_UP = "grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3";
const TH =
  "border-b border-line px-2.5 py-[9px] text-left font-mono text-[12.5px] font-semibold text-mute uppercase";
const TD = "border-b border-line px-2.5 py-[9px] align-top";

const RESERVED = [
  ["10.0.1.0", "The network address"],
  ["10.0.1.1", "The VPC router"],
  ["10.0.1.2", "DNS"],
  ["10.0.1.3", "Kept for future use"],
  ["10.0.1.255", "The broadcast address"],
] as const;

const OTHER_DOORS = [
  [
    "VPC endpoint",
    "A private path from your subnets to an AWS service such as S3, with no trip over the internet. Gateway endpoints for S3 and DynamoDB cost nothing.",
  ],
  [
    "VPC peering",
    "A direct link between two VPCs so they can talk using private addresses. Their address ranges must not overlap.",
  ],
  [
    "Transit gateway",
    "A hub that connects many VPCs and on-premises networks, instead of peering every pair.",
  ],
  [
    "VPN and Direct Connect",
    "Ways to join your office or data centre to the VPC: an encrypted tunnel over the internet, or a dedicated line.",
  ],
  [
    "Egress-only internet gateway",
    "The outbound-only door for IPv6 traffic, where NAT is not used.",
  ],
] as const;

const FIREWALLS = [
  ["Guards", "One server (its network interface)", "A whole subnet"],
  ["Rules", "Allow only", "Allow and deny"],
  [
    "Memory",
    "Stateful: replies pass automatically",
    "Stateless: replies need their own rule",
  ],
  ["Evaluation", "All rules together", "By number, first match wins"],
  [
    "Out of the box",
    "Nothing in, everything out",
    "The default one allows everything",
  ],
] as const;

export default function VpcPage() {
  return (
    <div className="mx-auto grid max-w-[1180px] grid-cols-[minmax(0,1fr)] md:grid-cols-[230px_minmax(0,1fr)]">
      <ChapterRail
        service="VPC"
        caption="AWS field guide · service 02"
        chapters={CHAPTERS}
      />
      <main className="min-w-0 px-[clamp(16px,4vw,56px)] pb-24">
        <section
          id="start"
          className="grid scroll-mt-16 grid-cols-[minmax(0,1fr)] gap-[26px] pt-14 pb-10"
        >
          <h1 className="max-w-[13ch] text-[clamp(40px,6.4vw,76px)] font-extrabold tracking-[-0.035em]">
            Can this packet get from <span className="text-accent">here</span>{" "}
            to <span className="text-accent">there</span>?
          </h1>
          <p className="text-[19px] text-mute">
            That is the only question AWS networking ever answers. A VPC
            (Virtual Private Cloud) is your own private network in AWS, and
            every piece of it either opens a path or closes one. Change the two
            ends below and see whether the packet arrives.
          </p>
          <HeroTrace />
          <p className="text-[15px] text-mute">
            The network is Acme&apos;s: a web server, an app server and a
            database. You will take it apart piece by piece, then break it
            yourself in chapter 08.
          </p>
        </section>

        <Chapter id="map" no="01" title="The map">
          <p>
            Nine building blocks, from the largest to the smallest. The first
            two are places, the next two are address space, and the rest decide
            where traffic may go.
          </p>
          <Bench tag="pick a block">
            <VpcBlocks />
          </Bench>
          <Note>
            IAM answers who may call the AWS API. A VPC answers which machine
            can open a network connection to which other machine. You need both.
          </Note>
        </Chapter>

        <Chapter id="zones" no="02" title="Regions and zones">
          <p>
            A <b>region</b> is a part of the world where AWS has data centres.
            Inside it are several <b>Availability Zones</b> (AZs): separate
            sites, far enough apart that a fire or power cut in one does not
            touch the others, close enough to behave like one fast network.
          </p>
          <p>
            You pick a region for distance to your users, price and legal
            reasons. You use more than one zone for a single reason: so that one
            failure does not take you down.
          </p>
          <Bench tag="survive an outage">
            <AzOutage />
          </Bench>
        </Chapter>

        <Chapter id="cidr" no="03" title="VPC and CIDR">
          <p>
            When you create a VPC you give it a block of private addresses,
            written in CIDR notation: a starting address, a slash and a number.
            The number says how many leading bits are fixed. The smaller it is,
            the bigger the block.
          </p>
          <Bench tag="resize the block">
            <CidrExplorer />
          </Bench>
          <div className={TWO_UP}>
            <div className={CARD}>
              <h4 className={CARD_TITLE}>Rules for a VPC</h4>
              <ul className={CARD_LIST}>
                <li>
                  Its block can be anything from /16 (65,536 addresses) down to
                  /28 (16).
                </li>
                <li>
                  Use private ranges: 10.0.0.0/8, 172.16.0.0/12 or
                  192.168.0.0/16.
                </li>
                <li>
                  Pick a range that does not overlap your other networks, or you
                  cannot connect them later.
                </li>
              </ul>
            </div>
            <div className={CARD}>
              <h4 className={CARD_TITLE}>
                Five addresses AWS keeps in every subnet
              </h4>
              <table className="w-full border-collapse text-[14.5px] text-mute">
                <tbody>
                  {RESERVED.map(([ip, use]) => (
                    <tr key={ip}>
                      <td className="py-0.5 pr-3 font-mono text-[13px] text-ink">
                        {ip}
                      </td>
                      <td className="py-0.5">{use}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Chapter>

        <Chapter id="subnets" no="04" title="Subnets">
          <p>
            A subnet is a slice of the VPC&apos;s addresses that lives in{" "}
            <b>exactly one</b> zone. You never launch a server into a VPC. You
            launch it into a subnet, and the subnet decides its zone, its
            address and its routes.
          </p>
          <p>
            This is the layout almost every AWS architecture starts from: three
            tiers, repeated in two zones. Click a subnet.
          </p>
          <Bench tag="explore the layout">
            <SubnetMap />
          </Bench>
          <Note>
            Public and private are not settings you tick. They are a consequence
            of the route table, which is the next chapter. In larger setups a
            load balancer takes the public subnets and even the web servers move
            to private ones.
          </Note>
        </Chapter>

        <Chapter id="routes" no="05" title="Route tables">
          <p>
            Every subnet is tied to one route table. When a packet leaves a
            server, AWS looks up the destination in that table and sends it to
            the matching target. If several routes match, the most specific one
            wins. If none match, the packet is dropped.
          </p>
          <Bench tag="edit a route table">
            <RouteExplorer />
          </Bench>
          <Note>
            The <code>local</code> route covers the whole VPC and cannot be
            removed. That is why every subnet in a VPC can reach every other
            one, unless a firewall says no.
          </Note>
        </Chapter>

        <Chapter id="gateways" no="06" title="Gateways">
          <p>
            A new VPC is sealed. Gateways are the doors you add. Two of them
            matter every day, and they differ in one thing: which direction a
            connection may start from.
          </p>
          <div className={TWO_UP}>
            <div className={CARD}>
              <h4 className={CARD_TITLE}>Internet gateway</h4>
              <ul className={CARD_LIST}>
                <li>Two-way door between the VPC and the internet.</li>
                <li>
                  One per VPC, attached to the VPC itself. No charge for it.
                </li>
                <li>Only helps resources that have a public IP address.</li>
              </ul>
            </div>
            <div className={CARD}>
              <h4 className={CARD_TITLE}>NAT gateway</h4>
              <ul className={CARD_LIST}>
                <li>
                  One-way door: private servers can call out, nobody can call
                  in.
                </li>
                <li>
                  Sits in a public subnet with a fixed public address (Elastic
                  IP).
                </li>
                <li>
                  Billed per hour and per gigabyte, so it is often the first
                  surprise on a bill.
                </li>
                <li>
                  The classic kind lives in one zone, so you run one per zone. A
                  newer regional mode spreads across zones for you.
                </li>
              </ul>
            </div>
          </div>
          <Bench tag="follow a download through NAT">
            <NatWalkthrough />
          </Bench>
          <SubHeading>Other doors you will meet later</SubHeading>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-2.5">
            {OTHER_DOORS.map(([name, text]) => (
              <div
                key={name}
                className="rounded-lg border border-line bg-panel p-3 text-[14.5px] text-mute"
              >
                <b className="mb-1 block font-display text-base text-ink">
                  {name}
                </b>
                {text}
              </div>
            ))}
          </div>
        </Chapter>

        <Chapter id="firewalls" no="07" title="Firewalls">
          <p>
            Routes decide where a packet <i>can</i> go. Firewalls decide whether
            it <i>may</i>. AWS gives you two, at two different levels. In
            practice you do nearly all the work with security groups and leave
            network ACLs at their defaults.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-[15px]">
              <thead>
                <tr>
                  <th className={TH}>
                    <span className="sr-only">Property</span>
                  </th>
                  <th className={TH}>Security group</th>
                  <th className={TH}>Network ACL</th>
                </tr>
              </thead>
              <tbody>
                {FIREWALLS.map(([property, sg, nacl]) => (
                  <tr key={property}>
                    <td className={TD}>
                      <b>{property}</b>
                    </td>
                    <td className={TD}>{sg}</td>
                    <td className={TD}>{nacl}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Bench tag="test a security group">
            <SgTester />
          </Bench>
          <Note>
            A rule can name another security group as its source, as sg-db does
            with sg-app. Then it follows the servers, whatever their addresses
            become.
          </Note>
        </Chapter>

        <Chapter id="tracer" no="08" title="Packet tracer">
          <p>
            Here is the whole network with every switch exposed. Choose a
            journey, then break things. Each journey is a short chain of checks,
            and the packet stops at the first one that fails.
          </p>
          <Bench tag="break the network">
            <PacketTracer />
          </Bench>
          <Note>
            Experiments worth running: remove the NAT gateway and let the app
            server call out. Take away the web server&apos;s public IP and visit
            the site. Detach the internet gateway, then check that the app
            server still reaches the database.
          </Note>
        </Chapter>

        <Chapter id="quiz" no="09" title="Quiz">
          <p>Seven questions. Each explains itself once you answer.</p>
          <Bench>
            <VpcQuiz />
          </Bench>
        </Chapter>
      </main>
    </div>
  );
}
