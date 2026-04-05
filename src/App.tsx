import { useCallback } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { useSessions } from "@/hooks/useSessions";
import { useChat } from "@/hooks/useChat";
import { useTheme } from "@/hooks/useTheme";
import type { Message } from "@/lib/types";

// nanobot AI Chat Assistant
export default function App() {
  const { theme, toggleTheme } = useTheme();

  const {
    sessions,
    activeSession,
    activeId,
    createSession,
    switchSession,
    updateSession,
    deleteSession,
  } = useSessions();

  const handleMessagesChange = useCallback(
    (messages: Message[]) => {
      if (!activeId) return;
      const firstUserMsg = messages.find((m) => m.role === "user");
      const title = firstUserMsg
        ? firstUserMsg.content.slice(0, 30) + (firstUserMsg.content.length > 30 ? "..." : "")
        : "新对话";
      updateSession(activeId, { messages, title });
    },
    [activeId, updateSession],
  );

  const { isLoading, error, sendMessage, cancel, clearError } = useChat(
    activeSession?.messages ?? [],
    handleMessagesChange,
  );

  const handleSend = useCallback(
    (content: string) => {
      if (!activeId) {
        createSession();
      }
      sendMessage(content);
    },
    [activeId, createSession, sendMessage],
  );

  return (
    <AppLayout
      sessions={sessions}
      activeId={activeId}
      onNewSession={createSession}
      onSelectSession={switchSession}
      onDeleteSession={deleteSession}
      theme={theme}
      onToggleTheme={toggleTheme}
    >
      <ChatWindow
        messages={activeSession?.messages ?? []}
        isLoading={isLoading}
        error={error}
        onSend={handleSend}
        onCancel={cancel}
        onClearError={clearError}
      />
    </AppLayout>
  );
}
