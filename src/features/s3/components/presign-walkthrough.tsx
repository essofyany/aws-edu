import {
  type Actor,
  type WalkStep,
  Walkthrough,
} from "@/components/walkthrough";

const ACTORS: readonly Actor[] = [
  { name: "Customer's browser", note: "no AWS credentials" },
  { name: "Your app", note: "runs with an IAM role" },
  { name: "S3", note: "private bucket" },
];

const STEPS: readonly WalkStep[] = [
  {
    actor: 0,
    title: "A customer asks for their invoice",
    text: "The file sits in a private bucket. The browser has no AWS identity, so asking S3 directly would get a 403.",
    wire: "GET /invoices/1042 → your app",
  },
  {
    actor: 1,
    title: "Your app decides whether they may have it",
    text: "This is your own login and your own rules. S3 knows nothing about your customers, and it does not need to.",
    wire: "session: customer 77 · invoice 1042 belongs to customer 77 ✓",
  },
  {
    actor: 1,
    title: "The app signs a link",
    text: "Using its role's credentials, the app computes a signature over the bucket, the key, the method and an expiry time. This is pure arithmetic: S3 is not contacted.",
    wire: "https://acme-invoices.s3.eu-west-1.amazonaws.com/1042.pdf?X-Amz-Expires=300&X-Amz-Signature=9f2c…",
  },
  {
    actor: 0,
    title: "The browser fetches straight from S3",
    text: "The app sends the link back and the browser follows it. The file never passes through your server, however large it is.",
    wire: "GET 1042.pdf?…&X-Amz-Signature=9f2c… → S3",
  },
  {
    actor: 2,
    title: "S3 checks the signature and the clock",
    text: "S3 recomputes the signature, confirms the link has not expired and that the role that signed it may read the object. Then it serves the file.",
    wire: "200 OK · 1042.pdf",
  },
  {
    actor: 2,
    title: "Five minutes later the link is dead",
    text: "Anyone who finds the link in a chat log or browser history gets nothing. The same trick works for uploads: sign a PUT and the browser sends the file directly to S3.",
    wire: "403 Forbidden · Request has expired",
  },
];

export function PresignWalkthrough() {
  return <Walkthrough actors={ACTORS} steps={STEPS} />;
}
