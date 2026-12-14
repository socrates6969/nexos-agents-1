import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Code2,
  Hash,
  Info,
  Sigma,
} from "lucide-react";
import { DOC_GROUPS, DOC_PAGES, getDocPage } from "@/lib/site-data";
import { CodeBlock } from "@/components/CodeBlock";

const TAB_INPUT_CLASSES = [
  "sr-only peer/tab0",
  "sr-only peer/tab1",
  "sr-only peer/tab2",
  "sr-only peer/tab3",
  "sr-only peer/tab4",
] as const;

const TAB_LABEL_CHECKED_CLASSES = [
  "peer-checked/tab0:bg-[#006ddd] peer-checked/tab0:border-[#7fc8ff] peer-checked/tab0:text-white peer-checked/tab0:font-semibold",
  "peer-checked/tab1:bg-[#006ddd] peer-checked/tab1:border-[#7fc8ff] peer-checked/tab1:text-white peer-checked/tab1:font-semibold",
  "peer-checked/tab2:bg-[#006ddd] peer-checked/tab2:border-[#7fc8ff] peer-checked/tab2:text-white peer-checked/tab2:font-semibold",
  "peer-checked/tab3:bg-[#006ddd] peer-checked/tab3:border-[#7fc8ff] peer-checked/tab3:text-white peer-checked/tab3:font-semibold",
  "peer-checked/tab4:bg-[#006ddd] peer-checked/tab4:border-[#7fc8ff] peer-checked/tab4:text-white peer-checked/tab4:font-semibold",
] as const;

const TAB_PANEL_CHECKED_CLASSES = [
  "peer-checked/tab0:block",
  "peer-checked/tab1:block",
  "peer-checked/tab2:block",
  "peer-checked/tab3:block",
  "peer-checked/tab4:block",
] as const;

function toAnchorId(heading: string, index: number): string {
  const base = heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || `section-${index + 1}`;
}

