"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useStudy } from "../context/StudyContext";
import Button from "./Button";
import Badge from "./Badge";
import {
  Bot,
  Calendar,
  CheckCircle2,
  Loader2,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
  Timer,
  User,
} from "lucide-react";

function renderInlineFormatting(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-textPrimary">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="px-1 py-0.5 rounded bg-slate-200/70 text-slate-900 font-mono text-[11px]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function FormattedMessage({ content }) {
  const lines = String(content || "").split("\n");
  return (
    <div className="space-y-1.5 text-xs sm:text-sm leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;
        if (trimmed.startsWith("- ") || /^\d+\.\s/.test(trimmed)) {
          return (
            <div key={idx} className="pl-2 flex items-start gap-1.5">
              <span className="text-primary font-bold shrink-0">•</span>
              <span>
                {renderInlineFormatting(
                  trimmed.replace(/^-\s+/, "").replace(/^\d+\.\s+/, "")
                )}
              </span>
            </div>
          );
        }
        return <p key={idx}>{renderInlineFormatting(line)}</p>;
      })}
    </div>
  );
}

const STARTER_PROMPTS = [
  "What should I study first tonight?",
  "Plan my evening study schedule",
  "Explain OS Deadlock & Coffman conditions",
  "Create a 60m DSA task for AVL Rotations",
];

