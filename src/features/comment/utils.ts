import type { CommentThread, TaskComment } from "@/features/comment/types";

export interface Mention {
  userId: string;
  name: string;
}

const TOKEN = /@\[([^\]]+)\]\(([0-9a-f-]{36})\)/gi;

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// brackets would break the token
export const mentionName = (name: string) => name.replace(/[[\]]/g, "");

// "@Ann Lee" in the box becomes "@[Ann Lee](id)" on the server
export function toStored(text: string, mentions: Mention[]): string {
  if (mentions.length === 0) return text;
  const idByName = new Map(mentions.map((m) => [m.name, m.userId]));
  // longest first, so "@Ann Lee" is not read as "@Ann"
  const names = [...idByName.keys()].sort((a, b) => b.length - a.length).map(escapeRegExp);
  return text.replace(
    new RegExp(`@(${names.join("|")})(?![\\p{L}\\p{N}])`, "gu"),
    (_match, name: string) => `@[${name}](${idByName.get(name)})`
  );
}

// the reverse, used when editing
export function fromStored(content: string): { text: string; mentions: Mention[] } {
  const mentions: Mention[] = [];
  const text = content.replace(TOKEN, (_match, name: string, userId: string) => {
    mentions.push({ name, userId });
    return `@${name}`;
  });
  return { text, mentions };
}

// newest thread first, replies oldest first
export function toThreads(comments: TaskComment[]): CommentThread[] {
  const threads = new Map<string, CommentThread>();
  for (const root of comments) {
    if (!root.parentCommentId) threads.set(root.commentId, { root, replies: [] });
  }
  for (const reply of comments) {
    if (reply.parentCommentId) threads.get(reply.parentCommentId)?.replies.push(reply);
  }
  return [...threads.values()].reverse();
}
