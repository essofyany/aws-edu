import { describe, expect, it } from "vitest";
import { concurrencyNeeded, throttledShare } from "./concurrency";
import { cheaperOption, FARGATE_SMALL_MONTHLY, lambdaMonthly } from "./cost";
import { failurePath } from "./invoke";
import { checkJob, fits, type Job } from "./limits";
import { emptyPool, idle, invoke } from "./pool";

const job: Job = {
  seconds: 2,
  memoryMb: 512,
  payloadMb: 0.1,
  invocation: "async",
  holdsConnections: false,
};

describe("limits", () => {
  it("accepts an ordinary short job", () => {
    expect(fits(job)).toBe(true);
    expect(checkJob(job).every((c) => c.ok)).toBe(true);
  });

  it("allows up to 30 minutes and refuses more", () => {
    expect(fits({ ...job, seconds: 20 * 60 })).toBe(true);
    expect(fits({ ...job, seconds: 1800 })).toBe(true);
    expect(
      checkJob({ ...job, seconds: 2 * 3600 }).find((c) => c.id === "time")?.ok,
    ).toBe(false);
  });

  it("refuses more than 10,240 MB of memory", () => {
    expect(fits({ ...job, memoryMb: 10_240 })).toBe(true);
    expect(
      checkJob({ ...job, memoryMb: 40_000 }).find((c) => c.id === "memory")?.ok,
    ).toBe(false);
  });

  it("has a smaller payload limit for asynchronous calls than for synchronous ones", () => {
    expect(fits({ ...job, payloadMb: 4, invocation: "sync" })).toBe(true);
    expect(fits({ ...job, payloadMb: 4, invocation: "async" })).toBe(false);
    expect(fits({ ...job, payloadMb: 8, invocation: "sync" })).toBe(false);
  });

  it("refuses work that holds connections open", () => {
    expect(
      checkJob({ ...job, holdsConnections: true }).find(
        (c) => c.id === "connections",
      )?.ok,
    ).toBe(false);
  });
});

describe("failurePath", () => {
  it("leaves a synchronous failure to the caller", () => {
    expect(failurePath("sync", false)).toEqual({
      attempts: 1,
      retriedBy: "caller",
      ends: "caller-sees-error",
    });
  });

  it("retries an asynchronous event twice, then drops it or sends it to a destination", () => {
    expect(failurePath("async", false)).toEqual({
      attempts: 3,
      retriedBy: "lambda",
      ends: "dropped",
    });
    expect(failurePath("async", true).ends).toBe("destination");
  });

  it("lets the queue decide for SQS", () => {
    expect(failurePath("queue", true)).toEqual({
      attempts: 3,
      retriedBy: "queue",
      ends: "dead-letter-queue",
    });
    expect(failurePath("queue", false)).toEqual({
      attempts: "until-expiry",
      retriedBy: "queue",
      ends: "expires",
    });
  });

  it("blocks a stream until the record expires, unless failures have somewhere to go", () => {
    expect(failurePath("stream", false)).toEqual({
      attempts: "until-expiry",
      retriedBy: "lambda",
      ends: "blocked",
    });
    expect(failurePath("stream", true).ends).toBe("destination");
  });
});

describe("pool", () => {
  it("starts cold, then reuses the environment", () => {
    const first = invoke(emptyPool(), 1);
    expect(first).toMatchObject({ cold: 1, warm: 0 });
    expect(invoke(first.pool, 1)).toMatchObject({ cold: 0, warm: 1 });
  });

  it("needs one environment per simultaneous request", () => {
    const warm = invoke(emptyPool(), 1).pool;
    const burst = invoke(warm, 3);
    expect(burst).toMatchObject({ cold: 2, warm: 1 });
    expect(burst.pool.envs).toHaveLength(3);
    expect(invoke(burst.pool, 3)).toMatchObject({ cold: 0, warm: 3 });
  });

  it("is cold again after a long quiet period", () => {
    const pool = idle(invoke(emptyPool(), 3).pool);
    expect(pool.envs).toHaveLength(0);
    expect(invoke(pool, 1).cold).toBe(1);
  });
});

describe("cost", () => {
  const api = { memoryMb: 512, ms: 200, invocations: 1_000_000 };

  it("prices compute by GB-seconds plus requests", () => {
    expect(lambdaMonthly({ ...api, freeTier: false })).toBeCloseTo(1.87, 2);
  });

  it("costs nothing inside the free tier", () => {
    expect(lambdaMonthly({ ...api, freeTier: true })).toBe(0);
  });

  it("scales with memory and duration", () => {
    const base = lambdaMonthly({ ...api, freeTier: false });
    expect(
      lambdaMonthly({ ...api, memoryMb: 1024, freeTier: false }),
    ).toBeGreaterThan(base);
    expect(lambdaMonthly({ ...api, ms: 100, freeTier: false })).toBeLessThan(
      base,
    );
  });

  it("is cheaper than an always-on task at low volume and dearer at high volume", () => {
    expect(
      cheaperOption(
        lambdaMonthly({ ...api, freeTier: false }),
        FARGATE_SMALL_MONTHLY,
      ),
    ).toBe("lambda");
    expect(
      cheaperOption(
        lambdaMonthly({ ...api, invocations: 20_000_000, freeTier: false }),
        FARGATE_SMALL_MONTHLY,
      ),
    ).toBe("container");
  });
});

describe("concurrency", () => {
  it("is requests per second times seconds per request", () => {
    expect(concurrencyNeeded(100, 200)).toBe(20);
    expect(concurrencyNeeded(50, 3000)).toBe(150);
    expect(concurrencyNeeded(0, 200)).toBe(0);
  });

  it("throttles what exceeds the limit", () => {
    expect(throttledShare(150, 1000)).toBe(0);
    expect(throttledShare(2000, 1000)).toBe(0.5);
    expect(throttledShare(0, 10)).toBe(0);
  });
});
