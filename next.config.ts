import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const nextConfig: NextConfig = {
  // next dev による AGENTS.md の自動生成を無効化
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default withNextIntl(nextConfig);
