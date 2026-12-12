"use client";

import { Link } from "@/i18n/routing";
import { useRecentTools } from "@/lib/hooks/useRecentTools";
import { useToolPins } from "@/lib/hooks/useToolPins";
import {
  CATEGORY_COLOR_CLASSES,
  CATEGORY_ORDER,
  getToolsByCategory,
  TOOL_CATEGORIES,
  TOOLS,
  type IconName,
  type ToolCategory,
  type ToolDefinition,
} from "@/lib/tools";
import {
  Activity,
  ArrowRightLeft,
  BookOpen,
  Braces,
  Cake,
  Calendar,
  CalendarClock,
  CheckSquare,
  ClipboardList,
  Clock,
  Code,
  Dices,
  Edit,
  FileCode,
  FileSpreadsheet,
  FileText,
  Fingerprint,
  GitCompare,
  Globe,
  Hash,
  Image,
  Key,
  Lightbulb,
  Link as LinkIcon,
  Lock,
  Map as MapIcon,
  Paintbrush,
  Palette,
  Pin,
  PinOff,
  Search,
  Shield,
  Sparkles,
  TextCursorInput,
  Timer,
  Type,
  Workflow,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useRef, useState } from "react";

// アイコン名からコンポーネントへのマッピング
const ICONS: Record<IconName, React.ComponentType<{ className?: string }>> = {
  Activity,
  ArrowRightLeft,
  BookOpen,
  Braces,
  Cake,
  Calendar,
  CalendarClock,
  CheckSquare,
  ClipboardList,
  Clock,
  Code,
  Dices,
  Edit,
  FileCode,
  FileSpreadsheet,
  FileText,
  Fingerprint,
  GitCompare,
  Globe,
  Hash,
  Image,
  Key,
  Lightbulb,
  Link: LinkIcon,
  Lock,
  Map: MapIcon,
  Paintbrush,
  Palette,
  Search,
  Shield,
  Sparkles,
  TextCursorInput,
  Timer,
  Type,
  Workflow,
};

// ツールID → ToolDefinition のルックアップ（TOOLS は静的なのでモジュールレベルで生成）
const TOOL_MAP = new Map(TOOLS.map((tool) => [tool.id, tool]));

interface ToolCardProps {
  tool: ToolDefinition;
  category: ToolCategory;
  t: ReturnType<typeof useTranslations<"home">>;
  isPinned: boolean;
  onTogglePin: (toolId: string) => void;
  onRecordUsage: (toolId: string) => void;
}

function ToolCard({
  tool,
  category,
  t,
  isPinned,
  onTogglePin,
  onRecordUsage,
}: ToolCardProps) {
  const Icon = ICONS[tool.icon];
  const colorClasses = CATEGORY_COLOR_CLASSES[category];

  return (
    <div className="relative group transition-transform duration-150 hover:-translate-y-0.5">
      <Link
        href={tool.path}
        className="block rounded-2xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        onClick={() => onRecordUsage(tool.id)}
      >
        <div className="flex items-center gap-3.5 rounded-2xl bg-card shadow-card pl-4 pr-10 py-3.5 transition-shadow duration-150 group-hover:shadow-card-hover dark:border dark:border-border">
          {Icon && (
            <span className={`grid size-9 shrink-0 place-items-center rounded-[11px] ${colorClasses.iconTile}`}>
              <Icon className="size-[18px]" />
            </span>
          )}
          <span className="text-sm font-medium text-card-foreground">
            {t(tool.i18nKey as Parameters<typeof t>[0])}
          </span>
        </div>
      </Link>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onTogglePin(tool.id);
        }}
        className={`absolute top-1/2 -translate-y-1/2 right-2 p-1 rounded-md transition-opacity ${
          isPinned
            ? "opacity-100 text-primary hover:text-primary/80"
            : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100 text-muted-foreground hover:text-foreground"
        }`}
        aria-label={
          isPinned
            ? t("unpinTool" as Parameters<typeof t>[0])
            : t("pinTool" as Parameters<typeof t>[0])
        }
      >
        {isPinned ? (
          <PinOff className="size-3.5" />
        ) : (
          <Pin className="size-3.5" />
        )}
      </button>
    </div>
  );
}

