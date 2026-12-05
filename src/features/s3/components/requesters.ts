import type { Requester } from "../lib/access";

export const REQUESTERS: Record<Requester, string> = {
  stranger: "a stranger on the internet",
  amina: "Amina, whose IAM policy allows it",
  youssef: "Youssef, who has no S3 permissions",
  presigned: "someone holding a presigned link",
};

export const REQUESTER_IDS = Object.keys(REQUESTERS) as Requester[];

/** S3 answers in HTTP status codes, so the stamp does too. */
export const HTTP_LABELS = ["200 OK", "403"] as const;
