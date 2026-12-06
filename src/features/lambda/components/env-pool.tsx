"use client";

import { useState } from "react";
import { Chip, Note } from "@/components/ui";
import { emptyPool, idle, invoke, type Pool } from "../lib/pool";

export function EnvPool() {
  const [pool, setPool] = useState<Pool>(emptyPool);
  const [last, setLast] = useState<{ cold: number; warm: number } | null>(null);
  const [message, setMessage] = useState(
    "No environments exist. Nothing is running and nothing is being billed. Send a request.",
  );

  function send(n: number) {
    const result = invoke(pool, n);
    setPool(result.pool);
    setLast({ cold: result.cold, warm: result.warm });
    setMessage(
      result.cold === 0
        ? `All ${n === 1 ? "of it was" : `${n} were`} served by warm environments. No start-up delay.`
        : result.warm === 0
          ? `${n === 1 ? "A new environment was" : `${n} new environments were`} started. ${n === 1 ? "This request" : "These requests"} waited for the cold start.`
          : `${result.warm} went to warm environments. The other ${result.cold} arrived while those were busy, so Lambda started ${result.cold} more.`,
    );
  }

  return (
    <>
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => send(1)}
        >
          Send one request
        </button>
        <button type="button" className="btn" onClick={() => send(3)}>
          Send three at once
        </button>
        <button
          type="button"
          className="btn"
          disabled={pool.envs.length === 0}
          onClick={() => {
            setPool(idle(pool));
            setLast(null);
            setMessage(
              "Nothing arrived for a while, so Lambda removed the idle environments. The next request starts cold again.",
            );
          }}
        >
          Wait a long while
        </button>
      </div>
      <div className="flex min-h-[74px] flex-wrap gap-2 rounded-lg bg-code p-2.5">
        {pool.envs.length === 0 ? (
          <span className="self-center px-1.5 text-[14.5px] text-mute">
            no environments
          </span>
        ) : (
          pool.envs.map((env) => (
            <span
              key={env.id}
              data-env={env.id}
              className="grid gap-0.5 rounded-md border-[1.5px] border-accent bg-accent-soft px-2.5 py-1.5 font-mono text-[12.5px]"
            >
              <b>env-{env.id}</b>
              <span className="text-mute">
                served {env.uses}
                {env.uses === 1 ? " · started cold" : " · warm"}
              </span>
            </span>
          ))
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2.5" aria-live="polite">
        <Chip>
          environments: <span data-testid="pool-size">{pool.envs.length}</span>
        </Chip>
        {last && (
          <>
            <Chip tone={last.cold > 0 ? "deny" : "neutral"}>
              cold starts: <span data-testid="pool-cold">{last.cold}</span>
            </Chip>
            <Chip tone="allow">
              warm: <span data-testid="pool-warm">{last.warm}</span>
            </Chip>
          </>
        )}
      </div>
      <Note>{message}</Note>
    </>
  );
}
