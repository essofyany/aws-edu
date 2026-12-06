export type TagStrategy = "latest" | "sha";

export interface Version {
  /** 1, 2, 3: which build of the code this is. */
  version: number;
  /** Short commit SHA. */
  sha: string;
}

export interface Release {
  /** Tag → the version its image contains. A tag is only a pointer. */
  tags: Record<string, number>;
  /** Task definition revisions, oldest first. */
  revisions: { no: number; image: string }[];
  /** The revision the service is running. 0 before the first deployment. */
  active: number;
}

const REPOSITORY = "acme-api";

export function emptyRelease(): Release {
  return { tags: {}, revisions: [], active: 0 };
}

/** Push an image under a tag. An immutable repository refuses to move an existing tag. */
export function pushTag(
  tags: Readonly<Record<string, number>>,
  tag: string,
  version: number,
  immutable: boolean,
): { ok: boolean; tags: Record<string, number> } {
  if (immutable && tag in tags) return { ok: false, tags: { ...tags } };
  return { ok: true, tags: { ...tags, [tag]: version } };
}

/** Build, push, register a new task definition revision and point the service at it. */
export function deployVersion(
  state: Release,
  strategy: TagStrategy,
  v: Version,
): Release {
  const tag = strategy === "latest" ? "latest" : v.sha;
  const no = state.revisions.length + 1;
  return {
    tags: pushTag(state.tags, tag, v.version, false).tags,
    revisions: [...state.revisions, { no, image: `${REPOSITORY}:${tag}` }],
    active: no,
  };
}

/** Point the service at the previous task definition revision. */
export function rollback(state: Release): Release {
  return { ...state, active: Math.max(1, state.active - 1) };
}

/** Which version of the code the service ends up running. */
export function runningVersion(state: Release): number | null {
  const revision = state.revisions.find((r) => r.no === state.active);
  if (!revision) return null;
  return state.tags[revision.image.split(":")[1]] ?? null;
}

type Input = "manifest" | "source";

export interface BuildStep {
  line: string;
  /** Files this instruction reads from your repository. */
  inputs: readonly Input[];
  /** Illustrative duration when it has to run. */
  seconds: number;
}

export const DOCKERFILES = {
  naive: [
    { line: "FROM node:22-alpine", inputs: [], seconds: 0 },
    { line: "COPY . .", inputs: ["manifest", "source"], seconds: 2 },
    { line: "RUN pnpm install --frozen-lockfile", inputs: [], seconds: 60 },
    { line: "RUN pnpm build", inputs: [], seconds: 30 },
  ],
  ordered: [
    { line: "FROM node:22-alpine", inputs: [], seconds: 0 },
    {
      line: "COPY package.json pnpm-lock.yaml ./",
      inputs: ["manifest"],
      seconds: 1,
    },
    { line: "RUN pnpm install --frozen-lockfile", inputs: [], seconds: 60 },
    { line: "COPY . .", inputs: ["manifest", "source"], seconds: 2 },
    { line: "RUN pnpm build", inputs: [], seconds: 30 },
  ],
} as const satisfies Record<string, readonly BuildStep[]>;

/**
 * Which instructions run again. A layer is reused only if its own inputs
 * are unchanged and every layer before it was reused.
 */
export function rebuiltSteps(
  steps: readonly BuildStep[],
  changed: Input | "nothing",
): boolean[] {
  let invalidated = false;
  return steps.map((step) => {
    invalidated ||= changed !== "nothing" && step.inputs.includes(changed);
    return invalidated;
  });
}
