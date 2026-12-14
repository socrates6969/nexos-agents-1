"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import hljs from "highlight.js/lib/core";
import python from "highlight.js/lib/languages/python";
import typescript from "highlight.js/lib/languages/typescript";
import bash from "highlight.js/lib/languages/bash";
import json from "highlight.js/lib/languages/json";
import { Check, Copy } from "lucide-react";

hljs.registerLanguage("python", python);
hljs.registerLanguage("typescript", typescript);
hljs.registerLanguage("bash", bash);
hljs.registerLanguage("json", json);

function escapeHtml(raw: string): string {
  return raw.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function CodeBlock({
  code,
  language = "python",
  title,
}: {
  code: string;
  language?: "python" | "typescript" | "bash" | "json";
  title?: string;
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const highlighted = useMemo(() => {
    try {
      return hljs.highlight(code, { language }).value;
    } catch {
      return escapeHtml(code);
    }
  }, [code, language]);

  const onCopy = async () => {
    try {
      if (!navigator.clipboard) return;
      await navigator.clipboard.writeText(code);
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard permission denial gracefully
    }
  };

  return (
    <div className="rounded-xl border border-white/15 bg-[#0a0f1d] overflow-hidden shadow-lg">
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#060a14] border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[11.5px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#161f34] text-[#7fc8ff]">
            {language}
          </span>
          {title && <span className="font-mono text-[12.5px] text-[#cce9ff]/75">{title}</span>}
        </div>
        <button
          type="button"
          onClick={onCopy}
          className="inline-flex items-center gap-1.5 font-mono text-[12px] text-[#cce9ff]/75 hover:text-white px-2.5 py-1 rounded border border-white/15 hover:border-[#7fc8ff] transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-[#a6f4c5]" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="p-5 overflow-x-auto text-[13.5px] leading-relaxed font-mono">
        <code className="hljs" dangerouslySetInnerHTML={{ __html: highlighted }} />
      </pre>
    </div>
  );
}
