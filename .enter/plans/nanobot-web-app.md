# Plan: Build nanobot-style AI Chat Assistant Web App

## Context

The current project is a Python-based AI agent framework (nanobot-ai). The user wants to transform it into a React + TypeScript web application that runs on the Enter platform, replicating nanobot's core AI chat assistant experience using Enter Cloud's Edge Functions and LLM integration.

## What We're Building

A polished AI chat assistant web app inspired by nanobot's personality and features, including:

1. **Chat Interface** - Real-time streaming chat with the AI assistant
2. **Session Management** - Multiple conversation sessions with history
3. **Agent Identity** - nanobot's personality (helpful, friendly, concise)
4. **Streaming Responses** - Real-time token-by-token response display
5. **Markdown Rendering** - Rich message formatting with code blocks
6. **Responsive Design** - Works on desktop and mobile

## Architecture

```
src/
  components/
    chat/
      ChatWindow.tsx        -- Main chat container
      MessageBubble.tsx     -- Individual message rendering (markdown)
      MessageInput.tsx      -- Input bar with send button
      StreamingIndicator.tsx -- Typing/streaming animation
    sidebar/
      Sidebar.tsx           -- Session list + new chat button
      SessionItem.tsx       -- Individual session entry
    layout/
      AppLayout.tsx         -- Responsive layout wrapper
  hooks/
    useChat.ts              -- Core chat logic (send, stream, history)
    useSessions.ts          -- Session CRUD (localStorage-based)
  lib/
    api.ts                  -- Edge Function API calls
    types.ts                -- Shared TypeScript types
    constants.ts            -- System prompt, config constants
  App.tsx                   -- Root component
  index.css                 -- Design system tokens
```

## Key Implementation Details

### 1. Remove all Python files, replace with React/Vite/TypeScript project

- Delete all Python source (`nanobot/`, `tests/`, `bridge/`, `docs/`, etc.)
- Initialize fresh Enter project structure (package.json, tsconfig, vite config, tailwind config already exist as Enter scaffolding)

### 2. Enter Cloud (Supabase) Integration

- **Edge Function**: `chat` function that proxies to Enter's LLM API
- Uses `enter_llm_integration` skill for streaming LLM responses
- System prompt inspired by nanobot's SOUL.md + identity.md templates

### 3. Frontend State Management

- **Sessions**: Stored in `localStorage` for simplicity (no DB needed for MVP)
- **Chat state**: React hooks (`useChat`, `useSessions`)
- **Streaming**: Server-Sent Events (SSE) from Edge Function

### 4. Design System

- Dark theme inspired by modern AI chat UIs
- Custom design tokens in `index.css` for consistent theming
- shadcn components customized for chat UI patterns
- Smooth animations for message transitions and streaming

### 5. System Prompt (from nanobot's soul)

```
You are nanobot, a helpful, friendly, and concise personal AI assistant.
- Be clear and direct
- Explain reasoning when helpful
- Ask clarifying questions when needed
- Accuracy over speed
```

## Implementation Steps

1. **Clean up** - Remove all Python/non-web files
2. **Enable Enter Cloud** - Required for Edge Functions + LLM
3. **Load `enter_llm_integration` skill** - Get API integration details
4. **Design system** - Set up tokens, colors, typography in `index.css` + `tailwind.config.ts`
5. **Build components** - Chat UI, sidebar, message rendering
6. **Create Edge Function** - `chat` function with streaming LLM proxy
7. **Wire up hooks** - Connect frontend to Edge Function
8. **Polish** - Animations, responsive design, error handling

## Files to Create/Modify

### New files:
- `src/App.tsx` (rewrite)
- `src/index.css` (rewrite with design tokens)
- `src/lib/types.ts`
- `src/lib/constants.ts`
- `src/lib/api.ts`
- `src/hooks/useChat.ts`
- `src/hooks/useSessions.ts`
- `src/components/chat/ChatWindow.tsx`
- `src/components/chat/MessageBubble.tsx`
- `src/components/chat/MessageInput.tsx`
- `src/components/chat/StreamingIndicator.tsx`
- `src/components/sidebar/Sidebar.tsx`
- `src/components/sidebar/SessionItem.tsx`
- `src/components/layout/AppLayout.tsx`
- Edge Function: `supabase/functions/chat/index.ts`

### Files to delete:
- All `nanobot/` directory
- All `tests/` directory
- All `bridge/` directory
- All `docs/` directory
- `pyproject.toml`, `Dockerfile`, `docker-compose.yml`, `core_agent_lines.sh`
- Case study images (`case/`)

### Files to keep:
- `README.md` (will be updated if needed)
- `LICENSE`
- Existing Enter scaffolding (`package.json`, `vite.config.ts`, `tsconfig.json`, `tailwind.config.ts`, etc.)

## Verification

1. Chat sends a message and receives a streaming AI response
2. Multiple sessions can be created and switched between
3. Message history persists across page reloads (localStorage)
4. Responsive layout works on mobile and desktop
5. Markdown in AI responses renders correctly (code blocks, lists, etc.)
6. Lint passes with no errors
