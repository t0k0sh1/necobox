"use client";

import { Link } from '@/i18n/routing';
import Image from "next/image";
import { useTranslations } from 'next-intl';
import { CommandPalette } from "@/components/CommandPalette";
import { ModeToggle } from "./mode-toggle";
import { LanguageToggle } from "./language-toggle";
import { ToolNavigationMenu } from "./tool-navigation-menu";

export function Header() {
  const t = useTranslations('common');

  return (
    <header className="w-full sticky top-0 z-50 bg-background/80 backdrop-blur-md">
      <div className="mx-auto max-w-[74rem] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ToolNavigationMenu />
          <Link href="/" className="flex items-center gap-2.5 text-lg font-bold tracking-tight hover:opacity-80 transition-opacity">
            {/* favicon と同じ「箱の中の猫」。名前はリンクの文字で伝わるので装飾扱い */}
            <Image
              src="/logo.png"
              alt=""
              width={32}
              height={32}
              priority
              className="size-8 rounded-full"
            />
            {t('siteName')}
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <CommandPalette />
          <LanguageToggle />
          <ModeToggle />
        </div>
      </div>
    </header>
  );
}
