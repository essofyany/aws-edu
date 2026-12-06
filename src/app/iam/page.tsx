import type { Metadata } from "next";
import { type ChapterLink, ChapterRail } from "@/components/chapter-rail";
import { Bench, Chapter, Chip, Note, SubHeading } from "@/components/ui";
import { AccessKeyDemo } from "@/features/iam/components/access-key-demo";
import { ArnExplorer } from "@/features/iam/components/arn-explorer";
import { BlockMap } from "@/features/iam/components/block-map";
import { CredentialPicker } from "@/features/iam/components/credential-picker";
import { GroupMatrix } from "@/features/iam/components/group-matrix";
import { HeroDesk } from "@/features/iam/components/hero-desk";
import { PolicyAnatomy } from "@/features/iam/components/policy-anatomy";
import { PolicyBuilder } from "@/features/iam/components/policy-builder";
import { PolicySimulator } from "@/features/iam/components/policy-simulator";
import { IamQuiz } from "@/features/iam/components/quiz";
import { RoleWalkthrough } from "@/features/iam/components/role-walkthrough";
import { SecurityCheckup } from "@/features/iam/components/security-checkup";

export const metadata: Metadata = {
  title: "IAM",
  description:
    "AWS IAM explained with things you can click: users, groups, roles, policies and credentials.",
};

const CHAPTERS: ChapterLink[] = [
  { id: "start", title: "The question" },
  { id: "map", title: "The map" },
  { id: "users", title: "Users" },
  { id: "groups", title: "Groups" },
  { id: "policies", title: "Policies" },
  { id: "decision", title: "The decision" },
  { id: "roles", title: "Roles" },
  { id: "credentials", title: "Credentials" },
  { id: "checkup", title: "Checkup" },
  { id: "quiz", title: "Quiz" },
];

const TRUST_POLICY = `{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "Service": "ec2.amazonaws.com" },
    "Action": "sts:AssumeRole"
  }]
}`;

const PERMISSIONS_POLICY = `{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::acme-reports/*"
  }]
}`;

const CARD = "rounded-lg border border-line bg-bg p-3.5";
const CARD_LIST = "list-disc pl-[18px] text-[15px] text-mute";
const TH =
  "border-b border-line px-2.5 py-[9px] text-left font-mono text-[12.5px] font-semibold text-mute uppercase";
const TD = "border-b border-line px-2.5 py-[9px] align-top";

const POLICY_TYPES = [
  [
    "Identity-based",
    "Attached to a user, group or role. Says what that identity may do. Comes as AWS managed (written by AWS), customer managed (written by you, reusable) or inline (embedded in one identity).",
  ],
  [
    "Resource-based",
    "Attached to the thing itself, such as an S3 bucket policy. Says who may touch it, and has a Principal field.",
  ],
  [
    "Permissions boundary",
    "A ceiling on one user or role. It grants nothing. It only limits what identity policies can grant.",
  ],
  [
    "Service control policy",
    "A ceiling on whole accounts, set from AWS Organizations.",
  ],
] as const;

