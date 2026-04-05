import { useState, useEffect } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";
import type { Message } from "@/lib/types";
import { StreamingIndicator } from "./StreamingIndicator";

interface MessageBubbleProps {
  message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const [showThinking, setShowThinking] = useState(true);
  const isUser = message.role === "user";

  // Auto-collapse thinking when content starts
  useEffect(() => {
    if (message.content && message.thinking) {
      setShowThinking(false);
    }
  }, [message.content, message.thinking]);

  const isWaiting =
    message.isStreaming && !message.thinking && !message.content;

  return (
    <div
      className={cn(
        "flex w-full gap-3 px-4 py-5 md:px-6",
        isUser
          ? "bg-[hsl(var(--chat-user-bg))]"
          : "bg-[hsl(var(--chat-assistant-bg))]",
      )}
    >
      {/* Avatar */}
      <div
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold",
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-gradient-to-br from-[hsl(var(--primary))] to-[hsl(var(--primary-glow))] text-primary-foreground",
        )}
      >
        {isUser ? "U" : "nb"}
      </div>

      <div className="min-w-0 flex-1 space-y-2">
        {/* Role label */}
        <p className="text-xs font-medium text-muted-foreground">
          {isUser ? "你" : "nanobot"}
        </p>

        {/* Waiting state */}
        {isWaiting && <StreamingIndicator />}

        {/* Thinking section */}
        {message.thinking && (
          <div className="space-y-1">
            <button
              onClick={() => setShowThinking(!showThinking)}
              className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              {showThinking ? (
                <ChevronDown className="h-3 w-3" />
              ) : (
                <ChevronRight className="h-3 w-3" />
              )}
              <span className="font-medium">思考过程</span>
            </button>

            {showThinking && (
              <div className="rounded-lg border border-border/50 bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
                <div className="whitespace-pre-wrap">{message.thinking}</div>
                {message.isStreaming && !message.content && (
                  <span className="ml-0.5 inline-block h-3.5 w-1 animate-blink bg-muted-foreground" />
                )}
              </div>
            )}
          </div>
        )}

        {/* Main content */}
        {message.content && (
          <div className="prose prose-sm max-w-none dark:prose-invert prose-p:leading-relaxed prose-pre:bg-muted prose-pre:border prose-pre:border-border/50 prose-code:text-accent-foreground prose-code:before:content-none prose-code:after:content-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content}
            </ReactMarkdown>
            {message.isStreaming && (
              <span className="ml-0.5 inline-block h-4 w-1.5 animate-blink bg-foreground" />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
