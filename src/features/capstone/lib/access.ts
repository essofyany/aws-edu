export type Service =
  | "portal"
  | "dashboard"
  | "api"
  | "docgen"
  | "efiling"
  | "email";

export type Resource =
  | "secret:database"
  | "secret:court"
  | "secret:mail"
  | "secret:ledger"
  | "secret:pocketbase"
  | "bucket:read"
  | "bucket:write"
  | "queue:documents:send"
  | "queue:documents:receive"
  | "queue:efiling:receive"
  | "queue:email:receive"
  | "queue:status:receive"
  | "topic:publish";

/** One role per service, holding only what that service's code uses. */
export const GRANTS: Record<Service, readonly Resource[]> = {
  portal: [],
  dashboard: [],
  api: [
    "secret:database",
    "bucket:read",
    "bucket:write",
    "queue:documents:send",
    "queue:documents:receive",
    "queue:status:receive",
    "topic:publish",
  ],
  // Doc-gen answers requests and touches nothing in AWS but its own admin password.
  docgen: ["secret:pocketbase"],
  efiling: [
    "secret:court",
    "secret:ledger",
    "bucket:read",
    "queue:efiling:receive",
    "topic:publish",
  ],
  email: ["secret:mail", "bucket:read", "queue:email:receive"],
};

export function can(service: Service, resource: Resource): boolean {
  return GRANTS[service].includes(resource);
}

export type Exposure =
  | "case-database"
  | "documents"
  | "court-filing"
  | "send-mail";

const UNLOCKS: readonly [Resource, Exposure][] = [
  ["secret:database", "case-database"],
  ["bucket:read", "documents"],
  ["secret:court", "court-filing"],
  ["secret:mail", "send-mail"],
];

/**
 * What an attacker who takes over one service can reach through its role.
 * With one shared role, every service carries every permission.
 */
export function blastRadius(
  service: Service,
  sharedRole: boolean,
): { resources: Resource[]; exposes: Exposure[] } {
  const resources = sharedRole
    ? [...new Set(Object.values(GRANTS).flat())]
    : [...GRANTS[service]];
  return {
    resources,
    exposes: UNLOCKS.filter(([resource]) => resources.includes(resource)).map(
      ([, exposure]) => exposure,
    ),
  };
}
