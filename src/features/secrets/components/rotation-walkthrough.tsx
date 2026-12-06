import {
  type Actor,
  type WalkStep,
  Walkthrough,
} from "@/components/walkthrough";

const ACTORS: readonly Actor[] = [
  { name: "Secrets Manager", note: "runs the schedule" },
  { name: "Rotation function", note: "a small Lambda" },
  { name: "Database", note: "user: app" },
  { name: "Your app", note: "ECS tasks" },
];

const STEPS: readonly WalkStep[] = [
  {
    actor: 0,
    title: "The schedule comes due",
    text: "You asked for a new password every 30 days. Secrets Manager starts a rotation by calling the rotation function, four times, once for each step that follows.",
    wire: "rotate acme/prod/db · AWSCURRENT = version 7",
  },
  {
    actor: 1,
    title: "Step 1: create a new password",
    text: "The function generates a random password and stores it as a new version labelled AWSPENDING. Nothing uses it yet. Apps still receive version 7.",
    wire: "version 8 created · label AWSPENDING",
  },
  {
    actor: 2,
    title: "Step 2: change it in the database",
    text: "The function logs in to the database and sets the user's password to the pending one. From this moment the old password is dead.",
    wire: "database: password of user app changed",
  },
  {
    actor: 1,
    title: "Step 3: test it",
    text: "The function logs in with the new password to prove it works before anything is switched over.",
    wire: "login as app with version 8 → success",
  },
  {
    actor: 0,
    title: "Step 4: make it current",
    text: "Secrets Manager moves the AWSCURRENT label to version 8. Version 7 is kept as AWSPREVIOUS in case something has to be traced back.",
    wire: "AWSCURRENT = version 8 · AWSPREVIOUS = version 7",
  },
  {
    actor: 3,
    title: "Your app has to catch up",
    text: "Anything still holding version 7 now fails to log in. Tasks that fetch at run time recover by themselves. Tasks that were handed the value at start need a new deployment, which you can trigger automatically when the rotation finishes.",
    wire: "aws ecs update-service --force-new-deployment",
  },
];

export function RotationWalkthrough() {
  return <Walkthrough actors={ACTORS} steps={STEPS} />;
}
