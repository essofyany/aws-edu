"use client";

import { useState } from "react";
import { Rich } from "@/components/ui";

const SITUATIONS = [
  {
    label: "I sign in to the console",
    use: "Password + MFA",
    why: "A person using the website needs a password and a second factor. For a team, AWS recommends IAM Identity Center, which gives people one sign-in and temporary credentials for every account.",
  },
  {
    label: "I use the CLI on my laptop",
    use: "Temporary credentials via IAM Identity Center",
    why: "Run `aws sso login` and the CLI receives short-lived keys. If you must use a long-term access key, give it few permissions, never commit it to Git, and rotate it.",
  },
  {
    label: "My app runs on EC2 or Lambda",
    use: "An IAM role",
    why: "Attach a role to the server or function. The SDK finds the temporary credentials on its own. Never paste access keys into code or environment files on AWS compute.",
  },
  {
    label: "GitHub Actions deploys for me",
    use: "A role assumed through OIDC",
    why: "GitHub proves its identity to AWS with a signed token and assumes a role for that one workflow run. No AWS secret is stored in GitHub at all.",
  },
  {
    label: "A program outside AWS, with no other option",
    use: "An access key, scoped tight",
    why: "This is the remaining case for long-term keys. Create a dedicated user with only the permissions the program needs, keep the secret in a secrets manager, and rotate it on a schedule.",
  },
] as const;

export function CredentialPicker() {
  const [selected, setSelected] = useState(2);
  const s = SITUATIONS[selected];
  return (
    <>
      <div className="flex flex-wrap gap-2">
        {SITUATIONS.map((sit, i) => (
          <button
            key={sit.label}
            type="button"
            aria-pressed={i === selected}
            onClick={() => setSelected(i)}
            className={`choice rounded-full px-3.5 py-1.5 text-[15px] ${i === selected ? "font-semibold" : ""}`}
          >
            {sit.label}
          </button>
        ))}
      </div>
      <div className="grid min-h-[5.5em] content-start gap-2">
        <p>
          <b>Use: {s.use}.</b>
        </p>
        <p>
          <Rich text={s.why} />
        </p>
      </div>
    </>
  );
}
