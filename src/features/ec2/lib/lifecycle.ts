export type InstanceState = "running" | "stopped" | "terminated";
export type Action = "reboot" | "stop" | "start" | "terminate";
export type DisruptiveAction = Exclude<Action, "start">;
export type Thing =
  | "rootVolume"
  | "dataVolume"
  | "instanceStore"
  | "memory"
  | "publicIp"
  | "elasticIp"
  | "privateIp";

export interface Fate {
  kept: boolean;
  why: string;
}

const TRANSITIONS: Record<
  InstanceState,
  Partial<Record<Action, InstanceState>>
> = {
  running: { reboot: "running", stop: "stopped", terminate: "terminated" },
  stopped: { start: "running", terminate: "terminated" },
  terminated: {},
};

export function nextState(
  state: InstanceState,
  action: Action,
): InstanceState | null {
  return TRANSITIONS[state][action] ?? null;
}

const kept = (why: string): Fate => ({ kept: true, why });
const lost = (why: string): Fate => ({ kept: false, why });

// Default behaviour: root volume has DeleteOnTermination on, extra volumes have it off.
const FATES: Record<DisruptiveAction, Record<Thing, Fate>> = {
  reboot: {
    rootVolume: kept(
      "A reboot is like pressing restart on a laptop. The disk is untouched.",
    ),
    dataVolume: kept("The volume stays attached through a reboot."),
    instanceStore: kept(
      "The instance stays on the same physical host during a reboot, so its local disk survives.",
    ),
    memory: lost(
      "The operating system restarts, so whatever lived only in memory is gone.",
    ),
    publicIp: kept(
      "The instance never leaves its host, so it keeps the same public address.",
    ),
    elasticIp: kept("An Elastic IP stays attached until you detach it."),
    privateIp: kept(
      "The private address belongs to the network interface, which does not change.",
    ),
  },
  stop: {
    rootVolume: kept(
      "EBS volumes are network disks that live apart from the server. They wait for the next start, and you keep paying for them.",
    ),
    dataVolume: kept(
      "It stays attached and intact, and you keep paying for the storage.",
    ),
    instanceStore: lost(
      "Instance store disks are part of the physical host. Stopping gives the host back, and the next start may land on a different one.",
    ),
    memory: lost(
      "Memory is cleared, unless you hibernate instead, which saves it to the root volume.",
    ),
    publicIp: lost(
      "An auto-assigned public address goes back to the AWS pool. The next start gets a new one.",
    ),
    elasticIp: kept(
      "That is the point of an Elastic IP: it stays yours and stays attached.",
    ),
    privateIp: kept(
      "The private address stays reserved for the instance while it is stopped.",
    ),
  },
  terminate: {
    rootVolume: lost(
      "By default the root volume is deleted together with the instance.",
    ),
    dataVolume: kept(
      "Extra volumes are kept by default. They become unattached, and you keep paying until you delete them.",
    ),
    instanceStore: lost(
      "The host is handed back and its local disks are wiped.",
    ),
    memory: lost("The machine is gone."),
    publicIp: lost("The address returns to the AWS pool."),
    elasticIp: kept(
      "It detaches but stays in your account, and it is billed until you release it.",
    ),
    privateIp: lost(
      "The address goes back to the subnet for another resource to use.",
    ),
  },
};

export function fate(action: DisruptiveAction, thing: Thing): Fate {
  return FATES[action][thing];
}

/** What the meter is running on in each state (with default volume settings). */
export function billing(state: InstanceState): {
  compute: boolean;
  storage: boolean;
} {
  return { compute: state === "running", storage: state !== "terminated" };
}
