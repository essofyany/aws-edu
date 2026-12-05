export type Policy =
  | "simple"
  | "weighted"
  | "latency"
  | "failover"
  | "geolocation";
export type Endpoint = "ireland" | "virginia";
export type UserRegion = "europe" | "north-america" | "south-america";

export interface RoutingContext {
  user: UserRegion;
  healthy: Record<Endpoint, boolean>;
  /** Weight of the Ireland record out of 100; Virginia gets the rest. */
  irelandWeight: number;
}

export interface RoutingAnswer {
  /** Share of DNS answers that point at each endpoint, in percent. */
  shares: Record<Endpoint, number>;
  why: string;
}

const NAME: Record<Endpoint, string> = {
  ireland: "Ireland",
  virginia: "Virginia",
};
const other = (e: Endpoint): Endpoint =>
  e === "ireland" ? "virginia" : "ireland";
const all = (e: Endpoint): Record<Endpoint, number> => ({
  ireland: 0,
  virginia: 0,
  [e]: 100,
});

const CLOSEST: Record<UserRegion, Endpoint> = {
  europe: "ireland",
  "north-america": "virginia",
  "south-america": "virginia",
};
// Geolocation: one record for Europe, and a default record for everyone else.
const BY_LOCATION: Record<UserRegion, Endpoint> = {
  europe: "ireland",
  "north-america": "virginia",
  "south-america": "virginia",
};

/** Prefer one endpoint, fall back to the other, and fail open if both are down. */
function prefer(
  first: Endpoint,
  ctx: RoutingContext,
  reason: string,
): RoutingAnswer {
  if (ctx.healthy[first]) return { shares: all(first), why: reason };
  const second = other(first);
  if (ctx.healthy[second]) {
    return {
      shares: all(second),
      why: `${NAME[first]} is failing its health check, so Route 53 answers with ${NAME[second]} instead.`,
    };
  }
  return {
    shares: all(first),
    why: `Both endpoints are unhealthy. Route 53 then treats them all as healthy and answers ${NAME[first]} anyway, since some answer beats none.`,
  };
}

export function resolveRouting(
  policy: Policy,
  ctx: RoutingContext,
): RoutingAnswer {
  switch (policy) {
    case "simple":
      return {
        shares: { ireland: 50, virginia: 50 },
        why: "Simple routing returns every value in random order and never looks at health. If one endpoint is down, half the users still get sent to it.",
      };
    case "weighted": {
      const { ireland, virginia } = ctx.healthy;
      if (ireland !== virginia) {
        const up: Endpoint = ireland ? "ireland" : "virginia";
        return {
          shares: all(up),
          why: `${NAME[other(up)]} is unhealthy and drops out, so ${NAME[up]} takes every answer whatever the weights say.`,
        };
      }
      return {
        shares: {
          ireland: ctx.irelandWeight,
          virginia: 100 - ctx.irelandWeight,
        },
        why: ireland
          ? "Answers are split in proportion to the weights. Useful for sending a small share of users to a new version."
          : "Both endpoints are unhealthy, so Route 53 treats them all as healthy and keeps splitting by weight.",
      };
    }
    case "latency":
      return prefer(
        CLOSEST[ctx.user],
        ctx,
        `Route 53 answers with the region that has the lowest network latency from the user, here ${NAME[CLOSEST[ctx.user]]}.`,
      );
    case "failover":
      return prefer(
        "ireland",
        ctx,
        "Ireland is the primary and it is healthy, so every user gets it. Virginia waits as a standby.",
      );
    case "geolocation":
      return prefer(
        BY_LOCATION[ctx.user],
        ctx,
        ctx.user === "europe"
          ? "The user is in Europe, which has its own record pointing at Ireland."
          : "No record matches this location, so the default record answers: Virginia.",
      );
  }
}
