export type DiffToken = {
  kind: "same" | "added" | "removed";
  word: string;
};

function words(text: string) {
  const trimmed = text.trim();
  if (!trimmed) return [];
  return trimmed.split(/\s+/);
}

function wordKey(word: string) {
  return word.toLowerCase().replace(/[^a-z0-9']/g, "");
}

/** Word-level diff. Added words are new in `to`. Removed words were only in `from`. */
export function wordDiff(from: string, to: string): DiffToken[] {
  const a = words(from);
  const b = words(to);
  const n = a.length;
  const m = b.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));

  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      const same = wordKey(a[i]) !== "" && wordKey(a[i]) === wordKey(b[j]);
      dp[i][j] = same ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const out: DiffToken[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (wordKey(a[i]) !== "" && wordKey(a[i]) === wordKey(b[j])) {
      out.push({ kind: "same", word: b[j] });
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      out.push({ kind: "removed", word: a[i] });
      i += 1;
    } else {
      out.push({ kind: "added", word: b[j] });
      j += 1;
    }
  }
  while (i < n) {
    out.push({ kind: "removed", word: a[i] });
    i += 1;
  }
  while (j < m) {
    out.push({ kind: "added", word: b[j] });
    j += 1;
  }

  const sameCount = out.filter((token) => token.kind === "same").length;
  const longer = Math.max(a.length, b.length);
  if (longer > 0 && sameCount / longer < 0.45) {
    return [
      ...a.map((word) => ({ kind: "removed" as const, word })),
      ...b.map((word) => ({ kind: "added" as const, word })),
    ];
  }
  return out;
}
