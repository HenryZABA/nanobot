import { useState, useRef, useCallback } from "react";
import { fetchEventSource } from "@microsoft/fetch-event-source";
import type { Message } from "@/lib/types";
import { DEFAULT_MODEL, getUserErrorMessage, SYSTEM_PROMPT } from "@/lib/constants";

const SUPABASE_URL = "https://spb-t4niwa4r7fk0q6i9.supabase.opentrust.net";
const SUPABASE_ANON_KEY = "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJyb2xlIjoiYW5vbiIsInJlZiI6InNwYi10NG5pd2E0cjdmazBxNmk5IiwiaXNzIjoic3VwYWJhc2UiLCJpYXQiOjE3NzUzNzk3MTcsImV4cCI6MjA5MDk1NTcxN30.mdRnRqdA_Idt5pTYlxTBiG9x_Z1XznqezpBYXc4DTHE";

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function useChat(
  initialMessages: Message[],
  onMessagesChange: (messages: Message[]) => void,
) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesRef = useRef<Message[]>(initialMessages);

  // Sync ref with external messages
  messagesRef.current = initialMessages;

  const sendMessage = useCallback(
    async (content: string) => {
      const ctrl = new AbortController();
      abortControllerRef.current = ctrl;

      const userMessage: Message = {
        id: generateId(),
        role: "user",
        content,
        timestamp: Date.now(),
      };

      const assistantMessage: Message = {
        id: generateId(),
        role: "assistant",
        content: "",
        thinking: "",
        isStreaming: true,
        timestamp: Date.now(),
      };

      const prevMessages = messagesRef.current;
      const newMessages = [...prevMessages, userMessage, assistantMessage];
      messagesRef.current = newMessages;
      onMessagesChange(newMessages);
      setIsLoading(true);
      setError(null);

      const blocks = new Map<number, { type: string; content: string }>();

      // Build API messages with system prompt
      const apiMessages = [
        { role: "user" as const, content: SYSTEM_PROMPT },
        { role: "assistant" as const, content: "Understood. I am nanobot, ready to help." },
        ...prevMessages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
        { role: "user" as const, content },
      ];

      try {
        await fetchEventSource(
          `${SUPABASE_URL}/functions/v1/ai-chat-9147b5c8055c`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
            },
            body: JSON.stringify({
              messages: apiMessages,
              model: DEFAULT_MODEL,
            }),
            signal: ctrl.signal,

            async onopen(response) {
              const contentType = response.headers.get("content-type");
              if (!response.ok) {
                if (contentType?.includes("text/event-stream")) {
                  const text = await response.text();
                  const dataMatch = text.match(/data: (.+)/);
                  if (dataMatch) {
                    try {
                      const errorData = JSON.parse(dataMatch[1]);
                      if (errorData.type === "error" && errorData.error?.message) {
                        throw new Error(errorData.error.message);
                      }
                    } catch (parseError) {
                      if (
                        parseError instanceof Error &&
                        !parseError.message.includes("Unexpected token")
                      ) {
                        throw parseError;
                      }
                    }
                  }
                }
                if (contentType?.includes("application/json")) {
                  const errorData = await response.json();
                  throw new Error(
                    errorData.error?.message ||
                      errorData.error ||
                      `Request failed: ${response.status}`,
                  );
                }
                throw new Error(`Request failed: ${response.status}`);
              }
              if (!contentType?.includes("text/event-stream")) {
                throw new Error(`Expected text/event-stream, got: ${contentType}`);
              }
            },

            onmessage(event) {
              if (!event.data) return;
              const data = JSON.parse(event.data);

              if (data.type === "error") {
                const errorMsg = getUserErrorMessage(
                  data.error?.type || "api_error",
                  data.error?.message || "",
                );
                setError(errorMsg);
                // Remove the empty assistant message
                const rollback = messagesRef.current.slice(0, -1);
                messagesRef.current = rollback;
                onMessagesChange(rollback);
                setIsLoading(false);
                return;
              }

              switch (data.type) {
                case "content_block_start":
                  blocks.set(data.index, {
                    type: data.content_block.type,
                    content: "",
                  });
                  break;
                case "content_block_delta": {
                  const block = blocks.get(data.index);
                  if (block?.type === "thinking") {
                    block.content += data.delta.thinking || "";
                    updateAssistant({ thinking: block.content });
                  } else if (block?.type === "text") {
                    block.content += data.delta.text || "";
                    updateAssistant({ content: block.content });
                  }
                  break;
                }
                case "message_stop":
                  updateAssistant({ isStreaming: false });
                  break;
              }
            },

            onerror(err) {
              throw err;
            },
          },
        );
      } catch (err: unknown) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message || "发送消息失败");
        }
      } finally {
        setIsLoading(false);
      }

      function updateAssistant(updates: Partial<Message>) {
        const current = messagesRef.current;
        const updated = [...current];
        const last = updated[updated.length - 1];
        if (last?.role === "assistant") {
          updated[updated.length - 1] = { ...last, ...updates };
          messagesRef.current = updated;
          onMessagesChange(updated);
        }
      }
    },
    [onMessagesChange],
  );

  const cancel = useCallback(() => {
    abortControllerRef.current?.abort();
    setIsLoading(false);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return { isLoading, error, sendMessage, cancel, clearError };
}
