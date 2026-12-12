import { matchesToolQuery } from "@/lib/utils/tool-search";
import type { ToolDefinition } from "@/lib/tools";

const jwt: ToolDefinition = {
  id: "jwt-decoder",
  path: "/jwt-decoder",
  icon: "Key",
  category: "encoding",
  i18nKey: "jwtDecoder",
};

describe("matchesToolQuery", () => {
  it("空のクエリはすべてに一致する", () => {
    expect(matchesToolQuery(jwt, "JWTデコーダー", "")).toBe(true);
    expect(matchesToolQuery(jwt, "JWTデコーダー", "   ")).toBe(true);
  });

  it("表示名に部分一致する", () => {
    expect(matchesToolQuery(jwt, "JWTデコーダー", "デコード")).toBe(false);
    expect(matchesToolQuery(jwt, "JWTデコーダー", "デコーダ")).toBe(true);
  });

  it("大文字小文字を区別しない", () => {
    expect(matchesToolQuery(jwt, "JWT Decoder", "jwt")).toBe(true);
    expect(matchesToolQuery(jwt, "JWT Decoder", "DECODER")).toBe(true);
  });

  it("全角英数字を半角として扱う", () => {
    expect(matchesToolQuery(jwt, "JWT Decoder", "ＪＷＴ")).toBe(true);
  });

  it("ツールIDにも一致する（表示言語に依存せず英語で探せる）", () => {
    expect(matchesToolQuery(jwt, "JWTデコーダー", "decoder")).toBe(true);
  });

  it("どこにも一致しなければ false", () => {
    expect(matchesToolQuery(jwt, "JWT Decoder", "uuid")).toBe(false);
  });
});
