export interface Version {
  id: string;
  kind: "object" | "delete-marker";
}

export interface StoredObject {
  versioning: boolean;
  /** Newest first. */
  versions: Version[];
  uploads: number;
}

export function emptyObject(versioning: boolean): StoredObject {
  return { versioning, versions: [], uploads: 0 };
}

/** Upload to the same key again. */
export function put(object: StoredObject): StoredObject {
  const uploads = object.uploads + 1;
  const version: Version = { id: `v${uploads}`, kind: "object" };
  return {
    ...object,
    uploads,
    versions: object.versioning ? [version, ...object.versions] : [version],
  };
}

/** A plain delete request, with no version ID. */
export function remove(object: StoredObject): StoredObject {
  if (!object.versioning) return { ...object, versions: [] };
  const marker: Version = {
    id: `marker-${object.versions.length + 1}`,
    kind: "delete-marker",
  };
  return { ...object, versions: [marker, ...object.versions] };
}

/** Delete the delete marker itself, which brings the previous version back. */
export function undelete(object: StoredObject): StoredObject {
  if (object.versions[0]?.kind !== "delete-marker") return object;
  return { ...object, versions: object.versions.slice(1) };
}

/** What a plain GET returns: the newest version, unless it is a delete marker. */
export function current(object: StoredObject): Version | null {
  const top = object.versions[0];
  return top?.kind === "object" ? top : null;
}