interface ToolChipProps {
  tool: ToolDefinition;
  t: ReturnType<typeof useTranslations<"home">>;
  onRecordUsage: (toolId: string) => void;
  onUnpin?: (toolId: string) => void;
  draggable?: boolean;
}

function ToolChip({ tool, t, onRecordUsage, onUnpin, draggable: isDraggable }: ToolChipProps) {
  const Icon = ICONS[tool.icon];

  return (
    <div className={`inline-flex items-center rounded-full bg-card shadow-card transition-shadow hover:shadow-card-hover dark:border dark:border-border ${
      isDraggable ? "cursor-grab active:cursor-grabbing" : ""
    }`}>
      <Link
        href={tool.path}
        className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        onClick={() => onRecordUsage(tool.id)}
      >
        {Icon && (
          <Icon className={`size-4 shrink-0 ${CATEGORY_COLOR_CLASSES[tool.category].icon}`} />
        )}
        <span className="font-medium text-card-foreground whitespace-nowrap">
          {t(tool.i18nKey as Parameters<typeof t>[0])}
        </span>
      </Link>
      {onUnpin && (
        <button
          type="button"
          onClick={() => onUnpin(tool.id)}
          className="pr-3 pl-0.5 py-2 text-muted-foreground hover:text-foreground transition-colors"
          aria-label={t("unpinTool" as Parameters<typeof t>[0])}
        >
          <PinOff className="size-3" />
        </button>
      )}
    </div>
  );
}

interface ToolSectionProps {
  category: ToolCategory;
  tools: ToolDefinition[];
  t: ReturnType<typeof useTranslations<"home">>;
  isPinned: (toolId: string) => boolean;
  onTogglePin: (toolId: string) => void;
  onRecordUsage: (toolId: string) => void;
}

function ToolSection({
  category,
  tools,
  t,
  isPinned,
  onTogglePin,
  onRecordUsage,
}: ToolSectionProps) {
  const categoryConfig = TOOL_CATEGORIES[category];

  if (tools.length === 0) {
    return null;
  }

  return (
    <section>
      <h2 className="text-[15px] font-bold text-foreground mb-3">
        {t(categoryConfig.i18nKey as Parameters<typeof t>[0])}
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {tools.map((tool) => (
          <ToolCard
            key={tool.id}
            tool={tool}
            category={category}
            t={t}
            isPinned={isPinned(tool.id)}
            onTogglePin={onTogglePin}
            onRecordUsage={onRecordUsage}
          />
        ))}
      </div>
    </section>
  );
}

interface PinnedSectionProps {
  toolIds: string[];
  t: ReturnType<typeof useTranslations<"home">>;
  onRecordUsage: (toolId: string) => void;
  onUnpin: (toolId: string) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
}

