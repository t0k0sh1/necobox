"use client";

import { TOOL_ICONS } from "@/components/tool-icons";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { useRouter } from "@/i18n/routing";
import { recordRecentToolUsage } from "@/lib/hooks/useRecentTools";
import {
  CATEGORY_COLOR_CLASSES,
  TOOL_CATEGORIES,
  TOOLS,
  type ToolDefinition,
} from "@/lib/tools";
import { matchesToolQuery } from "@/lib/utils/tool-search";
import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";

/** Mac 系かどうか（ショートカット表記の出し分け用）。SSR では false */
function useIsMac(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => /Mac|iPhone|iPad/.test(navigator.userAgent),
    () => false
  );
}

/**
 * ⌘K / Ctrl+K で開くツール検索。
 * 入力で絞り込み、↑↓ で選択、Enter かクリックでツールに移動する。
 */
export function CommandPalette() {
  const tHome = useTranslations("home");
  const t = useTranslations("common");
  const router = useRouter();
  const isMac = useIsMac();
  const listboxId = useId();
  const listRef = useRef<HTMLUListElement>(null);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const labelOf = useCallback(
    (tool: ToolDefinition) =>
      tHome(tool.i18nKey as Parameters<typeof tHome>[0]),
    [tHome]
  );
  const results = TOOLS.filter((tool) =>
    matchesToolQuery(tool, labelOf(tool), query)
  );
  const active = Math.min(activeIndex, Math.max(results.length - 1, 0));

  const handleOpenChange = useCallback((next: boolean) => {
    setOpen(next);
    if (!next) {
      setQuery("");
      setActiveIndex(0);
    }
  }, []);

  // どの画面からでも ⌘K / Ctrl+K で開閉する
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
        setQuery("");
        setActiveIndex(0);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // 選択中の候補が見えるようにスクロールする
  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(
      `[data-index="${active}"]`
    );
    el?.scrollIntoView?.({ block: "nearest" });
  }, [active, open]);

  const go = (tool: ToolDefinition) => {
    recordRecentToolUsage(tool.id);
    handleOpenChange(false);
    router.push(tool.path);
  };

  const onInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // 日本語入力の変換中（確定の Enter を含む）はキー操作を横取りしない
    if (e.nativeEvent.isComposing) return;
    if (results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((active + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((active - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(results[active]);
    }
  };

  const optionId = (index: number) => `${listboxId}-option-${index}`;

  return (
    <>
      <button
        type="button"
        onClick={() => handleOpenChange(true)}
        aria-label={`${t("searchTools")} (${isMac ? "⌘K" : "Ctrl+K"})`}
        className="flex h-9 items-center gap-2 rounded-lg border bg-card px-2.5 text-sm text-muted-foreground shadow-xs transition-colors hover:bg-accent hover:text-accent-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:w-56 sm:px-3"
      >
        <Search aria-hidden="true" className="size-4 shrink-0" />
        <span className="hidden flex-1 text-left sm:inline">
          {t("searchTools")}
        </span>
        <kbd className="hidden rounded border bg-muted px-1.5 font-mono text-[11px] sm:inline">
          {isMac ? "⌘K" : "Ctrl K"}
        </kbd>
      </button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent
          showCloseButton={false}
          className="top-[15%] translate-y-0 gap-0 overflow-hidden rounded-2xl bg-popover p-0 text-popover-foreground sm:max-w-xl"
        >
          <DialogTitle className="sr-only">{t("commandPaletteTitle")}</DialogTitle>
          <DialogDescription className="sr-only">
            {t("commandPaletteDescription")}
          </DialogDescription>
          <div className="flex items-center gap-3 border-b px-4">
            <Search aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
            <input
              role="combobox"
              aria-expanded="true"
              aria-controls={listboxId}
              aria-autocomplete="list"
              aria-activedescendant={
                results.length > 0 ? optionId(active) : undefined
              }
              aria-label={t("searchTools")}
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={onInputKeyDown}
              placeholder={t("commandPalettePlaceholder")}
              className="h-14 w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
            />
          </div>
          {results.length > 0 ? (
            <ul
              ref={listRef}
              id={listboxId}
              role="listbox"
              aria-label={t("searchTools")}
              className="max-h-[min(24rem,60vh)] overflow-y-auto p-2"
            >
              {results.map((tool, index) => {
                const Icon = TOOL_ICONS[tool.icon];
                const selected = index === active;
                return (
                  <li
                    key={tool.id}
                    id={optionId(index)}
                    role="option"
                    aria-selected={selected}
                    data-index={index}
                    onMouseMove={() => setActiveIndex(index)}
                    onClick={() => go(tool)}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 ${
                      selected ? "bg-accent text-accent-foreground" : ""
                    }`}
                  >
                    <span
                      className={`grid size-8 shrink-0 place-items-center rounded-[10px] ${CATEGORY_COLOR_CLASSES[tool.category].iconTile}`}
                    >
                      <Icon className="size-4" />
                    </span>
                    <span className="flex-1 text-sm font-medium">
                      {labelOf(tool)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {tHome(
                        TOOL_CATEGORIES[tool.category].i18nKey as Parameters<
                          typeof tHome
                        >[0]
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="px-4 py-10 text-center text-sm text-muted-foreground">
              {t("commandPaletteNoResults")}
            </p>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
