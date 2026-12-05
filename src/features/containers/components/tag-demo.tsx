"use client";

import { useState } from "react";
import { Chip, Note } from "@/components/ui";
import { newRepository, pushImage, type Repository, tagsOf } from "../lib/ecr";

const DIGESTS = [
  "a1f3",
  "b7c2",
  "c94e",
  "d05a",
  "e6b1",
  "f28d",
  "0a7f",
  "19ce",
].map((d) => `sha256:${d}…`);

function seed(immutable: boolean): Repository {
  const first = pushImage(newRepository(immutable), "1.4.2", DIGESTS[0]).repo;
  return pushImage(first, "latest", DIGESTS[0]).repo;
}

export function TagDemo() {
  const [repo, setRepo] = useState<Repository>(() => seed(false));
  const [builds, setBuilds] = useState(1);
  const [message, setMessage] = useState(
    "One image so far. Both tags point at it. Push a new build under each kind of tag.",
  );

  function push(tag: string) {
    const digest = DIGESTS[builds % DIGESTS.length];
    const result = pushImage(repo, tag, digest);
    setBuilds(builds + 1);
    if (result.error) {
      setMessage(`Rejected. ${result.error}.`);
      return;
    }
    setRepo(result.repo);
    setMessage(
      tag === "latest"
        ? `Pushed. The tag latest now points at ${digest}. Anything that asks for latest gets different code than a minute ago.`
        : `Pushed as ${tag}. A new tag for a new image, and nothing that already runs is affected.`,
    );
  }

  const nextVersion = `1.4.${2 + Object.keys(repo.tags).filter((t) => t !== "latest").length}`;

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
        <label className="flex items-center gap-2 text-[15px] font-semibold">
          <input
            type="checkbox"
            id="tag-immutable"
            className="size-[18px]"
            checked={repo.immutable}
            onChange={() => setRepo({ ...repo, immutable: !repo.immutable })}
          />
          Tag immutability
        </label>
        <button type="button" className="btn" onClick={() => push("latest")}>
          Push a new build as latest
        </button>
        <button type="button" className="btn" onClick={() => push(nextVersion)}>
          Push a new build as {nextVersion}
        </button>
      </div>
      <div className="overflow-x-auto">
        <table
          className="w-full min-w-[420px] border-collapse text-[15px]"
          data-testid="tag-table"
        >
          <thead>
            <tr className="text-left font-mono text-xs text-mute uppercase">
              <th className="border-b border-line px-2 py-1.5 font-semibold">
                Image digest
              </th>
              <th className="border-b border-line px-2 py-1.5 font-semibold">
                Tags pointing at it
              </th>
            </tr>
          </thead>
          <tbody>
            {[...repo.images].reverse().map((digest) => {
              const tags = tagsOf(repo, digest);
              return (
                <tr key={digest}>
                  <td className="border-b border-line px-2 py-1.5 font-mono text-[13.5px]">
                    {digest}
                  </td>
                  <td className="border-b border-line px-2 py-1.5">
                    <span className="flex flex-wrap gap-1.5">
                      {tags.length === 0 ? (
                        <Chip tone="deny">untagged</Chip>
                      ) : (
                        tags.map((t) => (
                          <Chip
                            key={t}
                            tone={t === "latest" ? "allow" : "neutral"}
                          >
                            {t}
                          </Chip>
                        ))
                      )}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Note>
        <span data-testid="tag-message" aria-live="polite">
          {message}
        </span>
      </Note>
    </>
  );
}
