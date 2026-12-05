"use client";

import { useState } from "react";
import { Note } from "@/components/ui";

// The sample key pair published in the AWS documentation. It opens nothing.
const KEY_ID = "AKIAIOSFODNN7EXAMPLE";
const SECRET = "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY";

type Phase = "none" | "created" | "closed";

export function AccessKeyDemo() {
  const [phase, setPhase] = useState<Phase>("none");
  const [askedAgain, setAskedAgain] = useState(false);

  return (
    <>
      <div className="grid gap-2 rounded-lg border border-line bg-code p-3.5 font-mono text-sm font-medium break-words">
        {phase === "none" ? (
          <span className="text-mute">Amina has no access key yet.</span>
        ) : (
          <>
            <div>
              <span className="text-mute">Access key ID: </span>
              {KEY_ID}
            </div>
            <div>
              <span className="text-mute">Secret access key: </span>
              <span data-testid="key-secret">
                {phase === "created"
                  ? SECRET
                  : "•••••••••••••••••••• (hidden for good)"}
              </span>
            </div>
          </>
        )}
      </div>
      <div className="flex flex-wrap gap-2.5">
        {phase === "none" && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setPhase("created")}
          >
            Create access key
          </button>
        )}
        {phase === "created" && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setPhase("closed");
              setAskedAgain(false);
            }}
          >
            I saved it. Close the dialog
          </button>
        )}
        {phase === "closed" && (
          <>
            <button
              type="button"
              className="btn"
              onClick={() => setAskedAgain(true)}
            >
              Show the secret again
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => setPhase("none")}
            >
              Delete key and start over
            </button>
          </>
        )}
      </div>
      <Note>
        {phase === "none" &&
          "A user can have at most two access keys. Two exist so you can rotate: create the new one, switch your app over, then delete the old one."}
        {phase === "created" &&
          "This is the only moment the secret is visible. In real life, store it in a password manager or secrets store now. (These two values are the sample keys from the AWS documentation. They open nothing.)"}
        {phase === "closed" &&
          (askedAgain ? (
            <>
              <b>AWS cannot show it.</b> It never displays a secret a second
              time. If you lose it, delete this key and create a new one.
            </>
          ) : (
            "The ID stays visible forever. The secret does not. Try asking for it again."
          ))}
      </Note>
    </>
  );
}
