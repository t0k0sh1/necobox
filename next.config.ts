import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';
import optimizeLocales from "@react-aria/optimize-locales-plugin";

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

// React Aria の翻訳文言を、サイトが対応するロケール（en / ja）の分だけに絞る
const reactAriaLocales = optimizeLocales.turbopack({
  locales: ["en-US", "ja-JP"],
});

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      ...reactAriaLocales.rules,
    },
  },
  // next dev による AGENTS.md の自動生成を無効化
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default withNextIntl(nextConfig);
