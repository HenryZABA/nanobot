import { Plus, Bot, Sun, Moon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Session } from "@/lib/types";
import { SessionItem } from "./SessionItem";

interface SidebarProps {
  sessions: Session[];
  activeId: string | null;
  onNew: () => void;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  className?: string;
}

export function Sidebar({
  sessions,
  activeId,
  onNew,
  onSelect,
  onDelete,
  theme,
  onToggleTheme,
  className,
}: SidebarProps) {
  return (
    <div
      className={cn(
        "flex h-full flex-col bg-[hsl(var(--sidebar-bg))] border-r border-[hsl(var(--sidebar-border))]",
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-[hsl(var(--sidebar-border))] px-4 py-3.5">
        <div
          className="flex h-8 w-8 items-center justify-center rounded-lg"
          style={{ background: "var(--gradient-primary)" }}
        >
          <Bot className="h-4 w-4 text-primary-foreground" />
        </div>
        <span className="text-sm font-semibold text-foreground">nanobot</span>
      </div>

      {/* New chat button */}
      <div className="px-3 py-3">
        <button
          onClick={onNew}
          className={cn(
            "flex w-full items-center gap-2 rounded-lg border border-border px-3 py-2.5 text-sm",
            "text-foreground transition-colors hover:bg-muted",
          )}
        >
          <Plus className="h-4 w-4" />
          <span>新对话</span>
        </button>
      </div>

      {/* Session list */}
      <div className="flex-1 overflow-y-auto px-3 pb-3">
        <div className="space-y-0.5">
          {sessions.map((session) => (
            <SessionItem
              key={session.id}
              session={session}
              isActive={session.id === activeId}
              onSelect={() => onSelect(session.id)}
              onDelete={() => onDelete(session.id)}
            />
          ))}
        </div>
        {sessions.length === 0 && (
          <p className="px-3 py-8 text-center text-xs text-muted-foreground">
            暂无对话记录
          </p>
        )}
      </div>

      {/* Theme toggle */}
      <div className="border-t border-[hsl(var(--sidebar-border))] px-3 py-3">
        <button
          onClick={onToggleTheme}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          {theme === "dark" ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
          <span>{theme === "dark" ? "浅色模式" : "深色模式"}</span>
        </button>
      </div>
    </div>
  );
}