export function generateStaticParams() {
  return Object.keys(DOC_PAGES).map((key) => ({
    slug: key.split("/"),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const key = slug.join("/");
  const doc = getDocPage(key);
  if (!doc) {
    return {
      title: "Documentation Not Found — Nexos",
      description: "The requested Nexos documentation guide could not be found.",
    };
  }
  return {
    title: `${doc.title} — Nexos Docs`,
    description: doc.description,
  };
}

export default async function DocDetailPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const key = slug.join("/");
  const doc = getDocPage(key);
  if (!doc) notFound();

  const orderedSlugs = DOC_GROUPS.flatMap((g) => g.slugs);
  const currentIdx = orderedSlugs.indexOf(key);
  const prevDoc = currentIdx > 0 ? getDocPage(orderedSlugs[currentIdx - 1]) : undefined;
  const nextDoc =
    currentIdx >= 0 && currentIdx < orderedSlugs.length - 1
      ? getDocPage(orderedSlugs[currentIdx + 1])
      : undefined;

  const sectionAnchors = doc.sections.map((s, idx) => ({
    id: toAnchorId(s.heading, idx),
    heading: s.heading,
  }));

  const tabs = doc.codeTabs && doc.codeTabs.length > 0 ? doc.codeTabs.slice(0, 5) : null;
  const radioGroupName = `doc-tabs-${key.replace(/[^a-z0-9]/gi, "-")}`;

  return (
    <div className="pt-[108px] bg-[#030710] text-[#e5f4ff] min-h-screen">
      <div className="max-w-[1400px] mx-auto px-6 py-10 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Sticky Grouped Left Docs Sidebar */}
        <aside className="lg:col-span-3 lg:sticky lg:top-[116px] lg:max-h-[calc(100vh-132px)] lg:overflow-y-auto space-y-5 lg:pr-1">
          <div className="flex items-center justify-between gap-2">
            <Link
              href="/docs"
              className="inline-flex items-center gap-2 font-mono text-[13px] text-[#7fc8ff] hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> All Documentation
            </Link>
            <span className="font-mono text-[11px] text-[#cce9ff]/50">{orderedSlugs.length} guides</span>
          </div>

          {/* Mobile Collapsible Nav */}
          <details className="lg:hidden rounded-xl bg-[#0d1322] border border-[#2f4b68] p-4">
            <summary className="cursor-pointer font-mono text-[13px] text-[#7fc8ff] flex items-center justify-between list-none">
              <span className="inline-flex items-center gap-2">
                <BookOpen className="w-4 h-4" /> Browse Documentation Sections
              </span>
              <ChevronRight className="w-4 h-4" />
            </summary>
            <nav aria-label="Mobile documentation navigation" className="mt-4 space-y-4">
              {DOC_GROUPS.map((group) => (
                <div key={group.id} className="space-y-1">
                  <div className="font-mono text-[11px] uppercase tracking-wider text-[#7fc8ff]/75 px-2 py-1">
                    {group.title}
                  </div>
                  {group.slugs.map((itemSlug) => {
                    const item = getDocPage(itemSlug);
                    if (!item) return null;
                    const active = item.slug === key;
                    return (
                      <Link
                        key={item.slug}
                        href={`/docs/${item.slug}`}
                        className={`block px-3 py-2 rounded-lg font-mono text-[12.5px] transition-colors ${
                          active
                            ? "bg-[#006ddd] text-white font-semibold"
                            : "text-[#cce9ff]/75 hover:text-white hover:bg-[#161f34]"
                        }`}
                      >
                        {item.title}
                      </Link>
                    );
                  })}
                </div>
              ))}
            </nav>
          </details>

          {/* Desktop Grouped Sidebar */}
          <nav
            aria-label="Documentation sidebar"
            className="hidden lg:block rounded-xl bg-[#0d1322] border border-[#2f4b68] p-4 space-y-5"
          >
            {DOC_GROUPS.map((group) => (
              <div key={group.id} className="space-y-1">
                <div className="font-mono text-[11px] uppercase tracking-widest text-[#7fc8ff]/75 px-2.5 py-1">
                  {group.title}
                </div>
                {group.slugs.map((itemSlug) => {
                  const item = getDocPage(itemSlug);
                  if (!item) return null;
                  const active = item.slug === key;
                  return (
                    <Link
                      key={item.slug}
                      href={`/docs/${item.slug}`}
                      aria-current={active ? "page" : undefined}
                      className={`block px-3 py-2 rounded-lg font-mono text-[12.5px] leading-snug transition-colors ${
                        active
                          ? "bg-[#006ddd] text-white font-semibold shadow-sm"
                          : "text-[#cce9ff]/75 hover:text-white hover:bg-[#161f34]"
                      }`}
                    >
                      {item.title}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
        </aside>

        {/* Main Technical Article */}
        <article className="lg:col-span-9 space-y-10 max-w-4xl min-w-0">
          {/* Breadcrumb + Reading Time + Source Product Backlink */}
          <header className="space-y-5 pb-8 border-b border-[#2f4b68]/50">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-[12.5px] text-[#cce9ff]/65">
                <Link href="/docs" className="hover:text-[#7fc8ff] transition-colors">
                  Docs
                </Link>
                <ChevronRight className="w-3.5 h-3.5 opacity-50" />
                <span className="text-[#7fc8ff]">{doc.section}</span>
                {doc.readingTime && (
                  <>
                    <span className="opacity-40 px-1">·</span>
                    <span className="inline-flex items-center gap-1 text-[#cce9ff]/70">
                      <Clock className="w-3.5 h-3.5 text-[#7fc8ff]/80" />
                      {doc.readingTime}
                    </span>
                  </>
                )}
              </div>

              {doc.sourcePage && (
                <Link
                  href={doc.sourcePage.href}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0d1322] border border-[#2f4b68] hover:border-[#7fc8ff] font-mono text-[12px] text-[#7fc8ff] hover:text-white transition-colors"
                >
                  <span>{doc.sourcePage.label}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>

            <div className="space-y-3.5">
              <h1 className="font-display text-[36px] sm:text-[50px] font-light text-white leading-[1.08] tracking-tight">
                {doc.title}
              </h1>
              <p className="text-[17.5px] sm:text-[18.5px] text-[#cce9ff]/85 leading-relaxed">
                {doc.description}
              </p>
            </div>

            {/* Compact "On This Page" Section Anchor Jump Bar */}
            {sectionAnchors.length > 0 && (
              <div className="pt-2">
                <div className="font-mono text-[11px] uppercase tracking-widest text-[#7fc8ff]/70 mb-2.5 flex items-center gap-1.5">
                  <Hash className="w-3.5 h-3.5" /> On This Page
                </div>
                <div className="flex flex-wrap gap-2">
                  {sectionAnchors.map((anchor) => (
                    <a
                      key={anchor.id}
                      href={`#${anchor.id}`}
                      className="px-3 py-1.5 rounded-md bg-[#0d1322] border border-[#2f4b68]/80 hover:border-[#7fc8ff] font-mono text-[12px] text-[#cce9ff]/85 hover:text-white transition-colors"
                    >
                      {anchor.heading}
                    </a>
                  ))}
                  <a
                    href="#code-reference"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#0d1322] border border-[#2f4b68]/80 hover:border-[#7fc8ff] font-mono text-[12px] text-[#7fc8ff] hover:text-white transition-colors"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>{tabs ? "Code Examples" : "Code Reference"}</span>
                  </a>
                </div>
              </div>
            )}
          </header>

          {/* Key Capabilities Summary Box */}
          <section className="rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-6 space-y-3">
            <div className="font-mono text-[12.5px] uppercase tracking-wider text-[#7fc8ff]">
              Key Capabilities &amp; Guarantees
            </div>
            <ul className="space-y-2.5">
              {doc.highlights.map((h) => (
                <li key={h} className="flex items-start gap-3 text-[15.5px] text-[#e5f4ff]/90 leading-relaxed">
                  <CheckCircle2 className="w-5 h-5 text-[#7fc8ff] shrink-0 mt-0.5" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Structured Technical Sections with Formulas, Tables, Bullets & Callouts */}
          <div className="space-y-10">
            {doc.sections.map((s, idx) => {
              const anchorId = sectionAnchors[idx].id;
              return (
                <section key={s.heading} id={anchorId} className="scroll-mt-32 space-y-4">
                  <h2 className="font-display text-[26px] sm:text-[29px] font-normal text-white leading-snug">
                    {s.heading}
                  </h2>
                  <p className="text-[16px] sm:text-[16.5px] text-[#cce9ff]/85 leading-relaxed">
                    {s.body}
                  </p>

                  {/* Optional Mathematical Formula Block */}
                  {s.formula && (
                    <div className="rounded-xl bg-[#070d1b] border border-[#006ddd]/45 border-l-4 border-l-[#7fc8ff] p-5 space-y-2.5">
                      <div className="inline-flex items-center gap-2 font-mono text-[11.5px] uppercase tracking-widest text-[#7fc8ff]">
                        <Sigma className="w-3.5 h-3.5" />
                        <span>{s.formula.label}</span>
                      </div>
                      <div className="overflow-x-auto py-1">
                        <code className="font-mono text-[14.5px] sm:text-[15.5px] text-white whitespace-nowrap">
                          {s.formula.expression}
                        </code>
                      </div>
                      <p className="text-[14px] text-[#cce9ff]/75 leading-relaxed">
                        {s.formula.note}
                      </p>
                    </div>
                  )}

                  {/* Optional Structured Data Table */}
                  {s.table && (
                    <div className="overflow-x-auto rounded-xl border border-[#2f4b68] bg-[#0a1020]">
                      <table className="w-full text-left border-collapse min-w-[540px]">
                        <thead>
                          <tr className="bg-[#060a14] border-b border-[#2f4b68]">
                            {s.table.headers.map((header) => (
                              <th
                                key={header}
                                className="px-4 py-3 font-mono text-[11.5px] uppercase tracking-wider text-[#7fc8ff] font-semibold"
                              >
                                {header}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#2f4b68]/45 text-[14px]">
                          {s.table.rows.map((row, rowIdx) => (
                            <tr
                              key={rowIdx}
                              className={rowIdx % 2 === 0 ? "bg-[#0d1322]/90" : "bg-[#090f1d]/90"}
                            >
                              {row.map((cell, cellIdx) => (
                                <td
                                  key={cellIdx}
                                  className={`px-4 py-3 align-top leading-relaxed ${
                                    cellIdx === 0
                                      ? "font-mono text-[13px] font-medium text-white"
                                      : "text-[#cce9ff]/85"
                                  }`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Optional Bullet Points */}
                  {s.bullets && (
                    <ul className="space-y-2.5 pt-1 pl-1">
                      {s.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-3 text-[15.5px] text-[#e5f4ff]/85 leading-relaxed">
                          <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-[#7fc8ff] shrink-0" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Optional Semantic Callout (info | proof | warn) */}
                  {s.callout && (
                    <div
                      className={`rounded-xl border p-5 flex items-start gap-3.5 ${
                        s.callout.tone === "proof"
                          ? "border-[#10b981]/50 bg-[#027a48]/15"
                          : s.callout.tone === "warn"
                          ? "border-[#f59e0b]/50 bg-[#7a2e0e]/25"
                          : "border-[#006ddd]/55 bg-[#006ddd]/12"
                      }`}
                    >
                      {s.callout.tone === "proof" ? (
                        <CheckCircle2 className="w-5 h-5 text-[#a6f4c5] shrink-0 mt-0.5" />
                      ) : s.callout.tone === "warn" ? (
                        <AlertTriangle className="w-5 h-5 text-[#fec84b] shrink-0 mt-0.5" />
                      ) : (
                        <Info className="w-5 h-5 text-[#7fc8ff] shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-1">
                        <div
                          className={`font-mono text-[13px] font-semibold ${
                            s.callout.tone === "proof"
                              ? "text-[#a6f4c5]"
                              : s.callout.tone === "warn"
                              ? "text-[#fec84b]"
                              : "text-[#7fc8ff]"
                          }`}
                        >
                          {s.callout.title}
                        </div>
                        <p className="text-[14.5px] text-[#e5f4ff]/85 leading-relaxed">
                          {s.callout.body}
                        </p>
                      </div>
                    </div>
                  )}
                </section>
              );
            })}
          </div>

          {/* Syntax-Highlighted Code Reference / Pure CSS Multi-Tab Code Switcher */}
          <section id="code-reference" className="scroll-mt-32 space-y-4 pt-2">
            <div className="flex items-center gap-2 font-mono text-[12.5px] uppercase tracking-widest text-[#7fc8ff]">
              <Code2 className="w-4 h-4" />
              <span>{tabs ? "Implementation & Configuration Snippets" : "Implementation Reference"}</span>
            </div>

            {tabs ? (
              <div className="relative flex flex-wrap items-center gap-2">
                {tabs.map((tab, idx) => (
                  <input
                    key={`input-${tab.label}`}
                    id={`${radioGroupName}-${idx}`}
                    type="radio"
                    name={radioGroupName}
                    defaultChecked={idx === 0}
                    className={TAB_INPUT_CLASSES[idx]}
                  />
                ))}

                {tabs.map((tab, idx) => (
                  <label
                    key={`label-${tab.label}`}
                    htmlFor={`${radioGroupName}-${idx}`}
                    className={`cursor-pointer select-none px-3.5 py-2 rounded-lg font-mono text-[12.5px] border transition-colors bg-[#0d1322] border-[#2f4b68] text-[#cce9ff]/80 hover:border-[#7fc8ff] hover:text-white ${TAB_LABEL_CHECKED_CLASSES[idx]}`}
                  >
                    {tab.label}
                  </label>
                ))}

                {tabs.map((tab, idx) => (
                  <div
                    key={`panel-${tab.label}`}
                    className={`w-full basis-full mt-2 hidden ${TAB_PANEL_CHECKED_CLASSES[idx]}`}
                  >
                    <CodeBlock language={tab.lang} title={tab.title} code={tab.code} />
                  </div>
                ))}
              </div>
            ) : (
              <CodeBlock language={doc.codeLang} title={doc.codeTitle} code={doc.code} />
            )}
          </section>

          {/* Continue Exploring Related Links */}
          {doc.related.length > 0 && (
            <section className="pt-6 border-t border-[#2f4b68]/50">
              <div className="font-mono text-[12.5px] uppercase tracking-wider text-[#7fc8ff] mb-4">
                Continue Exploring
              </div>
              <div className="flex flex-wrap gap-3">
                {doc.related.map((r) => (
                  <Link key={r.href} href={r.href} className="btn-secondary-dark py-2.5 px-4 text-[13px]">
                    {r.label} <ArrowUpRight className="w-4 h-4 text-[#7fc8ff]" />
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Prev / Next Article Navigation */}
          {(prevDoc || nextDoc) && (
            <nav
              aria-label="Article pagination"
              className="pt-6 border-t border-[#2f4b68]/50 grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              {prevDoc ? (
                <Link
                  href={`/docs/${prevDoc.slug}`}
                  className="group rounded-xl bg-[#0d1322] border border-[#2f4b68] hover:border-[#7fc8ff] p-5 transition-colors flex flex-col justify-between gap-2"
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11.5px] uppercase tracking-wider text-[#7fc8ff]/80">
                    <ArrowLeft className="w-3.5 h-3.5" /> Previous · {prevDoc.section}
                  </span>
                  <span className="font-display text-[18px] font-medium text-white group-hover:text-[#7fc8ff] transition-colors">
                    {prevDoc.title}
                  </span>
                </Link>
              ) : (
                <div className="hidden sm:block" />
              )}

              {nextDoc && (
                <Link
                  href={`/docs/${nextDoc.slug}`}
                  className="group rounded-xl bg-[#0d1322] border border-[#2f4b68] hover:border-[#7fc8ff] p-5 transition-colors flex flex-col items-end text-right justify-between gap-2"
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11.5px] uppercase tracking-wider text-[#7fc8ff]/80">
                    Next · {nextDoc.section} <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                  <span className="font-display text-[18px] font-medium text-white group-hover:text-[#7fc8ff] transition-colors">
                    {nextDoc.title}
                  </span>
                </Link>
              )}
            </nav>
          )}
        </article>
      </div>
    </div>
  );
}
