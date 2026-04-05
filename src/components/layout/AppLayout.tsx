import { useState } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Sidebar } from "@/components/sidebar/Sidebar";
import type { Session } from "@/lib/types";

interface AppLayoutProps {
  sessions: Session[];
  activeId: string | null;
  onNewSession: () => void;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  children: React.ReactNode;
}

export function AppLayout({
  sessions,
  activeId,
  onNewSession,
  onSelectSession,
  onDeleteSession,
  theme,
  onToggleTheme,
  children,
}: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-background/80 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 transition-transform duration-300 md:relative md:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <Sidebar
          sessions={sessions}
          activeId={activeId}
          onNew={() => {
            onNewSession();
            setSidebarOpen(false);
          }}
          onSelect={(id) => {
            onSelectSession(id);
            setSidebarOpen(false);
          }}
          onDelete={onDeleteSession}
          theme={theme}
          onToggleTheme={onToggleTheme}
          className="h-full w-64"
        />
      </div>

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile header */}
        <div className="flex items-center border-b border-border px-4 py-2.5 md:hidden">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="rounded-lg p-2 text-foreground transition-colors hover:bg-muted"
          >
            {sidebarOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
          <span className="ml-2 text-sm font-medium text-foreground">
            nanobot
          </span>
        </div>

        <main className="flex-1 overflow-hidden">{children}</main>
      </div>
    </div>
  );
}
