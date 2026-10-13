const KEY = "teamflow-last-workspace";

// slug of the workspace the user opened last
export function getLastWorkspaceSlug(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function setLastWorkspaceSlug(slug: string) {
  try {
    localStorage.setItem(KEY, slug);
  } catch {
    // storage blocked, ignore
  }
}