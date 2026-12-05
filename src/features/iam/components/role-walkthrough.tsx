import {
  type Actor,
  type WalkStep,
  Walkthrough,
} from "@/components/walkthrough";
import { ACCOUNT_ID } from "../data/world";

const ACTORS: readonly Actor[] = [
  { name: "App on EC2", note: "needs a report" },
  { name: "AWS STS", note: "hands out temporary keys" },
  { name: "S3 bucket", note: "acme-reports" },
];

const STEPS: readonly WalkStep[] = [
  {
    actor: 0,
    title: "The app has no keys",
    text: "Your app runs on an EC2 server and must read a report from S3. There is no access key in its code or its config. The server has a role attached instead, named ReportReader.",
    wire: "(nothing sent yet)",
  },
  {
    actor: 1,
    title: "It asks to assume the role",
    text: "The server calls the Security Token Service (STS) on the app's behalf and asks to become ReportReader.",
    wire: `sts:AssumeRole → arn:aws:iam::${ACCOUNT_ID}:role/ReportReader`,
  },
  {
    actor: 1,
    title: "STS checks the trust policy",
    text: "Is this caller allowed to wear this badge? The trust policy names ec2.amazonaws.com as a trusted principal, so the answer is yes.",
    wire: "Trust policy: Principal ec2.amazonaws.com → trusted ✓",
  },
  {
    actor: 0,
    title: "Temporary credentials come back",
    text: "STS returns three values. They work like an access key, but they expire by themselves (one hour by default).",
    wire: "AccessKeyId: ASIAEXAMPLE7TEMP0001 · SecretAccessKey: ••••••• · SessionToken: IQoJb3JpZ2luX2Vj… · Expires in 60:00",
  },
  {
    actor: 2,
    title: "The app calls S3 with them",
    text: "S3 runs the normal decision from chapter 05 against the role's permissions policy. s3:GetObject on acme-reports/* is allowed.",
    wire: "s3:GetObject arn:aws:s3:::acme-reports/q3.pdf → ALLOW",
  },
  {
    actor: 0,
    title: "The keys expire, and that is the point",
    text: "After an hour the credentials are useless. The server fetches fresh ones automatically. Nothing to rotate, and nothing permanent to steal.",
    wire: "Expired. A new set has already been issued.",
  },
];

export function RoleWalkthrough() {
  return <Walkthrough actors={ACTORS} steps={STEPS} />;
}
