import { useState, useCallback } from "react";
import type { Session } from "@/lib/types";

const STORAGE_KEY = "nanobot-sessions";
const ACTIVE_KEY = "nanobot-active-session";

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function loadSessions(): Session[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveSessions(sessions: Session[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
}

function loadActiveId(): string | null {
  return localStorage.getItem(ACTIVE_KEY);
}

function saveActiveId(id: string) {
  localStorage.setItem(ACTIVE_KEY, id);
}

export function useSessions() {
  const [sessions, setSessions] = useState<Session[]>(loadSessions);
  const [activeId, setActiveId] = useState<string | null>(() => {
    const saved = loadActiveId();
    const all = loadSessions();
    if (saved && all.some(s => s.id === saved)) return saved;
    return all[0]?.id ?? null;
  });

  const activeSession = sessions.find(s => s.id === activeId) ?? null;

  const createSession = useCallback(() => {
    const session: Session = {
      id: generateId(),
      title: "新对话",
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setSessions(prev => {
      const next = [session, ...prev];
      saveSessions(next);
      return next;
    });
    setActiveId(session.id);
    saveActiveId(session.id);
    return session;
  }, []);

  const switchSession = useCallback((id: string) => {
    setActiveId(id);
    saveActiveId(id);
  }, []);

  const updateSession = useCallback((id: string, updates: Partial<Session>) => {
    setSessions(prev => {
      const next = prev.map(s =>
        s.id === id ? { ...s, ...updates, updatedAt: Date.now() } : s
      );
      saveSessions(next);
      return next;
    });
  }, []);

  const deleteSession = useCallback((id: string) => {
    setSessions(prev => {
      const next = prev.filter(s => s.id !== id);
      saveSessions(next);
      if (activeId === id) {
        const newActive = next[0]?.id ?? null;
        setActiveId(newActive);
        if (newActive) saveActiveId(newActive);
      }
      return next;
    });
  }, [activeId]);

  return {
    sessions,
    activeSession,
    activeId,
    createSession,
    switchSession,
    updateSession,
    deleteSession,
  };
}