function PinnedSection({
  toolIds,
  t,
  onRecordUsage,
  onUnpin,
  onReorder,
}: PinnedSectionProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dropIndex, setDropIndex] = useState<number | null>(null);
  const dragNodeRef = useRef<HTMLDivElement | null>(null);

  const tools = toolIds
    .map((id) => TOOL_MAP.get(id))
    .filter((tool): tool is ToolDefinition => tool !== undefined);

  const handleDragStart = useCallback(
    (e: React.DragEvent<HTMLDivElement>, index: number) => {
      setDragIndex(index);
      dragNodeRef.current = e.currentTarget;
      e.dataTransfer.effectAllowed = "move";
      // ドラッグ開始直後に半透明にする
      requestAnimationFrame(() => {
        if (dragNodeRef.current) {
          dragNodeRef.current.style.opacity = "0.4";
        }
      });
    },
    []
  );

  const handleDragOver = useCallback(
    (e: React.DragEvent<HTMLDivElement>, index: number) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      if (dragIndex !== null && dragIndex !== index) {
        setDropIndex(index);
      }
    },
    [dragIndex]
  );

  const handleDragLeave = useCallback(() => {
    setDropIndex(null);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>, index: number) => {
      e.preventDefault();
      if (dragIndex !== null && dragIndex !== index) {
        onReorder(dragIndex, index);
      }
      setDragIndex(null);
      setDropIndex(null);
    },
    [dragIndex, onReorder]
  );

  const handleDragEnd = useCallback(() => {
    if (dragNodeRef.current) {
      dragNodeRef.current.style.opacity = "1";
    }
    setDragIndex(null);
    setDropIndex(null);
    dragNodeRef.current = null;
  }, []);

  if (tools.length === 0) return null;

  return (
    <section>
      <h2 className="text-[15px] font-bold text-foreground mb-3 flex items-center gap-2">
        <Pin className="size-4 text-muted-foreground" />
        {t("sectionPinned" as Parameters<typeof t>[0])}
      </h2>
      <div className="flex flex-wrap gap-2.5">
        {tools.map((tool, index) => (
          <div
            key={tool.id}
            draggable
            onDragStart={(e) => handleDragStart(e, index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, index)}
            onDragEnd={handleDragEnd}
            className={`transition-transform ${
              dropIndex === index && dragIndex !== index
                ? "scale-105 ring-2 ring-primary rounded-full"
                : ""
            }`}
          >
            <ToolChip
              tool={tool}
              t={t}
              onRecordUsage={onRecordUsage}
              onUnpin={onUnpin}
              draggable
            />
          </div>
        ))}
      </div>
    </section>
  );
}

interface RecentSectionProps {
  toolIds: string[];
  t: ReturnType<typeof useTranslations<"home">>;
  onRecordUsage: (toolId: string) => void;
}

function RecentSection({ toolIds, t, onRecordUsage }: RecentSectionProps) {
  if (toolIds.length === 0) return null;

  const tools = toolIds
    .map((id) => TOOL_MAP.get(id))
    .filter((tool): tool is ToolDefinition => tool !== undefined);

  if (tools.length === 0) return null;

  return (
    <section>
      <h2 className="text-[15px] font-bold text-foreground mb-3 flex items-center gap-2">
        <Clock className="size-4 text-muted-foreground" />
        {t("sectionRecent" as Parameters<typeof t>[0])}
      </h2>
      <div className="flex flex-wrap gap-2.5">
        {tools.map((tool) => (
          <ToolChip
            key={tool.id}
            tool={tool}
            t={t}
            onRecordUsage={onRecordUsage}
          />
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  const t = useTranslations("home");
  const toolsByCategory = getToolsByCategory();
  const {
    pinnedToolIds,
    isPinned,
    togglePin,
    reorderPins,
    isInitialized: pinsInitialized,
  } = useToolPins();
  const {
    recentToolIds,
    recordUsage,
    isInitialized: recentInitialized,
  } = useRecentTools();

  return (
    <div className="flex flex-1 items-start justify-center py-8 px-4">
      <div className="w-full max-w-6xl space-y-10">
        {/* ピン留め・最近使ったツール（コンパクトチップ） */}
        {pinsInitialized && (
          <PinnedSection
            toolIds={pinnedToolIds}
            t={t}
            onRecordUsage={recordUsage}
            onUnpin={togglePin}
            onReorder={reorderPins}
          />
        )}
        {recentInitialized && (
          <RecentSection
            toolIds={recentToolIds}
            t={t}
            onRecordUsage={recordUsage}
          />
        )}

        {/* カテゴリセクション */}
        {CATEGORY_ORDER.map((category) => (
          <ToolSection
            key={category}
            category={category}
            tools={toolsByCategory[category]}
            t={t}
            isPinned={isPinned}
            onTogglePin={togglePin}
            onRecordUsage={recordUsage}
          />
        ))}
      </div>
    </div>
  );
}
