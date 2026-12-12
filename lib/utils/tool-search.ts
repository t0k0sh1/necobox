import type { ToolDefinition } from "@/lib/tools";

/** 全角英数字を半角にし、小文字・前後空白なしに揃える */
function normalize(text: string): string {
  return text.normalize("NFKC").toLowerCase().trim();
}

/**
 * ツールが検索語に一致するかを判定する。
 * 表示名に加えてツール ID でも照合するので、日本語表示でも英語で探せる。
 */
export function matchesToolQuery(
  tool: ToolDefinition,
  label: string,
  query: string
): boolean {
  const q = normalize(query);
  if (q === "") return true;
  return normalize(label).includes(q) || normalize(tool.id).includes(q);
}
