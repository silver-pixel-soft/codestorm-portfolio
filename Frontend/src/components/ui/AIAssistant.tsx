import React, { useState, useRef, useEffect } from "react";
import {
  Bot,
  Sparkles,
  Send,
  X,
  RotateCcw,
  ArrowRight,
  User,
  ChevronDown,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../app/hooks.ts";
import {
  addUserMessage,
  sendAIMessage,
  clearMessages,
} from "../../features/ai/ai.slice.ts";

export const AIAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [inputValue, setInputValue] = useState<string>("" );
  const [unreadCount, setUnreadCount] = useState<number>(0);

  const dispatch = useAppDispatch();
  const { messages, isLoading: isTyping } = useAppSelector((state) => state.ai);

  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const prevMessagesLength = useRef(messages.length);

  // Auto-scroll to bottom of chat without affecting window or Lenis
  const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTo({
        top: messagesContainerRef.current.scrollHeight,
        behavior,
      });
    }
  };

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => scrollToBottom("auto"), 50);
      setUnreadCount(0);
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      scrollToBottom("smooth");
    }
  }, [messages, isTyping]);

  useEffect(() => {
    if (!isOpen && messages.length > prevMessagesLength.current) {
      setUnreadCount((c) => c + 1);
    }
    prevMessagesLength.current = messages.length;
  }, [messages, isOpen]);

  const handleSendMessage = (textToSend?: string) => {
    const text = (textToSend || inputValue).trim();
    if (!text || isTyping) return;

    // Handle special chip navigation commands
    if (text === "Scroll to Contact Form") {
      const contactSection = document.getElementById("contact");
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: "smooth" });
      } else {
        window.location.href = "/#contact";
      }
      setIsOpen(false);
      return;
    }

    if (text === "View All Projects page") {
      window.location.href = "/all-projects";
      return;
    }

    if (text === "Open Lio live demo") {
      window.open("https://lio-orcin.vercel.app/", "_blank");
      return;
    }

    dispatch(addUserMessage(text));
    setInputValue("");
    dispatch(sendAIMessage(text));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const clearChat = () => {
    dispatch(clearMessages());
  };

  // Safe inline markdown renderer: links, code, bold+italic, bold, italic, bare URLs & emails
  const renderInlineMarkdown = (text: string, keyPrefix: string): React.ReactNode[] => {
    const tokenRegex =
      /(\[[^\]]+\]\((?:https?:\/\/[^\s)]+|mailto:[^\s)]+|\/[^\s)]*)\)|`[^`]+`|\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|(?<!\*)\*[^*\n]+\*(?!\*)|https?:\/\/[^\s<>)\]]+|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g;

    const nodes: React.ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;
    let idx = 0;

    while ((match = tokenRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        nodes.push(text.slice(lastIndex, match.index));
      }

      const token = match[0];
      const key = `${keyPrefix}-${idx++}`;

      // Markdown link [label](url)
      if (token.startsWith("[")) {
        const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (linkMatch) {
          const [, label, rawUrl] = linkMatch;
          const isExternal = rawUrl.startsWith("http://") || rawUrl.startsWith("https://");
          nodes.push(
            <a
              key={key}
              href={rawUrl}
              target={isExternal ? "_blank" : undefined}
              rel={isExternal ? "noopener noreferrer" : undefined}
              className="text-sky-300 hover:text-sky-200 underline underline-offset-2 decoration-sky-400/50 hover:decoration-sky-300 font-medium break-words transition-colors"
            >
              {label}
            </a>
          );
          lastIndex = match.index + token.length;
          continue;
        }
      }

      // Inline code `code`
      if (token.startsWith("`") && token.endsWith("`")) {
        nodes.push(
          <code
            key={key}
            className="px-1.5 py-0.5 rounded-md bg-white/[0.08] border border-white/[0.1] text-cyan-200 font-mono text-[11px] break-all"
          >
            {token.slice(1, -1)}
          </code>
        );
      }
      // Bold + italic ***text***
      else if (token.startsWith("***") && token.endsWith("***")) {
        nodes.push(
          <strong key={key} className="font-bold italic text-white">
            {token.slice(3, -3)}
          </strong>
        );
      }
      // Bold **text**
      else if (token.startsWith("**") && token.endsWith("**")) {
        nodes.push(
          <strong key={key} className="font-semibold text-white">
            {token.slice(2, -2)}
          </strong>
        );
      }
      // Italic *text*
      else if (token.startsWith("*") && token.endsWith("*")) {
        nodes.push(
          <em key={key} className="italic text-sky-200">
            {token.slice(1, -1)}
          </em>
        );
      }
      // Bare URL https://...
      else if (token.startsWith("http://") || token.startsWith("https://")) {
        const cleanUrl = token.replace(/[.,;:!?]+$/, "");
        const trailing = token.slice(cleanUrl.length);
        const displayLabel = cleanUrl.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
        nodes.push(
          <a
            key={key}
            href={cleanUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sky-300 hover:text-sky-200 underline underline-offset-2 decoration-sky-400/50 hover:decoration-sky-300 font-medium break-all transition-colors"
          >
            {displayLabel}
          </a>
        );
        if (trailing) nodes.push(trailing);
      }
      // Bare email
      else if (token.includes("@")) {
        nodes.push(
          <a
            key={key}
            href={`mailto:${token}`}
            className="text-sky-300 hover:text-sky-200 underline underline-offset-2 decoration-sky-400/50 break-all transition-colors"
          >
            {token}
          </a>
        );
      } else {
        nodes.push(token);
      }

      lastIndex = match.index + token.length;
    }

    if (lastIndex < text.length) {
      nodes.push(text.slice(lastIndex));
    }

    return nodes;
  };

  // Block-level markdown renderer (headings, lists, sub-bullets, numbered lists, code blocks, quotes, rules)
  const renderFormattedText = (content: string) => {
    const lines = content.replace(/\r\n/g, "\n").split("\n");
    const elements: React.ReactNode[] = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      // Skip blank lines with subtle spacing
      if (!trimmed) {
        if (elements.length > 0 && i < lines.length - 1) {
          elements.push(<div key={`sp-${i}`} className="h-1.5" />);
        }
        i++;
        continue;
      }

      // Fenced code block ```
      if (trimmed.startsWith("```")) {
        const codeLines: string[] = [];
        const startIdx = i;
        i++;
        while (i < lines.length && !lines[i].trim().startsWith("```")) {
          codeLines.push(lines[i]);
          i++;
        }
        i++; // skip closing ```
        elements.push(
          <pre
            key={`code-${startIdx}`}
            className="my-1.5 p-2.5 rounded-xl bg-black/50 border border-white/[0.08] overflow-x-auto text-[11px] font-mono text-cyan-200 leading-relaxed"
          >
            <code>{codeLines.join("\n")}</code>
          </pre>
        );
        continue;
      }

      // Horizontal divider ---
      if (/^([-*_]){3,}$/.test(trimmed)) {
        elements.push(<hr key={`hr-${i}`} className="border-white/[0.1] my-2" />);
        i++;
        continue;
      }

      // Headings (# / ## / ### / ####)
      const headingMatch = line.match(/^\s*(#{1,4})\s+(.+)$/);
      if (headingMatch) {
        const level = headingMatch[1].length;
        const text = headingMatch[2].replace(/\s*#+\s*$/, "").trim();
        elements.push(
          <h4
            key={`h-${i}`}
            className={`${
              elements.length > 0 ? "pt-1.5" : ""
            } font-bold tracking-tight text-sky-300 ${
              level <= 2 ? "text-[13.5px]" : "text-xs sm:text-[13px]"
            }`}
          >
            {renderInlineMarkdown(text, `h-${i}`)}
          </h4>
        );
        i++;
        continue;
      }

      // Blockquote (> text)
      const quoteMatch = line.match(/^\s*>\s?(.*)$/);
      if (quoteMatch) {
        elements.push(
          <blockquote
            key={`q-${i}`}
            className="pl-2.5 border-l-2 border-sky-400/50 text-neutral-300 italic my-1 break-words"
          >
            {renderInlineMarkdown(quoteMatch[1], `q-${i}`)}
          </blockquote>
        );
        i++;
        continue;
      }

      // Bullet list item (-, *, •) including indented sub-bullets
      const bulletMatch = line.match(/^(\s*)([-*•])\s+(.+)$/);
      if (bulletMatch) {
        const indentSpaces = bulletMatch[1].replace(/\t/g, "  ").length;
        const depth = Math.min(Math.floor(indentSpaces / 2), 2);
        const itemText = bulletMatch[3];
        elements.push(
          <div
            key={`b-${i}`}
            className={`flex items-start gap-2 min-w-0 ${
              depth === 0 ? "pl-0.5" : depth === 1 ? "pl-4" : "pl-7"
            }`}
          >
            <span
              className={`shrink-0 mt-[7px] rounded-full ${
                depth === 0
                  ? "w-1.5 h-1.5 bg-sky-400"
                  : "w-1 h-1 bg-sky-300/60 ring-1 ring-sky-400/50"
              }`}
            />
            <span className="flex-1 min-w-0 break-words">
              {renderInlineMarkdown(itemText, `b-${i}`)}
            </span>
          </div>
        );
        i++;
        continue;
      }

      // Numbered list item (1. text)
      const numMatch = line.match(/^(\s*)(\d+)[.)]\s+(.+)$/);
      if (numMatch) {
        const indentSpaces = numMatch[1].replace(/\t/g, "  ").length;
        const depth = Math.min(Math.floor(indentSpaces / 2), 1);
        const num = numMatch[2];
        const itemText = numMatch[3];
        elements.push(
          <div
            key={`n-${i}`}
            className={`flex items-start gap-2 min-w-0 ${depth === 1 ? "pl-4" : "pl-0.5"}`}
          >
            <span className="shrink-0 font-mono text-[11px] font-semibold text-sky-400 mt-[1px] min-w-[1.25rem]">
              {num}.
            </span>
            <span className="flex-1 min-w-0 break-words">
              {renderInlineMarkdown(itemText, `n-${i}`)}
            </span>
          </div>
        );
        i++;
        continue;
      }

      // Regular paragraph
      elements.push(
        <p key={`p-${i}`} className="break-words">
          {renderInlineMarkdown(trimmed, `p-${i}`)}
        </p>
      );
      i++;
    }

    return (
      <div className="space-y-1.5 text-xs sm:text-[13px] leading-relaxed text-neutral-200 break-words">
        {elements}
      </div>
    );
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 font-sans max-w-[calc(100vw-2rem)]">
      {/* ========================================================================= */}
      {/* CHAT WINDOW WIDGET                                                       */}
      {/* ========================================================================= */}
      {isOpen && (
        <div
          data-lenis-prevent="true"
          onWheel={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          className="w-[calc(100vw-2rem)] sm:w-[400px] max-w-[400px] h-[500px] max-h-[calc(100vh-6rem)] flex flex-col rounded-3xl bg-[#090d18]/95 backdrop-blur-2xl border border-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.85),0_0_35px_rgba(56,189,248,0.2)] overflow-hidden animate-in fade-in zoom-in-95 duration-200 mb-3"
        >
          {/* Header */}
          <div className="px-5 py-4 bg-white/[0.04] border-b border-white/[0.08] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-sky-500/25">
                  <Bot className="w-5 h-5" />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#090d18] animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-bold text-white tracking-tight">CodeStorm AI</h3>
                  <span className="px-1.5 py-0.2 rounded bg-sky-500/20 text-sky-300 text-[10px] font-mono font-semibold">
                    PRO
                  </span>
                </div>
                <p className="text-[11px] text-neutral-400">Portfolio Assistant • Online</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={clearChat}
                className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/[0.08] transition-all"
                title="Restart conversation"
                aria-label="Restart conversation"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/[0.08] transition-all"
                title="Minimize assistant"
                aria-label="Minimize assistant"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div
            ref={messagesContainerRef}
            data-lenis-prevent="true"
            onWheel={(e) => {
              e.stopPropagation();
              if (messagesContainerRef.current) {
                messagesContainerRef.current.scrollTop += e.deltaY;
              }
            }}
            onTouchMove={(e) => e.stopPropagation()}
            className="flex-1 overflow-y-auto p-4 space-y-4 overscroll-contain select-text"
            style={{
              overscrollBehavior: "contain",
              WebkitOverflowScrolling: "touch",
              scrollbarWidth: "thin",
              scrollbarColor: "rgba(56, 189, 248, 0.4) transparent",
            }}
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div className="flex items-end gap-2 max-w-[90%] min-w-0">
                  {msg.sender === "assistant" && (
                    <div className="w-6 h-6 rounded-full bg-[#090d18] border border-sky-400/40 p-0.5 flex items-center justify-center flex-shrink-0 mb-1 overflow-hidden shadow-sm">
                      <img src="/codestorm-logo.png" alt="CodeStorm" className="w-full h-full object-contain" />
                    </div>
                  )}

                  <div
                    className={`rounded-2xl p-3.5 min-w-0 max-w-full overflow-hidden ${
                      msg.sender === "user"
                        ? "bg-gradient-to-tr from-sky-500 to-indigo-600 text-white rounded-br-xs shadow-md shadow-sky-500/20"
                        : "bg-white/[0.05] border border-white/[0.08] text-neutral-200 rounded-bl-xs shadow-sm"
                    }`}
                  >
                    {msg.sender === "user" ? (
                      <p className="text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap">
                        {msg.text}
                      </p>
                    ) : (
                      renderFormattedText(msg.text)
                    )}
                  </div>

                  {msg.sender === "user" && (
                    <div className="w-6 h-6 rounded-full bg-white/[0.08] flex items-center justify-center text-neutral-300 flex-shrink-0 mb-1">
                      <User className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>

                <span className="text-[10px] text-neutral-500 mt-1 px-8 font-mono">
                  {msg.timestamp}
                </span>

                {/* Quick Interactive Chips */}
                {msg.chips && msg.chips.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2.5 pl-8">
                    {msg.chips.map((chip, cIdx) => (
                      <button
                        key={cIdx}
                        onClick={() => handleSendMessage(chip)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.04] hover:bg-sky-500/20 border border-white/[0.08] hover:border-sky-400/40 text-[11px] font-medium text-sky-300 transition-all hover:scale-[1.02]"
                      >
                        <span>{chip}</span>
                        <ArrowRight className="w-2.5 h-2.5 opacity-60" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex items-center gap-2 max-w-[85%]">
                <div className="w-6 h-6 rounded-full bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-400 flex-shrink-0">
                  <Sparkles className="w-3.5 h-3.5 animate-spin" />
                </div>
                <div className="bg-white/[0.05] border border-white/[0.08] rounded-2xl rounded-bl-xs px-4 py-2.5 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Footer */}
          <div className="p-3 bg-white/[0.02] border-t border-white/[0.08]">
            <div className="flex items-center gap-2 bg-[#030712]/90 border border-white/[0.12] focus-within:border-sky-500/50 rounded-2xl px-3 py-1.5 transition-all shadow-inner">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about projects, stack, services..."
                className="flex-1 bg-transparent text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none py-1.5"
              />
              <button
                onClick={() => handleSendMessage()}
                disabled={!inputValue.trim()}
                className={`p-2 rounded-xl transition-all ${
                  inputValue.trim()
                    ? "bg-sky-500 hover:bg-sky-400 text-white shadow-md shadow-sky-500/30 hover:scale-105"
                    : "text-neutral-500 cursor-not-allowed opacity-40"
                }`}
                aria-label="Send message"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex items-center justify-between text-[10px] text-neutral-500 mt-2 px-1">
              <span>CodeStorm AI v1.0 • Knowledge Concierge</span>
              <span className="text-sky-400/80">Press Enter ↵</span>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* FLOATING TRIGGER BUTTON (CORNER)                                         */}
      {/* ========================================================================= */}
      <div className="relative flex items-center justify-end">
        {/* Tooltip callout when collapsed */}
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 mr-3 px-3 py-1.5 rounded-full bg-black/80 backdrop-blur-md border border-white/15 text-xs font-semibold text-neutral-200 hover:text-white hover:border-sky-400/40 shadow-xl transition-all hover:scale-105"
          >
            <Sparkles className="w-3.5 h-3.5 text-sky-400 animate-pulse" />
            <span>Ask CodeStorm AI</span>
          </button>
        )}

        <button
          onClick={() => setIsOpen((prev) => !prev)}
          className={`relative w-14 h-14 rounded-full flex items-center justify-center text-white transition-all duration-300 shadow-[0_0_30px_rgba(56,189,248,0.35)] hover:shadow-[0_0_40px_rgba(56,189,248,0.55)] hover:scale-105 ${
            isOpen
              ? "bg-[#090d18] border border-white/20 text-neutral-300 hover:text-white"
              : "bg-gradient-to-tr from-sky-500 via-indigo-600 to-cyan-400 border border-white/25"
          }`}
          aria-label={isOpen ? "Close AI Assistant" : "Open AI Assistant"}
        >
          {isOpen ? (
            <X className="w-6 h-6 transition-transform rotate-90 duration-200" />
          ) : (
            <div className="relative w-full h-full p-2.5 flex items-center justify-center">
              <Bot className="w-6 h-6 transition-transform" />
              {/* Online Pulse Indicator */}
              <span className="absolute top-1 right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border border-black"></span>
              </span>
            </div>
          )}

          {/* Unread Message Badge if any */}
          {!isOpen && unreadCount > 0 && (
            <span className="absolute -top-1 -left-1 px-1.5 py-0.5 rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-lg">
              {unreadCount}
            </span>
          )}
        </button>
      </div>
    </div>
  );
};

export default AIAssistant;
