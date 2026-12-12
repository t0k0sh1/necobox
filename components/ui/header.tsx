"use client";

import { Link } from '@/i18n/routing';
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
            <span aria-hidden="true" className="grid size-8 place-items-center rounded-[10px] bg-primary text-primary-foreground">
              <svg viewBox="0 0 32 32" className="size-8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 21v-9l4 4 4-4 4 4v5" />
              </svg>
            </span>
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
