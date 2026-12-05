"use client";

import { useState } from "react";

const QUESTIONS = [
  {
    q: "You create a new IAM user and attach nothing. What can it do?",
    options: [
      "Read-only access to everything",
      "Nothing at all",
      "Whatever the root user can do",
    ],
    answer: 1,
    why: "Every request starts denied. With no policy there is no Allow, so everything is an implicit deny.",
  },
  {
    q: "One policy allows s3:DeleteObject. Another denies it. What happens?",
    options: [
      "Allowed, because Allow came first",
      "It depends on which policy is newer",
      "Denied",
    ],
    answer: 2,
    why: "An explicit Deny beats any Allow. Order and age do not matter.",
  },
  {
    q: "Which of these can sign in or make requests?",
    options: ["A group", "A user", "A policy"],
    answer: 1,
    why: "Users and roles are identities. A group is only a container, and a policy is only a document.",
  },
  {
    q: "Your app on EC2 needs to read from S3. What do you give it?",
    options: [
      "An IAM role attached to the instance",
      "An access key in a config file",
      "The root password",
    ],
    answer: 0,
    why: "A role provides temporary credentials that refresh on their own, so no secret is stored on the server.",
  },
  {
    q: "How many times will AWS show you a secret access key?",
    options: [
      "Any time, in the console",
      "Once, when you create it",
      "Once a day",
    ],
    answer: 1,
    why: "It is shown only at creation. If it is lost, you create a new key.",
  },
  {
    q: "What does a permissions boundary do?",
    options: [
      "Grants extra permissions",
      "Sets the most an identity can ever be granted",
      "Replaces all other policies",
    ],
    answer: 1,
    why: "A boundary is a ceiling. The identity still needs an Allow from a normal policy, and the boundary must permit it too.",
  },
  {
    q: "In a role, which policy decides who may assume it?",
    options: [
      "The trust policy",
      "The permissions policy",
      "The bucket policy",
    ],
    answer: 0,
    why: "The trust policy names who may assume the role. The permissions policy says what the role can then do.",
  },
] as const;

export function Quiz() {
  const [answers, setAnswers] = useState<Readonly<Record<number, number>>>({});
  const correct = QUESTIONS.filter((q, i) => answers[i] === q.answer).length;

  return (
    <>
      <div>
        {QUESTIONS.map((q, i) => {
          const given = answers[i];
          const answered = given !== undefined;
          return (
            <div key={q.q} className="grid gap-2.5 border-b border-line py-4">
              <h4 className="text-lg font-bold">
                {i + 1}. {q.q}
              </h4>
              <div className="grid gap-1.5">
                {q.options.map((option, j) => {
                  const tone = !answered
                    ? "border-line bg-bg hover:border-accent"
                    : j === q.answer
                      ? "border-allow bg-allow-soft"
                      : j === given
                        ? "border-deny bg-deny-soft"
                        : "border-line bg-bg";
                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={answered}
                      onClick={() => setAnswers({ ...answers, [i]: j })}
                      className={`rounded-lg border-[1.5px] px-3 py-[9px] text-left text-[15.5px] enabled:cursor-pointer ${tone}`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
              {answered && (
                <p className="text-[15px] text-mute">
                  <b>{given === q.answer ? "Correct." : "Not this one."}</b>{" "}
                  {q.why}
                </p>
              )}
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <b
          data-testid="quiz-score"
          className="font-display text-[22px] font-extrabold"
        >
          {correct} / {QUESTIONS.length} correct
        </b>
        <button type="button" className="btn" onClick={() => setAnswers({})}>
          Start over
        </button>
      </div>
    </>
  );
}
