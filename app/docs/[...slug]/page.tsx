import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { DOC_PAGES } from "@/lib/site-data";
import { CodeBlock } from "@/components/CodeBlock";

export function generateStaticParams() {
  return Object.keys(DOC_PAGES).map((key) => ({
    slug: key.split("/"),
  }));
}

export default async function DocDetailPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const key = slug.join("/");
  const doc = DOC_PAGES[key];
  if (!doc) notFound();

  const allDocs = Object.values(DOC_PAGES);

  return (
    <div className="pt-[108px] bg-[#030710] text-[#e5f4ff] min-h-screen">
      <div className="max-w-[1380px] mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Mintlify-Style Sticky Left Docs Sidebar */}
        <aside className="lg:col-span-3 space-y-6">
          <Link
            href="/docs"
            className="inline-flex items-center gap-2 font-mono text-[13.5px] text-[#7fc8ff] hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" /> All Documentation
          </Link>
          <div className="rounded-xl bg-[#0d1322] border border-[#2f4b68] p-4 space-y-1">
            <div className="font-mono text-[12px] uppercase tracking-wider text-[#7fc8ff]/75 px-3 py-2">
              Documentation Pages
            </div>
            {allDocs.map((d) => {
              const active = d.slug === key;
              return (
                <Link
                  key={d.slug}
                  href={`/docs/${d.slug}`}
                  className={`block px-3 py-2.5 rounded-lg font-mono text-[13.5px] transition-colors ${
                    active
                      ? "bg-[#006ddd] text-white font-semibold"
                      : "text-[#cce9ff]/75 hover:text-white hover:bg-[#161f34]"
                  }`}
                >
                  {d.title}
                </Link>
              );
            })}
          </div>
        </aside>

        {/* Main Technical Article */}
        <article className="lg:col-span-9 space-y-10 max-w-4xl">
          <div className="space-y-4 pb-8 border-b border-[#2f4b68]/50">
            <div className="font-mono text-[13px] uppercase tracking-widest text-[#7fc8ff]">
              {doc.section}
            </div>
            <h1 className="font-display text-[40px] sm:text-[52px] font-light text-white leading-tight">
              {doc.title}
            </h1>
            <p className="text-[18.5px] text-[#cce9ff]/85 leading-relaxed">{doc.description}</p>
          </div>

          {/* Key Highlights Box */}
          <div className="rounded-2xl bg-[#0d1322] border border-[#2f4b68] p-6 space-y-3">
            <div className="font-mono text-[13px] uppercase tracking-wider text-[#7fc8ff]">
              Key Capabilities
            </div>
            <ul className="space-y-2.5">
              {doc.highlights.map((h) => (
                <li key={h} className="flex items-start gap-3 text-[16px] text-[#e5f4ff]/90">
                  <CheckCircle2 className="w-5 h-5 text-[#7fc8ff] shrink-0 mt-0.5" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Structured Technical Sections */}
          <div className="space-y-8">
            {doc.sections.map((s) => (
              <div key={s.heading} className="space-y-3">
                <h2 className="font-display text-[28px] font-normal text-white">{s.heading}</h2>
                <p className="text-[16.5px] text-[#cce9ff]/85 leading-relaxed">{s.body}</p>
                {s.bullets && (
                  <ul className="space-y-2.5 pt-2 pl-1">
                    {s.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-3 text-[15.5px] text-[#e5f4ff]/85">
                        <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-[#7fc8ff] shrink-0" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>

          {/* Syntax-Highlighted Code Reference */}
          <CodeBlock language={doc.codeLang} title={doc.codeTitle} code={doc.code} />

          {/* Related Links */}
          <div className="pt-6 border-t border-[#2f4b68]/50">
            <div className="font-mono text-[13px] uppercase tracking-wider text-[#7fc8ff] mb-4">
              Continue Exploring
            </div>
            <div className="flex flex-wrap gap-3">
              {doc.related.map((r) => (
                <Link key={r.href} href={r.href} className="btn-secondary-dark">
                  {r.label} <ArrowUpRight className="w-4 h-4 text-[#7fc8ff]" />
                </Link>
              ))}
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
