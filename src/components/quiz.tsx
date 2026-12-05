"use client";

import { useState } from "react";

export interface QuizQuestion {
  q: string;
  options: readonly string[];
  answer: number;
  why: string;
}

export function Quiz({ questions }: { questions: readonly QuizQuestion[] }) {
  const [answers, setAnswers] = useState<Readonly<Record<number, number>>>({});
  const correct = questions.filter((q, i) => answers[i] === q.answer).length;

  return (
    <>
      <div>
        {questions.map((q, i) => {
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
          {correct} / {questions.length} correct
        </b>
        <button type="button" className="btn" onClick={() => setAnswers({})}>
          Start over
        </button>
      </div>
    </>
  );
}