export default function StudyChatbot({
  compact = false,
  onCloseDrawer,
}) {
  const router = useRouter();
  const {
    aiStatus,
    chatMessages,
    isChatLoading,
    sendChatMessage,
    clearChatHistory,
    addTask,
    aiScheduleTasks,
    markChatActionDone,
  } = useStudy();

  const [input, setInput] = useState("");
  const [chatError, setChatError] = useState(null);
  const [runningActionId, setRunningActionId] = useState(null);
  const scrollEndRef = useRef(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, isChatLoading]);

  const handleSend = async (promptText, forceHeuristic = false) => {
    const trimmed = (promptText ?? input).trim();
    if (!trimmed || isChatLoading) return;
    if (promptText === undefined) setInput("");
    setChatError(null);

    try {
      await sendChatMessage({ message: trimmed, forceHeuristic });
    } catch (err) {
      setChatError({
        message: err.message || "Chatbot request failed.",
        lastMessage: trimmed,
      });
    }
  };

  const handleExecuteAction = async (msgId, action) => {
    if (!action || runningActionId) return;
    setRunningActionId(msgId);
    try {
      if (action.type === "CREATE_TASK") {
        await addTask(action.payload);
        markChatActionDone(msgId, "Added to Planner ✓");
      } else if (action.type === "RUN_SCHEDULE") {
        await aiScheduleTasks(action.payload || {});
        markChatActionDone(msgId, "Schedule Updated ✓");
      } else if (action.type === "START_POMODORO") {
        markChatActionDone(msgId, "Opening Timer...");
        if (onCloseDrawer) onCloseDrawer();
        router.push("/timer");
      }
    } catch {
      // Handled by StudyContext toast
    } finally {
      setRunningActionId(null);
    }
  };

  const getActionIcon = (type) => {
    if (type === "CREATE_TASK") return Plus;
    if (type === "RUN_SCHEDULE") return Calendar;
    return Timer;
  };

  return (
    <div
      className={`flex flex-col bg-white border border-slate-200 overflow-hidden ${
        compact
          ? "h-[520px] max-h-[78vh] rounded-2xl shadow-2xl"
          : "h-[calc(100vh-13rem)] min-h-[500px] rounded-2xl shadow-sm"
      }`}
    >
      {/* Header */}
      <div className="px-4 py-3.5 bg-gradient-to-r from-blue-900 via-indigo-900 to-purple-900 text-white flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <Bot className="w-4 h-4 text-amber-300" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold truncate">
                StudyFlow AI Study Chatbot
              </h3>
            </div>
            <p className="text-[11px] text-blue-100 truncate">
              {aiStatus?.liveAiConfigured
                ? `Connected to ${aiStatus.activeProvider.toUpperCase()} + Live Course Data`
                : "Smart Tutor Mode + Live Course Data"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={clearChatHistory}
            title="Reset conversation"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/70">
        {chatMessages.map((msg) => {
          const isUser = msg.role === "user";
          const ActionIcon = msg.action ? getActionIcon(msg.action.type) : null;

          return (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${
                isUser ? "flex-row-reverse" : "flex-row"
              }`}
            >
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                  isUser
                    ? "bg-primary text-white"
                    : "bg-purple-100 text-secondary border border-purple-200"
                }`}
              >
                {isUser ? (
                  <User className="w-3.5 h-3.5" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
              </div>

              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 shadow-sm space-y-2.5 ${
                  isUser
                    ? "bg-primary text-white rounded-tr-sm"
                    : "bg-white border border-slate-200 text-textPrimary rounded-tl-sm"
                }`}
              >
                {isUser ? (
                  <p className="text-xs sm:text-sm leading-relaxed">
                    {msg.content}
                  </p>
                ) : (
                  <>
                    <FormattedMessage content={msg.content} />

                    {msg.meta && (
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <Badge
                          variant={
                            msg.meta.mode === "live-ai"
                              ? "secondary"
                              : "neutral"
                          }
                          size="sm"
                        >
                          {msg.meta.mode === "live-ai"
                            ? `${msg.meta.provider} AI`
                            : "Smart Tutor"}
                        </Badge>
                      </div>
                    )}

                    {/* Executable Action Card inside Assistant Bubble */}
                    {msg.action && (
                      <div className="pt-2 border-t border-slate-100">
                        {msg.actionDoneLabel ? (
                          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{msg.actionDoneLabel}</span>
                          </div>
                        ) : (
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            disabled={runningActionId === msg.id}
                            onClick={() =>
                              handleExecuteAction(msg.id, msg.action)
                            }
                            icon={
                              runningActionId === msg.id
                                ? Loader2
                                : ActionIcon
                            }
                            className={
                              runningActionId === msg.id
                                ? "[&>svg]:animate-spin"
                                : ""
                            }
                          >
                            {runningActionId === msg.id
                              ? "Applying..."
                              : msg.action.label}
                          </Button>
                        )}
                      </div>
                    )}

                    {/* Suggested Follow-Ups */}
                    {Array.isArray(msg.quickReplies) &&
                      msg.quickReplies.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {msg.quickReplies.map((qr, qIdx) => (
                            <button
                              key={qIdx}
                              type="button"
                              disabled={isChatLoading}
                              onClick={() => handleSend(qr)}
                              className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-primary border border-slate-200 hover:border-blue-200 transition-colors cursor-pointer text-left"
                            >
                              {qr}
                            </button>
                          ))}
                        </div>
                      )}
                  </>
                )}
              </div>
            </div>
          );
        })}

        {isChatLoading && (
          <div className="flex items-start gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-purple-100 text-secondary border border-purple-200 flex items-center justify-center shrink-0">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-sm px-3.5 py-2.5 text-xs text-textSecondary flex items-center gap-2 shadow-sm">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-secondary" />
              <span>Analyzing your courses & tasks...</span>
            </div>
          </div>
        )}

        {chatError && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
            <p>{chatError.message}</p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleSend(chatError.lastMessage, false)}
                className="font-semibold text-primary hover:underline cursor-pointer"
              >
                Retry
              </button>
              <button
                type="button"
                onClick={() => handleSend(chatError.lastMessage, true)}
                className="font-semibold text-secondary hover:underline cursor-pointer"
              >
                Use Smart Tutor Fallback
              </button>
            </div>
          </div>
        )}

        <div ref={scrollEndRef} />
      </div>

      {/* Starter Prompt Bar (shown when conversation is fresh) */}
      {chatMessages.length <= 1 && (
        <div className="px-3 py-2 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto shrink-0">
          {STARTER_PROMPTS.map((prompt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSend(prompt)}
              className="whitespace-nowrap text-[11px] font-medium px-2.5 py-1 rounded-full bg-blue-50 text-primary border border-blue-200/80 hover:bg-blue-100 transition-colors cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a CS question, plan tonight, or add a task..."
          disabled={isChatLoading}
          className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-textPrimary outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary disabled:opacity-60"
        />
        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={!input.trim() || isChatLoading}
          icon={Send}
          className="shrink-0"
        >
          <span className="hidden sm:inline">Send</span>
        </Button>
      </form>
    </div>
  );
}
