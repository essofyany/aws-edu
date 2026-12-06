import type { Check } from "@/components/check-list";
import type { Engine } from "./compat";

export interface ConnectSetup {
  insideVpc: boolean;
  portOpen: boolean;
  tls: boolean;
  engine: Engine;
  retryWritesOff: boolean;
  passwordRight: boolean;
}

interface Stage {
  id: "vpc" | "port" | "tls" | "retry" | "auth";
  ok: (s: ConnectSetup) => boolean;
  question: string;
  pass: string;
  fail: string;
  error: string;
}

// In the order a connection attempt meets them.
const STAGES: readonly Stage[] = [
  {
    id: "vpc",
    ok: (s) => s.insideVpc,
    question: "Is the client inside the cluster's VPC?",
    pass: "Yes. It runs in the VPC, or reaches it through a VPN or tunnel.",
    fail: "No. The cluster has no public address, so from outside there is nothing to connect to.",
    error:
      "MongoServerSelectionError: Server selection timed out after 30000 ms",
  },
  {
    id: "port",
    ok: (s) => s.portOpen,
    question:
      "Does the cluster's security group allow port 27017 from the client?",
    pass: "Yes. An inbound rule allows the app's security group.",
    fail: "No. The packets are dropped, and the driver waits until it gives up.",
    error:
      "MongoServerSelectionError: Server selection timed out after 30000 ms",
  },
  {
    id: "tls",
    ok: (s) => s.tls,
    question: "Does the client use TLS with the Amazon CA bundle?",
    pass: "Yes. tls=true and tlsCAFile=global-bundle.pem are set.",
    fail: "No. The cluster requires TLS and closes a plain connection.",
    error: "MongoServerSelectionError: connection to the server was closed",
  },
  {
    id: "retry",
    ok: (s) => s.engine === "8.0" || s.retryWritesOff,
    question: "Are retryable writes handled?",
    pass: "Yes. Either retryWrites=false is set, or the engine is 8.0.2 or later and supports them.",
    fail: "No. The driver's default asks for retryable writes, which this engine version rejects on the first write.",
    error: "MongoServerError: Retryable writes are not supported",
  },
  {
    id: "auth",
    ok: (s) => s.passwordRight,
    question: "Are the user name and password right?",
    pass: "Yes. The credentials match a database user.",
    fail: "No. Often a stale password after a rotation the app did not pick up.",
    error: "MongoServerError: Authentication failed.",
  },
];

/** Walks a connection attempt and stops at the first thing that is wrong. */
export function connectToCluster(setup: ConnectSetup): {
  ok: boolean;
  checks: Check[];
  error: string | null;
} {
  const checks: Check[] = [];
  for (const stage of STAGES) {
    const ok = stage.ok(setup);
    checks.push({
      id: stage.id,
      question: stage.question,
      ok,
      detail: ok ? stage.pass : stage.fail,
    });
    if (!ok) return { ok: false, checks, error: stage.error };
  }
  return { ok: true, checks, error: null };
}
