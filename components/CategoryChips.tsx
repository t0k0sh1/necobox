"use client";

import { cn } from "@/lib/utils";
import { ServiceCategory } from "@/lib/utils/service-status";
import { useTranslations } from "next-intl";

interface CategoryChipsProps {
  categories: { category: ServiceCategory; count: number }[];
  selected: ServiceCategory | "all";
  totalCount: number;
  onSelect: (category: ServiceCategory | "all") => void;
}

export function CategoryChips({
  categories,
  selected,
  totalCount,
  onSelect,
}: CategoryChipsProps) {
  const t = useTranslations("serviceStatus");

  return (
    <div className="md:hidden flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
      <button
        type="button"
        onClick={() => onSelect("all")}
        className={cn(
          "flex-shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
          selected === "all"
            ? "bg-foreground text-background"
            : "bg-muted text-muted-foreground hover:bg-accent"
        )}
      >
        {t("categories.all")} ({totalCount})
      </button>
      {categories.map(({ category, count }) => (
        <button
          type="button"
          key={category}
          onClick={() => onSelect(category)}
          className={cn(
            "flex-shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
            selected === category
              ? "bg-foreground text-background"
              : "bg-muted text-muted-foreground hover:bg-accent"
          )}
        >
          {t(`categories.${category}`)} ({count})
        </button>
      ))}
    </div>
  );
}
