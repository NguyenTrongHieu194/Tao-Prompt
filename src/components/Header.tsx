import React from "react";
import { Sparkles, Code2 } from "lucide-react";

export default function Header() {
  return (
    <header className="border-b border-slate-800 bg-slate-900/50 sticky top-0 z-50 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-sm flex items-center justify-center text-white font-bold text-sm">
            P
          </div>
          <div>
            <h1 className="text-sm font-light tracking-widest uppercase text-slate-100 flex items-center gap-2">
              PromptArchitect{" "}
              <span className="text-indigo-500 font-semibold tracking-normal text-xs normal-case sm:inline-flex items-center">
                v2.5
              </span>
            </h1>
            <p className="text-[10px] uppercase tracking-wide text-slate-500 hidden sm:block">
              System Instructions Architect • Gemini 3.5 Flash Connected
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-medium">
          <div className="hidden md:flex items-center gap-2 text-slate-450 text-[11px]">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
            <span>Gemini 3.5 Flash Active</span>
          </div>
          <div className="hidden sm:block h-4 w-px bg-slate-800"></div>

          <a
            href="https://ai.studio/build"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm border border-slate-800 hover:border-slate-700 bg-slate-900 text-slate-350 hover:text-white transition-all text-[11px] uppercase tracking-wider"
          >
            <Code2 className="w-3.5 h-3.5 text-indigo-500" />
            <span>Mở AI Studio</span>
          </a>
        </div>
      </div>
    </header>
  );
}
