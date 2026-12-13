"use client";

import React, { useMemo, useState } from "react";
import hljs from "highlight.js/lib/core";
import python from "highlight.js/lib/languages/python";
import typescript from "highlight.js/lib/languages/typescript";
import bash from "highlight.js/lib/languages/bash";
import { Check, Copy } from "lucide-react";

hljs.registerLanguage("python", python);
hljs.registerLanguage("typescript", typescript);
hljs.registerLanguage("bash", bash);

export function CodeBlock({
  code,
  language = "python",
  title,
}: {
  code: string;
  language?: "python" | "typescript" | "bash";
  title?: string;
}) {
  const [copied, setCopied] = useState(false);

  const highlighted = useMemo(() => {
    try {
      return hljs.highlight(code, { language }).value;
    } catch {
      return code;
    }
  }, [code, language]);

  const onCopy = () => {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="rounded-xl border border-[#2f4b68] bg-[#0d1322] overflow-hidden shadow-lg">
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#080d18] border-b border-[#2f4b68]/60">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[12.5px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#161f34] text-[#7fc8ff]">
            {language}
          </span>
          {title && <span className="font-mono text-[13px] text-[#cce9ff]/80">{title}</span>}
        </div>
        <button
          type="button"
          onClick={onCopy}
          className="inline-flex items-center gap-1.5 font-mono text-[12.5px] text-[#cce9ff]/75 hover:text-white px-2.5 py-1 rounded border border-[#2f4b68] hover:border-[#7fc8ff] transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-[#a6f4c5]" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="p-5 overflow-x-auto text-[14px] leading-relaxed font-mono">
        <code className="hljs" dangerouslySetInnerHTML={{ __html: highlighted }} />
      </pre>
    </div>
  );
}