export default function IamPage() {
  return (
    <div className="mx-auto grid max-w-[1180px] grid-cols-[minmax(0,1fr)] md:grid-cols-[230px_minmax(0,1fr)]">
      <ChapterRail
        service="IAM"
        caption="AWS field guide · service 01"
        chapters={CHAPTERS}
      />
      <main className="min-w-0 px-[clamp(16px,4vw,56px)] pb-24">
        <section
          id="start"
          className="grid scroll-mt-16 grid-cols-[minmax(0,1fr)] gap-[26px] pt-14 pb-10"
        >
          <h1 className="max-w-[13ch] text-[clamp(40px,6.4vw,76px)] font-extrabold tracking-[-0.035em]">
            Who can do <span className="text-accent">what</span>, on{" "}
            <span className="text-accent">which</span> thing?
          </h1>
          <p className="text-[19px] text-mute">
            That one question is all of AWS IAM (Identity and Access
            Management). Every click in the console and every API call gets
            checked against it, and the answer is always a stamp: allow or deny.
            Change the request below and watch the stamp.
          </p>
          <HeroDesk />
          <p className="text-[15px] text-mute">
            Amina, Youssef and Sara work at a made-up company, Acme. They follow
            you through every chapter.
          </p>
        </section>

        <Chapter id="map" no="01" title="The map">
          <p>
            IAM has six building blocks. Everything else in this guide is one of
            them in more detail. Pick a block to see what it is and an everyday
            comparison.
          </p>
          <Bench tag="pick a block">
            <BlockMap />
          </Bench>
          <Note>
            IAM is global. Users, groups, roles and policies exist once per
            account, not once per region, and IAM itself costs nothing.
          </Note>
        </Chapter>

        <Chapter id="users" no="02" title="Users">
          <p>
            An IAM user is one named identity inside your account: a person like
            Amina, or sometimes a program. A brand-new user can do{" "}
            <b>nothing</b>. Permissions only arrive when you attach a policy,
            directly or through a group.
          </p>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3">
            <div className={CARD}>
              <h4 className="mb-1.5 text-[17px] font-bold">Root user</h4>
              <ul className={CARD_LIST}>
                <li>
                  Created with the account, signs in with the account email.
                </li>
                <li>
                  Can do everything, including closing the account. IAM policies
                  cannot restrict it.
                </li>
                <li>
                  Turn on MFA, create no access keys for it, and use it only for
                  the few tasks that require it.
                </li>
              </ul>
            </div>
            <div className={CARD}>
              <h4 className="mb-1.5 text-[17px] font-bold">IAM user</h4>
              <ul className={CARD_LIST}>
                <li>Created by you, lives inside the account.</li>
                <li>Starts with zero permissions.</li>
                <li>
                  Can have a console password, up to two access keys, and MFA.
                </li>
              </ul>
            </div>
          </div>
          <SubHeading>Every identity has an address: the ARN</SubHeading>
          <p>
            AWS names every resource with an Amazon Resource Name. You will type
            these into policies all the time, so learn to read one. Click each
            part.
          </p>
          <Bench tag="take an ARN apart">
            <ArnExplorer />
          </Bench>
        </Chapter>

        <Chapter id="groups" no="03" title="Groups">
          <p>
            Attaching policies to users one by one stops working at about the
            fifth hire. A group is a labelled box of users: attach policies to
            the box, and everyone inside inherits them. When Amina changes team,
            you move her to another box.
          </p>
          <Bench tag="move people between groups">
            <GroupMatrix />
          </Bench>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3">
            <div className={CARD}>
              <h4 className="mb-1.5 text-[17px] font-bold">Rules of groups</h4>
              <ul className={CARD_LIST}>
                <li>A user can be in several groups (10 by default).</li>
                <li>Groups cannot contain other groups.</li>
                <li>
                  A group is not an identity. Nobody signs in as a group, and
                  you cannot name one as the principal in a policy.
                </li>
              </ul>
            </div>
            <div className={CARD}>
              <h4 className="mb-1.5 text-[17px] font-bold">
                What the three groups carry
              </h4>
              <ul className={CARD_LIST}>
                <li>
                  <b>Developers</b>: read and upload reports, start and stop
                  servers, plus a Deny on deleting production data.
                </li>
                <li>
                  <b>Auditors</b>: read-only on S3 and EC2.
                </li>
                <li>
                  <b>Admins</b>: everything.
                </li>
              </ul>
            </div>
          </div>
        </Chapter>

        <Chapter id="policies" no="04" title="Policies">
          <p>
            A policy is a JSON document that lists permissions. It does nothing
            by itself. It takes effect once it is attached to a user, group,
            role or resource. Almost every policy is the same five fields
            repeated. Click a line.
          </p>
          <Bench tag="read a policy line by line">
            <PolicyAnatomy />
          </Bench>
          <SubHeading>Write one yourself</SubHeading>
          <p>
            Make your choices on the left. The JSON and its plain-English
            meaning update as you go.
          </p>
          <Bench tag="policy builder">
            <PolicyBuilder />
          </Bench>
          <SubHeading>Where policies attach</SubHeading>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-2.5">
            {POLICY_TYPES.map(([name, text]) => (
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

        <Chapter id="decision" no="05" title="The decision">
          <p>
            When several policies apply to one request, AWS walks the same short
            checklist every time. Three rules cover it:
          </p>
          <p>
            <b>1.</b> Everything starts denied. <b>2.</b> An Allow opens the
            door. <b>3.</b> An explicit Deny slams it shut, whatever else says
            Allow.
          </p>
          <Bench tag="policy simulator">
            <PolicySimulator />
          </Bench>
          <Note>
            Experiments worth running: untick everything (implicit deny). Tick
            AdminAll and ProtectProd together, then ask to delete production
            data. Tick AdminAll with the boundary and ask to stop a server.
          </Note>
        </Chapter>

        <Chapter id="roles" no="06" title="Roles">
          <p>
            A role is an identity with permissions but no password and no
            permanent keys. Nobody <i>is</i> a role. Someone or something{" "}
            <b>assumes</b> it for a while, like putting on a visitor badge that
            expires. That makes roles the right identity for applications, for
            AWS services acting for you, and for access across accounts.
          </p>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-3">
            <div className="min-w-0">
              <h4 className="mb-1.5 font-bold">
                Trust policy: who may wear the badge
              </h4>
              <pre>{TRUST_POLICY}</pre>
            </div>
            <div className="min-w-0">
              <h4 className="mb-1.5 font-bold">
                Permissions policy: what the badge opens
              </h4>
              <pre>{PERMISSIONS_POLICY}</pre>
            </div>
          </div>
          <Bench tag="follow one request">
            <RoleWalkthrough />
          </Bench>
          <Note>
            A user is who you are for the long term. A role is what you are
            allowed to be for the next hour.
          </Note>
        </Chapter>

        <Chapter id="credentials" no="07" title="Credentials">
          <p>
            A credential proves you are the identity you claim to be. Which one
            you use depends on <i>how</i> you reach AWS: through the browser, or
            through code.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-[15px]">
              <thead>
                <tr>
                  <th className={TH}>Credential</th>
                  <th className={TH}>Used for</th>
                  <th className={TH}>Lifetime</th>
                  <th className={TH}>Looks like</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className={TD}>
                    <b>Password + MFA</b>
                  </td>
                  <td className={TD}>Signing in to the web console</td>
                  <td className={TD}>Until changed</td>
                  <td className={TD}>
                    A password, plus a 6-digit code or passkey
                  </td>
                </tr>
                <tr>
                  <td className={TD}>
                    <b>Access key</b>
                  </td>
                  <td className={TD}>CLI, SDKs, API calls from code</td>
                  <td className={TD}>Until you delete it</td>
                  <td className={TD}>
                    An ID starting <code>AKIA</code> and a secret
                  </td>
                </tr>
                <tr>
                  <td className={TD}>
                    <b>Temporary credentials</b>
                  </td>
                  <td className={TD}>
                    The same, issued when a role is assumed
                  </td>
                  <td className={TD}>Minutes to hours</td>
                  <td className={TD}>
                    An ID starting <code>ASIA</code>, a secret and a session
                    token
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <SubHeading>An access key is two halves</SubHeading>
          <p>
            The access key ID is like a username: it identifies the key. The
            secret access key is like the password: it signs your requests. AWS
            shows the secret exactly once.
          </p>
          <Bench tag="create an access key">
            <AccessKeyDemo />
          </Bench>
          <SubHeading>Which credential should I use?</SubHeading>
          <Bench tag="pick your situation">
            <CredentialPicker />
          </Bench>
        </Chapter>

        <Chapter id="checkup" no="08" title="Checkup">
          <p>
            Acme&apos;s account was set up in a hurry. Six things are wrong with
            it. Fix each one and read why it matters. These are the habits that
            carry over to every real account you will touch.
          </p>
          <Bench tag="secure the account">
            <div>
              <Chip>made-up account</Chip>
            </div>
            <SecurityCheckup />
          </Bench>
        </Chapter>

        <Chapter id="quiz" no="09" title="Quiz">
          <p>Seven questions. Each explains itself once you answer.</p>
          <Bench>
            <IamQuiz />
          </Bench>
        </Chapter>
      </main>
    </div>
  );
}
