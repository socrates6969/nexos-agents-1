import React from "react";
import { notFound } from "next/navigation";
import { PRODUCTS } from "@/lib/site-data";
import { ProductPageTemplate } from "@/components/ProductPageTemplate";

const LANGSMITH_SLUGS = [
  "engine",
  "observability",
  "evaluation",
  "sandboxes",
  "agent-server",
  "managed-agents",
  "fleet",
  "llm-gateway",
];

export function generateStaticParams() {
  return LANGSMITH_SLUGS.map((slug) => ({ slug }));
}

export default async function LangSmithProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const spec = PRODUCTS[`langsmith/${slug}`];
  if (!spec) notFound();
  return <ProductPageTemplate spec={spec} />;
}
