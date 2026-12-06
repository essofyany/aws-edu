import { type PartsExample, PartsExplorer } from "@/components/parts-explorer";

const REPO_PARTS = [
  {
    text: "repo",
    explain:
      "**Kind.** Subjects issued for a repository's workflows always start with the word repo.",
  },
  {
    text: "acme@1001",
    before: ":",
    explain:
      "**Owner and its ID.** The organisation or user, then its permanent numeric ID. The ID is what makes this safe: if the name acme were ever released and taken by someone else, their ID would be different.",
  },
  {
    text: "api@2002",
    before: "/",
    explain:
      "**Repository and its ID.** The same idea one level down. A renamed repository keeps its ID. A deleted and recreated one gets a new ID.",
  },
] as const;

const EXAMPLES: readonly PartsExample[] = [
  {
    label: "A push to main",
    parts: [
      ...REPO_PARTS,
      {
        text: "ref:refs/heads/main",
        before: ":",
        explain:
          "**The branch.** Git's full name for the branch that triggered the run. A role that requires this exact text can be assumed from main and from nowhere else.",
      },
    ],
  },
  {
    label: "A job that declares an environment",
    parts: [
      ...REPO_PARTS,
      {
        text: "environment:production",
        before: ":",
        explain:
          "**The environment.** When a job declares an environment, the subject names it and the branch disappears. Pair this with required reviewers on the environment and the role can only be assumed by an approved job.",
      },
    ],
  },
  {
    label: "A pull request",
    parts: [
      ...REPO_PARTS,
      {
        text: "pull_request",
        before: ":",
        explain:
          "**Pull request.** No branch is named. A role that trusts this subject trusts every pull request in the repository, which is almost never what you want for a deploy role.",
      },
    ],
  },
  {
    label: "A repository created before 15 July 2026",
    parts: [
      {
        text: "repo",
        explain: "**Kind.** The same as in the newer format.",
      },
      {
        text: "acme",
        before: ":",
        explain:
          "**Owner, by name only.** Older repositories keep this format until they are renamed, transferred or switched over in their settings. Most tutorials still show it.",
      },
      {
        text: "api",
        before: "/",
        explain: "**Repository, by name only.**",
      },
      {
        text: "ref:refs/heads/main",
        before: ":",
        explain: "**The branch.** Unchanged between the two formats.",
      },
    ],
  },
];

export function SubClaimParts() {
  return <PartsExplorer id="sub-claim" examples={EXAMPLES} initialPart={1} />;
}
