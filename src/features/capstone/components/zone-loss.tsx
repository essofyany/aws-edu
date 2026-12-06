"use client";

import { useState } from "react";
import { Chip } from "@/components/ui";
import { afterAzLoss, type Layout } from "../lib/availability";

const SELECT = "rounded border border-line bg-bg px-2 py-1";

export function ZoneLoss() {
  const [layout, setLayout] = useState<Layout>({
    zones: 1,
    dbReplicas: 0,
    nat: "single",
  });
  const result = afterAzLoss(layout);

  const rows = [
    {
      id: "sites",
      name: "Portal, dashboard and API",
      ok: result.sites === "up",
      status: result.sites === "up" ? "still serving" : "down",
      text:
        result.sites === "up"
          ? "The load balancer stops sending to the lost zone. Tasks in the other zones carry on while ECS starts replacements."
          : "Every task was in the zone that failed.",
    },
    {
      id: "database",
      name: "Case database",
      ok: result.database === "failover",
      status: result.database === "failover" ? "back after failover" : "down",
      text:
        result.database === "failover"
          ? "A replica in another zone is promoted. Writes pause briefly, and the API's retries cover the gap."
          : "The only instance was in the lost zone. The data is safe in the storage layer, and nothing can read it until a new instance is started.",
    },
    {
      id: "filings",
      name: "Filings and emails going out",
      ok: result.filings === "flowing",
      status:
        result.filings === "flowing" ? "still flowing" : "paused, not lost",
      text:
        result.filings === "flowing"
          ? "Each zone has its own way out, so workers elsewhere still reach the court."
          : "The way out to the court went with the zone. Filings wait in their queue.",
    },
    {
      id: "documents",
      name: "Document generation",
      ok: false,
      status: "waiting",
      text: "Doc-gen is one instance on one disk. The jobs that call it wait in their queue until it is rebuilt from the latest snapshot in another zone. This is the system's one deliberate single point, and the queue is what makes it tolerable.",
    },
  ];

  return (
    <>
      <div className="grid gap-x-5 gap-y-2.5 text-[15px] sm:grid-cols-3">
        <label
          htmlFor="zone-count"
          className="flex flex-wrap items-center gap-2"
        >
          Zones used
          <select
            id="zone-count"
            className={SELECT}
            value={layout.zones}
            onChange={(e) =>
              setLayout({
                ...layout,
                zones: Number(e.target.value) as Layout["zones"],
              })
            }
          >
            {[1, 2, 3].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label
          htmlFor="zone-replicas"
          className="flex flex-wrap items-center gap-2"
        >
          Database replicas
          <select
            id="zone-replicas"
            className={SELECT}
            value={layout.dbReplicas}
            onChange={(e) =>
              setLayout({
                ...layout,
                dbReplicas: Number(e.target.value) as Layout["dbReplicas"],
              })
            }
          >
            {[0, 1, 2].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label htmlFor="zone-nat" className="flex flex-wrap items-center gap-2">
          NAT gateways
          <select
            id="zone-nat"
            className={SELECT}
            value={layout.nat}
            onChange={(e) =>
              setLayout({ ...layout, nat: e.target.value as Layout["nat"] })
            }
          >
            <option value="single">one</option>
            <option value="per-zone">one per zone</option>
          </select>
        </label>
      </div>
      <p className="text-[15px] font-semibold">
        Then one Availability Zone goes dark, the worst one.
      </p>
      <div className="grid gap-2">
        {rows.map((row) => (
          <div
            key={row.id}
            className={`grid gap-1 rounded-lg border border-l-[5px] px-3 py-2 ${
              row.ok
                ? "border-allow bg-allow-soft"
                : row.id === "documents"
                  ? "border-line bg-bg"
                  : "border-deny bg-deny-soft"
            }`}
          >
            <span className="flex flex-wrap items-center justify-between gap-2">
              <b className="text-[15px]">{row.name}</b>
              <Chip
                tone={
                  row.ok ? "allow" : row.id === "documents" ? "neutral" : "deny"
                }
              >
                <span data-testid={`zone-${row.id}`}>{row.status}</span>
              </Chip>
            </span>
            <span className="text-[14px] text-mute">{row.text}</span>
          </div>
        ))}
      </div>
    </>
  );
}
