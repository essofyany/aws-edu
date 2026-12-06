import { describe, expect, it } from "vitest";
import { alarmTimeline } from "./alarm";
import { type LogLine, runQuery, toInsightsQuery } from "./logs";
import { SIGNALS, signalById, signalsFor } from "./signals";
import { statistic } from "./stats";
import { type TrailEvent, visibleEvents } from "./trail";

describe("signals", () => {
  it("knows the classic EC2 blind spots", () => {
    expect(signalById("ec2-cpu").visibility).toBe("default");
    expect(signalById("ec2-memory").visibility).toBe("switch");
    expect(signalById("ec2-disk").visibility).toBe("switch");
  });

  it("knows what Fargate never shows", () => {
    expect(signalById("fargate-host").visibility).toBe("never");
  });

  it("separates what AWS gives from what the app must emit", () => {
    expect(signalById("app-business").visibility).toBe("build");
    expect(signalById("s3-object-access").visibility).toBe("switch");
  });

  it("explains every signal and groups them by service", () => {
    for (const s of SIGNALS) expect(s.how.length).toBeGreaterThan(15);
    expect(signalsFor("ecs").length).toBeGreaterThan(4);
    expect(signalsFor("ecs").every((s) => s.service === "ecs")).toBe(true);
  });
});

describe("statistic", () => {
  const values = [100, 110, 120, 105, 115, 108, 112, 118, 102, 2900];

  it("shows how an average hides one terrible request", () => {
    expect(statistic(values, "avg")).toBe(389);
    expect(statistic(values, "p50")).toBe(110);
    expect(statistic(values, "max")).toBe(2900);
  });

  it("uses nearest-rank percentiles", () => {
    expect(statistic(values, "p90")).toBe(120);
    expect(statistic(values, "p99")).toBe(2900);
  });

  it("returns 0 for no data", () => {
    expect(statistic([], "avg")).toBe(0);
  });
});

describe("log queries", () => {
  const lines: LogLine[] = [
    {
      time: "10:00:01",
      level: "INFO",
      route: "/orders",
      status: 200,
      ms: 40,
      message: "ok",
    },
    {
      time: "10:00:02",
      level: "ERROR",
      route: "/export",
      status: 500,
      ms: 900,
      message: "heap out of memory",
    },
    {
      time: "10:00:03",
      level: "ERROR",
      route: "/export",
      status: 500,
      ms: 950,
      message: "heap out of memory",
    },
    {
      time: "10:00:04",
      level: "WARN",
      route: "/orders",
      status: 200,
      ms: 800,
      message: "slow query",
    },
  ];

  it("filters by level and text", () => {
    expect(runQuery(lines, { level: "ERROR" }).rows).toHaveLength(2);
    expect(runQuery(lines, { contains: "slow" }).rows).toHaveLength(1);
    expect(
      runQuery(lines, { level: "ERROR", contains: "slow" }).rows,
    ).toHaveLength(0);
  });

  it("counts by a field, biggest first", () => {
    expect(runQuery(lines, { groupBy: "route" }).groups).toEqual([
      ["/export", 2],
      ["/orders", 2],
    ]);
    expect(
      runQuery(lines, { level: "ERROR", groupBy: "route" }).groups,
    ).toEqual([["/export", 2]]);
  });

  it("writes the matching Logs Insights query", () => {
    expect(toInsightsQuery({ level: "ERROR", groupBy: "route" })).toBe(
      'filter level = "ERROR"\n| stats count(*) by route',
    );
    expect(toInsightsQuery({})).toBe(
      "fields @timestamp, level, route, message\n| sort @timestamp desc",
    );
  });
});

describe("alarmTimeline", () => {
  const B = true;
  const O = false;
  const M = null;
  const run = (
    points: (boolean | null)[],
    m: number,
    n: number,
    missing = "missing" as const,
  ) => alarmTimeline(points, { datapoints: m, periods: n, missing }).join(" ");

  it("fires on a single breach with 1 out of 1", () => {
    expect(run([O, B, O], 1, 1)).toBe("OK ALARM OK");
  });

  it("ignores a blip with 3 out of 3", () => {
    expect(run([O, B, O, B, B, B, O], 3, 3)).toBe("OK OK OK OK OK ALARM OK");
  });

  it("fires on 2 out of 3 even when the breaches are not adjacent", () => {
    expect(run([O, B, O, B, O, O], 2, 3)).toBe("OK OK OK ALARM OK OK");
  });

  it("goes to INSUFFICIENT_DATA when the whole window is missing", () => {
    expect(run([O, M, M], 1, 1)).toBe("OK INSUFFICIENT_DATA INSUFFICIENT_DATA");
  });

  it("can treat missing data as breaching or as fine", () => {
    expect(
      alarmTimeline([O, M], {
        datapoints: 1,
        periods: 1,
        missing: "breaching",
      })[1],
    ).toBe("ALARM");
    expect(
      alarmTimeline([B, M], {
        datapoints: 1,
        periods: 1,
        missing: "notBreaching",
      })[1],
    ).toBe("OK");
  });

  it("can hold its state through missing data", () => {
    expect(
      alarmTimeline([B, M, M], {
        datapoints: 1,
        periods: 1,
        missing: "ignore",
      }).join(" "),
    ).toBe("ALARM ALARM ALARM");
  });
});

describe("visibleEvents", () => {
  const events: TrailEvent[] = [
    {
      time: "09:58",
      who: "amina",
      action: "UpdateService",
      resource: "acme-api",
      kind: "management",
    },
    {
      time: "10:01",
      who: "api-task-role",
      action: "GetObject",
      resource: "reports/q3.pdf",
      kind: "data",
    },
    {
      time: "10:02",
      who: "youssef",
      action: "PutBucketPolicy",
      resource: "acme-reports",
      kind: "management",
    },
  ];

  it("hides data events unless they were switched on", () => {
    expect(
      visibleEvents(events, { dataEvents: false }).map((e) => e.action),
    ).toEqual(["UpdateService", "PutBucketPolicy"]);
    expect(visibleEvents(events, { dataEvents: true })).toHaveLength(3);
  });

  it("filters by who did it", () => {
    expect(
      visibleEvents(events, { dataEvents: true, who: "youssef" }),
    ).toHaveLength(1);
  });
});
