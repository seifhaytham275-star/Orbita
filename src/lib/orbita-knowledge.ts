/**
 * Read-only, on-demand knowledge retrieval for the public ORBITA repository.
 * The tree covers the full repository; only relevant text files are fetched per question.
 * Never fetch environment files, secrets, generated output, or binary assets.
 */
const OWNER = "seifhaytham275-star";
const REPO = "Orbita";
const BRANCH = "main";
const MAX_FILES = 5;
const MAX_FILE_CHARS = 7_000;
const MAX_TOTAL_CHARS = 22_000;

type TreeEntry = { path: string; type: string; size?: number };
type TreeResponse = { tree?: TreeEntry[]; truncated?: boolean };

const CACHE_TTL = 5 * 60 * 1000;
let treeCache: { expiresAt: number; entries: TreeEntry[] } | null = null;

function isSafeTextFile(path: string, size = 0): boolean {
  if (!size || size > 150_000) return false;
  if (/(^|\/)(\.env|\.git|node_modules|\.next|dist|build|coverage|vendor)(\/|$)/i.test(path)) return false;
  if (/(secret|credential|private[-_]?key|service[-_]?role|\.pem$|\.key$)/i.test(path)) return false;
  return /\.(md|mdx|txt|ts|tsx|js|jsx|sql|json|yml|yaml|toml|css)$/i.test(path);
}

function scorePath(path: string, query: string): number {
  const p = path.toLowerCase();
  const words = query.toLowerCase().split(/[^\p{L}\p{N}_-]+/u).filter(w => w.length > 2);
  let score = p === "readme.md" ? 12 : 0;
  if (/^docs?\//.test(p)) score += 8;
  if (/supabase\/migrations\//.test(p)) score += 4;
  if (/src\/app\/api\//.test(p)) score += 5;
  if (/src\/lib\//.test(p)) score += 4;
  if (/agents?|astro|chat|subscription|plan|billing|auth|database|schema|feature|setting|integration/.test(p)) score += 6;
  for (const word of words) if (p.includes(word)) score += 5;
  return score;
}

async function getTree(): Promise<TreeEntry[]> {
  if (treeCache && treeCache.expiresAt > Date.now()) return treeCache.entries;
  const response = await fetch(
    `https://api.github.com/repos/${OWNER}/${REPO}/git/trees/${BRANCH}?recursive=1`,
    { headers: { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" }, signal: AbortSignal.timeout(5000), cache: "no-store" }
  );
  if (!response.ok) throw new Error(`GitHub repository index unavailable (${response.status})`);
  const payload = await response.json() as TreeResponse;
  const entries = (payload.tree || []).filter(item => item.type === "blob" && isSafeTextFile(item.path, item.size));
  treeCache = { entries, expiresAt: Date.now() + CACHE_TTL };
  return entries;
}

export async function retrieveOrbitaKnowledge(query: string): Promise<{ context: string; files: string[]; truncated: boolean }> {
  try {
    const tree = await getTree();
    const selected = tree
      .map(entry => ({ entry, score: scorePath(entry.path, query) }))
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, MAX_FILES);

    const fetched = await Promise.all(selected.map(async ({ entry }) => {
      const url = `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}/${entry.path.split("/").map(encodeURIComponent).join("/")}`;
      const response = await fetch(url, { signal: AbortSignal.timeout(5000), cache: "no-store" });
      if (!response.ok) return null;
      const text = (await response.text()).slice(0, MAX_FILE_CHARS);
      return { path: entry.path, text };
    }));

    let total = 0;
    const parts: string[] = [];
    const files: string[] = [];
    for (const item of fetched) {
      if (!item) continue;
      const remaining = MAX_TOTAL_CHARS - total;
      if (remaining <= 0) break;
      const excerpt = item.text.slice(0, remaining);
      parts.push(`--- SOURCE FILE: ${item.path} ---\n${excerpt}`);
      files.push(item.path);
      total += excerpt.length;
    }
    return {
      context: parts.join("\n\n"),
      files,
      truncated: Boolean((await Promise.resolve(false))) || total >= MAX_TOTAL_CHARS
    };
  } catch (error) {
    console.error("[Orbita knowledge] Retrieval failed", error instanceof Error ? error.message : "unknown");
    return { context: "", files: [], truncated: false };
  }
}
