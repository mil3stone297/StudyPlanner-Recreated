"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import StudyChatbot from "./StudyChatbot";
import { Bot, Maximize2, MessageSquare, X } from "lucide-react";

const HIDDEN_ROUTES = new Set(["/", "/login", "/sign-up", "/chat"]);

export default function FloatingChatbot() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  if (HIDDEN_ROUTES.has(pathname)) {
    return null;
  }

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {isOpen && (
        <div className="w-[calc(100vw-2rem)] sm:w-[400px] animate-fade-in">
          <div className="flex items-center justify-between px-3 py-1.5 mb-1.5 rounded-xl bg-slate-900/90 text-white text-[11px]">
            <span className="font-medium flex items-center gap-1.5">
              <Bot className="w-3.5 h-3.5 text-amber-300" />
              Quick Study Assistant
            </span>
            <div className="flex items-center gap-2">
              <Link
                href="/chat"
                onClick={() => setIsOpen(false)}
                className="inline-flex items-center gap-1 text-blue-200 hover:text-white font-semibold"
              >
                <Maximize2 className="w-3 h-3" />
                Full View
              </Link>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat drawer"
                className="text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <StudyChatbot compact onCloseDrawer={() => setIsOpen(false)} />
        </div>
      )}

      <button
        type="button"
        id="floating-chatbot-toggle"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Close StudyFlow AI Chatbot" : "Open StudyFlow AI Chatbot"}
        className="flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-primary to-secondary text-white shadow-lg shadow-blue-600/30 hover:shadow-xl hover:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer font-semibold text-sm"
      >
        {isOpen ? (
          <>
            <X className="w-4 h-4" />
            <span>Close Chat</span>
          </>
        ) : (
          <>
            <MessageSquare className="w-4 h-4" />
            <span>Ask AI Tutor</span>
          </>
        )}
      </button>
    </div>
  );
}
