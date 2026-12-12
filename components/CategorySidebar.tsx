"use client";

import { cn } from "@/lib/utils";
import { ServiceCategory } from "@/lib/utils/service-status";
import { useTranslations } from "next-intl";

interface CategorySidebarProps {
  categories: { category: ServiceCategory; count: number }[];
  selected: ServiceCategory | "all";
  totalCount: number;
  onSelect: (category: ServiceCategory | "all") => void;
}

export function CategorySidebar({
  categories,
  selected,
  totalCount,
  onSelect,
}: CategorySidebarProps) {
  const t = useTranslations("serviceStatus");

  return (
    <aside className="hidden md:flex w-56 flex-shrink-0 flex-col gap-1 border-r border-border pr-4 overflow-y-auto">
      <button
        type="button"
        onClick={() => onSelect("all")}
        className={cn(
          "flex items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors text-left",
          selected === "all"
            ? "bg-muted text-foreground"
            : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
        )}
      >
        <span>{t("categories.all")}</span>
        <span className="text-xs text-muted-foreground tabular-nums">
          {totalCount}
        </span>
      </button>
      {categories.map(({ category, count }) => (
        <button
          type="button"
          key={category}
          onClick={() => onSelect(category)}
          className={cn(
            "flex items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors text-left",
            selected === category
              ? "bg-muted text-foreground"
              : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
          )}
        >
          <span>{t(`categories.${category}`)}</span>
          <span className="text-xs text-muted-foreground tabular-nums">
            {count}
          </span>
        </button>
      ))}
    </aside>
  );
}
