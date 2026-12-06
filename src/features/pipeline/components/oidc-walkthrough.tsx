import {
  type Actor,
  type WalkStep,
  Walkthrough,
} from "@/components/walkthrough";

const ACTORS: readonly Actor[] = [
  { name: "The job", note: "on a runner" },
  { name: "GitHub", note: "token issuer" },
  { name: "AWS STS", note: "hands out credentials" },
  { name: "Deploy role", note: "in your account" },
];

const STEPS: readonly WalkStep[] = [
  {
    actor: 0,
    title: "The job asks GitHub who it is",
    text: "The login step requests an identity token. GitHub only answers because the workflow has the permission id-token: write.",
    wire: "GET token?audience=sts.amazonaws.com",
  },
  {
    actor: 1,
    title: "GitHub signs a description of the job",
    text: "The token states facts the job cannot fake: which repository, which branch or environment, which commit. It is signed with GitHub's private key and expires within minutes.",
    wire: '{"iss": "https://token.actions.githubusercontent.com", "aud": "sts.amazonaws.com", "sub": "repo:acme@1001/api@2002:ref:refs/heads/main"}',
  },
  {
    actor: 0,
    title: "The job shows the token to AWS",
    text: "It calls AWS with the token and the name of the role it wants. No AWS secret is involved at any point.",
    wire: "sts:AssumeRoleWithWebIdentity  role=acme-api-deploy  token=eyJ…",
  },
  {
    actor: 2,
    title: "AWS checks the signature",
    text: "Your account has GitHub registered as an identity provider, set up once. AWS fetches GitHub's public keys and verifies the token really came from there and has not expired.",
    wire: "issuer token.actions.githubusercontent.com: signature valid ✓",
  },
  {
    actor: 3,
    title: "The role's trust policy decides",
    text: "The role compares the token's audience and subject with its own conditions. This is the real gate: every GitHub user in the world has a valid GitHub token, so the subject must name your repository.",
    wire: "aud = sts.amazonaws.com ✓   sub matches repo:acme@1001/api@2002:ref:refs/heads/main ✓",
  },
  {
    actor: 2,
    title: "AWS returns temporary credentials",
    text: "An access key, a secret and a session token, valid for one hour by default. The job uses them for ECR and ECS. When the runner is thrown away, there is nothing left to steal.",
    wire: "AccessKeyId ASIA…  SecretAccessKey …  SessionToken …  Expiration +1h",
  },
];

export function OidcWalkthrough() {
  return <Walkthrough actors={ACTORS} steps={STEPS} />;
}
