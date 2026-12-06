import { CodeAnatomy, type CodeLine } from "@/components/code-anatomy";

/** A GitHub Actions expression, written this way so it is not read as a JS template. */
const gh = (expression: string) => `\${{ ${expression} }}`;

const LINES: readonly CodeLine[] = [
  { text: "name: Deploy" },
  { text: "on:", field: "trigger" },
  { text: "  push:", field: "trigger" },
  { text: "    branches: [main]", field: "trigger" },
  { text: "permissions:", field: "permissions" },
  { text: "  id-token: write", field: "permissions" },
  { text: "  contents: read", field: "permissions" },
  { text: "concurrency: deploy-production", field: "concurrency" },
  { text: "jobs:" },
  { text: "  deploy:" },
  { text: "    runs-on: ubuntu-latest", field: "runner" },
  { text: "    environment: production", field: "environment" },
  { text: "    steps:" },
  { text: "      - uses: actions/checkout@v6", field: "checkout" },
  {
    text: "      - uses: aws-actions/configure-aws-credentials@v6",
    field: "credentials",
  },
  { text: "        with:", field: "credentials" },
  {
    text: "          role-to-assume: arn:aws:iam::123456789012:role/acme-api-deploy",
    field: "credentials",
  },
  { text: "          aws-region: eu-west-1", field: "credentials" },
  { text: "      - id: ecr", field: "login" },
  { text: "        uses: aws-actions/amazon-ecr-login@v2", field: "login" },
  { text: "      - id: build", field: "build" },
  { text: "        env:", field: "build" },
  {
    text: `          IMAGE: ${gh("steps.ecr.outputs.registry")}/acme-api:${gh("github.sha")}`,
    field: "build",
  },
  { text: "        run: |", field: "build" },
  { text: "          docker build -t $IMAGE .", field: "build" },
  { text: "          docker push $IMAGE", field: "build" },
  { text: '          echo "image=$IMAGE" >> $GITHUB_OUTPUT', field: "build" },
  { text: "      - id: render", field: "render" },
  {
    text: "        uses: aws-actions/amazon-ecs-render-task-definition@v1",
    field: "render",
  },
  { text: "        with:", field: "render" },
  { text: "          task-definition: task-definition.json", field: "render" },
  { text: "          container-name: api", field: "render" },
  {
    text: `          image: ${gh("steps.build.outputs.image")}`,
    field: "render",
  },
  {
    text: "      - uses: aws-actions/amazon-ecs-deploy-task-definition@v2",
    field: "deploy",
  },
  { text: "        with:", field: "deploy" },
  {
    text: `          task-definition: ${gh("steps.render.outputs.task-definition")}`,
    field: "deploy",
  },
  { text: "          service: acme-api", field: "deploy" },
  { text: "          cluster: acme", field: "deploy" },
  { text: "          wait-for-service-stability: true", field: "deploy" },
];

const EXPLAIN = {
  trigger: {
    title: "on: when it runs",
    text: "Only a push to `main` starts this workflow. Pull requests get a separate workflow that runs the tests and has no access to AWS.",
  },
  permissions: {
    title: "permissions",
    text: "`id-token: write` lets the job ask GitHub for a signed identity token. Without this line the login to AWS fails. `contents: read` lets it check out the code. Everything else is off.",
  },
  concurrency: {
    title: "concurrency",
    text: "Two merges in quick succession would otherwise start two deploys that race each other. Jobs in the same concurrency group run one at a time.",
  },
  runner: {
    title: "runs-on",
    text: "A fresh Linux machine from GitHub for this one job. It starts with no AWS access and no Docker cache.",
  },
  environment: {
    title: "environment",
    text: "Marks this job as a production deploy. GitHub can hold it until a named person approves, and the identity token now says `environment:production`, which the AWS role can require.",
  },
  checkout: {
    title: "checkout",
    text: "Copies your repository onto the runner at the commit that triggered the run.",
  },
  credentials: {
    title: "configure-aws-credentials",
    text: "The login. It trades GitHub's identity token for temporary AWS credentials for this role, valid for one hour by default. No access key is stored anywhere.",
  },
  login: {
    title: "amazon-ecr-login",
    text: "Uses those credentials to log Docker in to your ECR registry, and reports the registry's address for the next steps.",
  },
  build: {
    title: "docker build and push",
    text: "Builds the image and pushes it, tagged with the commit SHA. Every commit gets its own tag, so you can always tell which code an image contains. The last line hands the image name to the next step.",
  },
  render: {
    title: "render-task-definition",
    text: "Takes the task definition file kept in your repository and writes a copy with one change: the container's image is now the one just pushed.",
  },
  deploy: {
    title: "deploy-task-definition",
    text: "Registers that copy as a new revision and points the service at it. `wait-for-service-stability` keeps the job running until the new tasks are healthy, so a failed deployment turns the run red.",
  },
} as const;

export function WorkflowAnatomy() {
  return <CodeAnatomy lines={LINES} explain={EXPLAIN} initial="credentials" />;
}
