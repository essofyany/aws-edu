import type { Metadata } from "next";
import { type ChapterLink, ChapterRail } from "@/components/chapter-rail";
import { Bench, Chapter, Note, SubHeading } from "@/components/ui";
import { DeploySim } from "@/features/pipeline/components/deploy-sim";
import { DeployWalkthrough } from "@/features/pipeline/components/deploy-walkthrough";
import { HeroPipeline } from "@/features/pipeline/components/hero-pipeline";
import { LayerCache } from "@/features/pipeline/components/layer-cache";
import { OidcWalkthrough } from "@/features/pipeline/components/oidc-walkthrough";
import { PermissionAudit } from "@/features/pipeline/components/permission-audit";
import { PipelineBlocks } from "@/features/pipeline/components/pipeline-blocks";
import { PipelineCheckup } from "@/features/pipeline/components/pipeline-checkup";
import { PipelineQuiz } from "@/features/pipeline/components/pipeline-quiz";
import { PipelineRunner } from "@/features/pipeline/components/pipeline-runner";
import { StrategyPicker } from "@/features/pipeline/components/strategy-picker";
import { SubClaimParts } from "@/features/pipeline/components/sub-claim-parts";
import { TagSim } from "@/features/pipeline/components/tag-sim";
import { TrustChecker } from "@/features/pipeline/components/trust-checker";
import { WorkflowAnatomy } from "@/features/pipeline/components/workflow-anatomy";

export const metadata: Metadata = {
  title: "Deploy pipeline",
  description:
    "From git push to a running ECS service with things you can click: GitHub Actions, keyless login with OIDC, image tags, task definition revisions, rollbacks and the pipeline's permissions.",
};

