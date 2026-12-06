import { type Block, BlockPicker } from "@/components/block-picker";

const BLOCKS: readonly Block[] = [
  {
    name: "Workflow",
    tag: "The recipe",
    what: "A YAML file in your repository that says what to run and when: on every pull request, on every push to main.",
    like: "A checklist taped to the door: before anything ships, do these steps in this order.",
  },
  {
    name: "Runner",
    tag: "A borrowed computer",
    what: "A fresh virtual machine GitHub starts for each job and throws away afterwards. It has Docker and the AWS tools, and nothing of yours.",
    like: "A hired van that arrives empty and is returned empty.",
  },
  {
    name: "OIDC token",
    tag: "A signed note from GitHub",
    what: "A short-lived document GitHub signs for one job, stating which repository, branch and workflow it is. The job shows it to AWS in place of a password.",
    like: "A visitor badge printed at reception, with your name, your host and today's date.",
  },
  {
    name: "Deploy role",
    tag: "What the pipeline may do",
    what: "An IAM role the job assumes. Its permissions are the complete list of what your pipeline can do in AWS.",
    like: "The contractor's key card: these doors, no others.",
  },
  {
    name: "Trust policy",
    tag: "Who may use the role",
    what: "The part of the role that says who can assume it. For a pipeline it names GitHub as the issuer and one repository and branch as the subject.",
    like: "The guard's list: badges from this company, for this job only.",
  },
  {
    name: "Image tag",
    tag: "A label on a build",
    what: "The name an image is pushed under. A tag is only a pointer and can be moved, unless the repository forbids it. The commit SHA makes a good tag.",
    like: "A sticker on a box. Useful only if it is never peeled off and put on another box.",
  },
  {
    name: "Task definition revision",
    tag: "A numbered recipe",
    what: "Every change to a task definition creates a new numbered revision. Old ones stay. A deploy is a new revision whose only difference is the image.",
    like: "Edition 43 of the manual. Edition 42 is still on the shelf.",
  },
  {
    name: "Deployment",
    tag: "The changeover",
    what: "What ECS does when a service is pointed at a new revision: start new tasks, wait until they are healthy, stop the old ones.",
    like: "Changing the crew one person at a time so the ship keeps sailing.",
  },
  {
    name: "Circuit breaker",
    tag: "The automatic undo",
    what: "A service setting that watches a deployment, declares it failed after enough new tasks die, and can return to the last version that worked.",
    like: "A fuse. It trips so that you do not have to notice the smoke yourself.",
  },
  {
    name: "Environment",
    tag: "A gate with a name",
    what: "A GitHub setting such as staging or production that a job can declare. It can demand a person's approval and carries its own variables.",
    like: "The second signature required before the cheque is valid.",
  },
];

export function PipelineBlocks() {
  return <BlockPicker blocks={BLOCKS} initial={2} />;
}
