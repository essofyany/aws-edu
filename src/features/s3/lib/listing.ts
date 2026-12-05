export interface Listing {
  folders: string[];
  objects: string[];
}

/**
 * What S3 returns for a list request. Keys are flat strings; "folders" are
 * only the distinct pieces between the prefix and the next delimiter.
 */
export function listObjects(
  keys: readonly string[],
  prefix: string,
  delimiter = "/",
): Listing {
  const folders = new Set<string>();
  const objects: string[] = [];
  for (const key of keys) {
    if (!key.startsWith(prefix)) continue;
    const cut = key.indexOf(delimiter, prefix.length);
    if (cut === -1) objects.push(key);
    else folders.add(key.slice(0, cut + delimiter.length));
  }
  return { folders: [...folders].sort(), objects: objects.sort() };
}