const CHAPTERS: ChapterLink[] = [
  { id: "start", title: "The question" },
  { id: "map", title: "The map" },
  { id: "workflow", title: "The workflow file" },
  { id: "login", title: "Logging in without keys" },
  { id: "images", title: "Images and tags" },
  { id: "shipping", title: "Shipping a revision" },
  { id: "failure", title: "When a release is bad" },
  { id: "permissions", title: "The pipeline's permissions" },
  { id: "safety", title: "Gates and environments" },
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

const KEYS_VS_OIDC = [
  [
    "What GitHub stores",
    "An access key and its secret",
    "Nothing secret. Only the role's name",
  ],
  [
    "How long it works",
    "Until someone rotates it",
    "One hour by default, for one run",
  ],
  [
    "Where it works from",
    "Anywhere, by anyone who has it",
    "Only from a job the trust policy describes",
  ],
  ["If it leaks", "Full use until you notice", "Useless within the hour"],
  ["Rotation", "Your job, usually forgotten", "Nothing to rotate"],
] as const;

const ECR_SETTINGS = [
  [
    "Immutable tags",
    "The repository refuses to move a tag that exists. A SHA tag then means one image for ever. You can exempt a few tags if you need a moving one.",
  ],
  [
    "Scan on push",
    "ECR checks each new image for known vulnerabilities in its packages.",
  ],
  [
    "Lifecycle policy",
    "Every commit adds an image. A rule such as keep the last 50 stops the repository growing without limit.",
  ],
  [
    "Build cache",
    "A runner starts with an empty Docker cache. Tell the build to save and restore layers between runs, or every build is a full build.",
  ],
] as const;

const GATES = [
  [
    "Branch protection",
    "Nobody pushes to main directly. Changes arrive by pull request, with a review and passing tests. The pipeline's safety starts here.",
  ],
  [
    "Staging first",
    "The same workflow deploys to a staging service first, with its own role, ideally in a separate AWS account.",
  ],
  [
    "Approval",
    "The production environment in GitHub lists required reviewers. The job waits until one of them approves.",
  ],
  [
    "One at a time",
    "A concurrency group makes two merges deploy in order and not on top of each other.",
  ],
] as const;

export default function PipelinePage() {
  return (
    <div className="mx-auto grid max-w-[1180px] grid-cols-[minmax(0,1fr)] md:grid-cols-[230px_minmax(0,1fr)]">
      <ChapterRail
        service="Pipeline"
        caption="GitHub Actions to ECS"
        chapters={CHAPTERS}
      />
      <main className="min-w-0 px-[clamp(16px,4vw,56px)] pb-24">
        <section
          id="start"
          className="grid scroll-mt-16 grid-cols-[minmax(0,1fr)] gap-[26px] pt-14 pb-10"
        >
          <h1 className="max-w-[14ch] text-[clamp(40px,6.4vw,76px)] font-extrabold tracking-[-0.035em]">
            What reaches <span className="text-accent">production</span> when I{" "}
            <span className="text-accent">push</span>?
          </h1>
          <p className="text-[19px] text-mute">
            A deploy pipeline is a short program that runs every time the code
            changes. It tests the change, builds a container image, stores it in
            ECR and tells ECS to run it. Done well, it makes releasing boring:
            the same steps every time, no AWS keys on anyone&apos;s laptop, and
            a bad release that undoes itself.
          </p>
          <HeroPipeline />
          <p className="text-[15px] text-mute">
            Six stages, always in this order. The first one that fails stops the
            rest. Each chapter below opens one of them.
          </p>
        </section>

        <Chapter id="map" no="01" title="The map">
          <p>
            Ten building blocks. Three live in GitHub, four in AWS, and three
            are the links between them. If you did the IAM and containers
            lessons, half of these are old friends in a new role.
          </p>
          <Bench tag="pick a block">
            <PipelineBlocks />
          </Bench>
        </Chapter>

        <Chapter id="workflow" no="02" title="The workflow file">
          <p>
            The whole pipeline is one YAML file in the repository, under{" "}
            <code>.github/workflows/</code>. This one is shortened but real: it
            logs in to AWS, builds, pushes and deploys. Click a line.
          </p>
          <Bench tag="read the workflow">
            <WorkflowAnatomy />
          </Bench>
          <p>
            Not every event should deploy. A second, smaller workflow runs the
            tests on pull requests and has no AWS access at all. See what runs
            for each event.
          </p>
          <Bench tag="what runs when?">
            <PipelineRunner />
          </Bench>
          <Note>
            Because the workflow is a file in the repository, changing the
            pipeline is a code change. It goes through the same pull request and
            review as everything else, and that review is part of your security.
          </Note>
        </Chapter>

        <Chapter id="login" no="03" title="Logging in without keys">
          <p>
            The pipeline needs to act in your AWS account. The old way was to
            create an IAM user, copy its access key into GitHub&apos;s secrets
            and hope it never leaked. The current way stores no secret at all.
            It is called OIDC, after the standard GitHub and AWS use to trust
            each other.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-[15px]">
              <thead>
                <tr>
                  <th className={TH}>
                    <span className="sr-only">Topic</span>
                  </th>
                  <th className={TH}>Stored access key</th>
                  <th className={TH}>OIDC and a role</th>
                </tr>
              </thead>
              <tbody>
                {KEYS_VS_OIDC.map(([topic, keys, oidc]) => (
                  <tr key={topic}>
                    <td className={TD}>
                      <b>{topic}</b>
                    </td>
                    <td className={TD}>{keys}</td>
                    <td className={TD}>{oidc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Bench tag="follow the login">
            <OidcWalkthrough />
          </Bench>
          <SubHeading>The subject is the whole gate</SubHeading>
          <p>
            Everything rests on one string in the token, the <b>subject</b>,
            which says where the job came from. The role&apos;s trust policy
            states which subjects it accepts. Click the parts.
          </p>
          <Bench tag="take the subject apart">
            <SubClaimParts />
          </Bench>
          <p>
            Now put a job and a trust policy side by side. Start by switching
            the policy to the names-only form that most tutorials show.
          </p>
          <Bench tag="will AWS let the job in?">
            <TrustChecker />
          </Bench>
          <Note>
            Since 15 July 2026, new repositories put numeric IDs in the subject,
            as in <code>repo:acme@1001/api@2002:…</code>. Repositories created
            earlier keep the names-only form until they are renamed, transferred
            or switched over. A trust policy copied from an older guide fails
            for a new repository with &quot;Not authorized to perform
            sts:AssumeRoleWithWebIdentity&quot;.
          </Note>
        </Chapter>

        <Chapter id="images" no="04" title="Images and tags">
          <p>
            The build produces an image and pushes it to ECR under a <b>tag</b>.
            A tag is only a pointer to an image, and by default it can be moved
            to a different image later. That one fact decides whether your
            rollbacks work.
          </p>
          <Bench tag="deploy, then roll back">
            <TagSim />
          </Bench>
          <div className={SMALL_CARDS}>
            {ECR_SETTINGS.map(([title, text]) => (
              <div key={title} className={SMALL_CARD}>
                <b className={SMALL_TITLE}>{title}</b>
                {text}
              </div>
            ))}
          </div>
          <SubHeading>Making the build fast</SubHeading>
          <p>
            Docker builds an image as a stack of layers, one per instruction,
            and reuses a layer when nothing it depends on has changed. The order
            of the instructions decides how much is reused.
          </p>
          <Bench tag="what gets rebuilt?">
            <LayerCache />
          </Bench>
        </Chapter>

        <Chapter id="shipping" no="05" title="Shipping a revision">
          <p>
            Pushing an image changes nothing in production. ECS runs what its{" "}
            <b>task definition</b> says, and a task definition is never edited:
            every change creates a new numbered <b>revision</b>. A deploy is two
            calls. Register a revision that names the new image, then point the
            service at it.
          </p>
          <Bench tag="follow one deploy">
            <DeployWalkthrough />
          </Bench>
          <div className={TWO_UP}>
            <div className={CARD}>
              <h3 className={CARD_TITLE}>
                Keep the task definition in the repo
              </h3>
              <ul className={CARD_LIST}>
                <li>
                  A JSON file next to the code is the single source for CPU,
                  memory, roles, ports and secret references.
                </li>
                <li>The pipeline fills in the image and nothing else.</li>
                <li>
                  A change to memory or a new secret becomes a reviewed pull
                  request, not a click in the console.
                </li>
              </ul>
            </div>
            <div className={CARD}>
              <h3 className={CARD_TITLE}>What your app must do</h3>
              <ul className={CARD_LIST}>
                <li>
                  Answer a health check path quickly and honestly. The
                  deployment trusts it.
                </li>
                <li>
                  Finish in-flight requests when told to stop. In NestJS, turn
                  on shutdown hooks.
                </li>
                <li>
                  Work next to the previous version for a few minutes, since
                  both serve traffic during the changeover.
                </li>
              </ul>
            </div>
          </div>
        </Chapter>

        <Chapter id="failure" no="06" title="When a release is bad">
          <p>
            Sooner or later a version that passed every test will crash on
            start: a missing environment variable, a secret it cannot read, a
            typo in a connection string. What happens next depends on two
            checkboxes on the ECS service.
          </p>
          <Bench tag="ship a broken version">
            <DeploySim />
          </Bench>
          <p>
            The breaker trips after a number of failed tasks: half the
            service&apos;s task count by default, never fewer than 3 or more
            than 200. Since July 2026 that threshold can be set per service. It
            only works with the rolling update, which is the default way to
            deploy. There are others.
          </p>
          <Bench tag="which way to deploy?">
            <StrategyPicker />
          </Bench>
          <Note>
            The breaker catches tasks that fail to start or fail their health
            checks. It does not catch a version that starts fine and then
            returns wrong answers. For that you need alarms on error rate, which
            is where the observability lesson comes in.
          </Note>
        </Chapter>

        <Chapter id="permissions" no="07" title="The pipeline's permissions">
          <p>
            The trust policy decides who may become the deploy role. The
            role&apos;s permissions decide what it can then do. A pipeline runs
            whatever the workflow file says, so its role should allow a deploy
            and nothing else. Try removing one permission, then try the lazy
            alternative.
          </p>
          <Bench tag="audit the deploy role">
            <PermissionAudit />
          </Bench>
          <Note>
            <code>iam:PassRole</code> is the one people miss. The task
            definition names two roles, the task role and the execution role.
            Registering it hands those roles to ECS, and AWS requires explicit
            permission for that, so that a pipeline cannot give a container a
            more powerful role than it was meant to have.
          </Note>
        </Chapter>

        <Chapter id="safety" no="08" title="Gates and environments">
          <p>
            A pipeline that deploys on every merge is only as safe as what
            stands in front of the merge and between its stages. Four gates are
            worth having.
          </p>
          <div className={SMALL_CARDS}>
            {GATES.map(([title, text]) => (
              <div key={title} className={SMALL_CARD}>
                <b className={SMALL_TITLE}>{title}</b>
                {text}
              </div>
            ))}
          </div>
          <p>
            Environments and OIDC fit together. A job that declares{" "}
            <code>environment: production</code> gets a token whose subject ends
            in <code>environment:production</code>. If the production role
            trusts only that subject, the approval in GitHub becomes something
            AWS itself enforces.
          </p>
          <p>
            Here is a pipeline with six common flaws. Pick the fix for each.
          </p>
          <Bench tag="fix the pipeline">
            <PipelineCheckup />
          </Bench>
        </Chapter>

        <Chapter id="quiz" no="09" title="Quiz">
          <p>Seven questions. Each one explains itself after you answer.</p>
          <Bench tag="check yourself">
            <PipelineQuiz />
          </Bench>
        </Chapter>
      </main>
    </div>
  );
}
