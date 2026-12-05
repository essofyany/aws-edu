export interface Repository {
  /** With tag immutability on, an existing tag can never point somewhere else. */
  immutable: boolean;
  /** tag → image digest */
  tags: Record<string, string>;
  /** Digests in the order they arrived. */
  images: string[];
}

export function newRepository(immutable: boolean): Repository {
  return { immutable, tags: {}, images: [] };
}

export function pushImage(
  repo: Repository,
  tag: string,
  digest: string,
): { repo: Repository; error: string | null } {
  const existing = repo.tags[tag];
  if (repo.immutable && existing && existing !== digest) {
    return {
      repo,
      error: `ImageTagAlreadyExistsException: the tag "${tag}" already exists and cannot be overwritten`,
    };
  }
  return {
    repo: {
      ...repo,
      tags: { ...repo.tags, [tag]: digest },
      images: repo.images.includes(digest)
        ? repo.images
        : [...repo.images, digest],
    },
    error: null,
  };
}

/** Images that no tag points to any more. They still take up, and cost, storage. */
export function untaggedImages(repo: Repository): string[] {
  const tagged = new Set(Object.values(repo.tags));
  return repo.images.filter((digest) => !tagged.has(digest));
}

export function tagsOf(repo: Repository, digest: string): string[] {
  return Object.keys(repo.tags).filter((tag) => repo.tags[tag] === digest);
}
