"use client";

import type { CSSProperties, FormEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./site-chat.module.css";
import {
  DEFAULT_CHAT_PROMPTS,
  INITIAL_GREETING,
  getMockReply,
  type ChatAction,
  type ChatMessage,
  type ChatPrompt,
} from "./site-chat-replies";

export interface SiteChatTheme {
  bg?: string;
  surface?: string;
  surfaceHover?: string;
  ink?: string;
  inkMuted?: string;
  inkSoft?: string;
  accent?: string;
  accentDark?: string;
  rule?: string;
  serif?: string;
  sans?: string;
}

export interface ExternalChatPrompt {
  id: number;
  prompt: string;
  contextLabel?: string;
}

export interface ResolvedChatReply {
  text: string;
  action?: ChatAction;
}

export interface SiteChatProps {
  title?: string;
  launcherLabel?: string;
  eyebrow?: string;
  greeting?: string;
  prompts?: ChatPrompt[];
  defaultOpen?: boolean;
  theme?: SiteChatTheme;
  externalPrompt?: ExternalChatPrompt | null;
  onResolveReply?: (input: string) => ResolvedChatReply | null;
  onChatAction?: (action: ChatAction) => void;
}

function buildThemeStyle(theme?: SiteChatTheme): CSSProperties | undefined {
  if (!theme) return undefined;
  const vars: Record<string, string> = {};
  if (theme.bg) vars["--chat-bg"] = theme.bg;
  if (theme.surface) vars["--chat-surface"] = theme.surface;
  if (theme.surfaceHover) vars["--chat-surface-hover"] = theme.surfaceHover;
  if (theme.ink) vars["--chat-ink"] = theme.ink;
  if (theme.inkMuted) vars["--chat-ink-muted"] = theme.inkMuted;
  if (theme.inkSoft) vars["--chat-ink-soft"] = theme.inkSoft;
  if (theme.accent) vars["--chat-accent"] = theme.accent;
  if (theme.accentDark) vars["--chat-accent-dark"] = theme.accentDark;
  if (theme.rule) vars["--chat-rule"] = theme.rule;
  if (theme.serif) vars["--chat-serif"] = theme.serif;
  if (theme.sans) vars["--chat-sans"] = theme.sans;
  return vars as CSSProperties;
}

export function SiteChat({
  title = "Ask about Oscar",
  launcherLabel = "Ask about Oscar",
  eyebrow = "Site Guide · Mock",
  greeting = INITIAL_GREETING,
  prompts = DEFAULT_CHAT_PROMPTS,
  defaultOpen = false,
  theme,
  externalPrompt = null,
  onResolveReply,
  onChatAction,
}: SiteChatProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [draft, setDraft] = useState("");
  const [isReplying, setIsReplying] = useState(false);
  const [activeContext, setActiveContext] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "greeting", role: "guide", text: greeting },
  ]);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const replyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastExternalIdRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current) {
        clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  const sendMessage = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      if (replyTimerRef.current) {
        clearTimeout(replyTimerRef.current);
      }

      const visitorMessage: ChatMessage = {
        id: `visitor-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: "visitor",
        text: trimmed,
      };

      setMessages((prev) => [...prev, visitorMessage]);
      setDraft("");
      setIsReplying(true);

      replyTimerRef.current = setTimeout(() => {
        const customReply = onResolveReply ? onResolveReply(trimmed) : null;
        const guideMessage: ChatMessage = {
          id: `guide-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: "guide",
          text: customReply ? customReply.text : getMockReply(trimmed),
          ...(customReply?.action ? { action: customReply.action } : {}),
        };
        setMessages((prev) => [...prev, guideMessage]);
        setIsReplying(false);
      }, 420);
    },
    [onResolveReply],
  );

  useEffect(() => {
    if (!externalPrompt || externalPrompt.id === lastExternalIdRef.current) {
      return;
    }
    lastExternalIdRef.current = externalPrompt.id;
    setIsOpen(true);
    setActiveContext(externalPrompt.contextLabel ?? null);
    sendMessage(externalPrompt.prompt);
  }, [externalPrompt, sendMessage]);

  useEffect(() => {
    if (!isOpen) return;
    inputRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    threadEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isReplying, isOpen]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isReplying) {
      sendMessage(draft);
    }
  };

  const handleReset = () => {
    if (replyTimerRef.current) {
      clearTimeout(replyTimerRef.current);
    }
    setIsReplying(false);
    setDraft("");
    setActiveContext(null);
    setMessages([{ id: "greeting", role: "guide", text: greeting }]);
  };

  const hasConversation = messages.length > 1;

  return (
    <aside
      className={styles.root}
      style={buildThemeStyle(theme)}
      aria-label="Site guide chat"
    >
      {isOpen ? (
        <section
          className={styles.panel}
          role="dialog"
          aria-modal="false"
          aria-label={title}
        >
          <header className={styles.header}>
            <div className={styles.headerMeta}>
              <p className={styles.eyebrow}>
                <span className={styles.launcherDot} aria-hidden="true" />
                {eyebrow}
              </p>
              <h2 className={styles.title}>{title}</h2>
            </div>

            <div className={styles.headerActions}>
              {hasConversation && (
                <button
                  type="button"
                  className={styles.headerBtn}
                  onClick={handleReset}
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                className={styles.headerBtn}
                onClick={() => setIsOpen(false)}
                aria-label="Hide chat"
              >
                Hide
              </button>
            </div>
          </header>

          {activeContext && (
            <div className={styles.contextBar}>
              <span className={styles.contextLabel}>
                Context: <strong>{activeContext}</strong>
              </span>
              <button
                type="button"
                className={styles.contextClear}
                onClick={() => setActiveContext(null)}
              >
                Clear
              </button>
            </div>
          )}

          <div className={styles.messages} aria-live="polite">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`${styles.messageRow} ${
                  message.role === "guide"
                    ? styles.messageRowGuide
                    : styles.messageRowVisitor
                }`}
              >
                <p
                  className={`${styles.bubble} ${
                    message.role === "guide"
                      ? styles.bubbleGuide
                      : styles.bubbleVisitor
                  }`}
                >
                  {message.text}
                </p>
                {message.action && onChatAction && (
                  <button
                    type="button"
                    className={styles.actionChip}
                    onClick={() => onChatAction(message.action!)}
                  >
                    {message.action.label} &rarr;
                  </button>
                )}
              </div>
            ))}

            {!hasConversation && !isReplying && prompts.length > 0 && (
              <div className={styles.prompts} aria-label="Suggested questions">
                {prompts.map((prompt) => (
                  <button
                    key={prompt.label}
                    type="button"
                    className={styles.promptChip}
                    onClick={() => sendMessage(prompt.question)}
                  >
                    {prompt.label}
                  </button>
                ))}
              </div>
            )}

            {isReplying && (
              <div
                className={`${styles.messageRow} ${styles.messageRowGuide}`}
                aria-label="Guide is typing"
              >
                <div className={styles.typing}>
                  <span className={styles.typingDot} />
                  <span className={styles.typingDot} />
                  <span className={styles.typingDot} />
                </div>
              </div>
            )}

            <div ref={threadEndRef} />
          </div>

          <div className={styles.composerWrap}>
            <form className={styles.composer} onSubmit={handleSubmit}>
              <input
                ref={inputRef}
                type="text"
                className={styles.input}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Ask about roles, projects, or advisory…"
                aria-label="Ask a question"
              />
              <button
                type="submit"
                className={styles.sendBtn}
                disabled={!draft.trim() || isReplying}
              >
                Send
              </button>
            </form>
            <p className={styles.footnote}>
              Mock preview &middot; Press Esc or Hide to tuck away
            </p>
          </div>
        </section>
      ) : (
        <button
          type="button"
          className={styles.launcher}
          onClick={() => setIsOpen(true)}
          aria-expanded={false}
          aria-haspopup="dialog"
        >
          <span className={styles.launcherDot} aria-hidden="true" />
          <span>{launcherLabel}</span>
          <span className={styles.launcherHint}>Chat</span>
        </button>
      )}
    </aside>
  );
}
