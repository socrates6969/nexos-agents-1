import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PRODUCTS, type ProductSpec } from "@/lib/site-data";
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
] as const;

function getLangSmithProduct(slug: string): ProductSpec | undefined {
  const key = `langsmith/${slug}`;
  if (!Object.prototype.hasOwnProperty.call(PRODUCTS, key)) {
    return undefined;
  }
  return PRODUCTS[key];
}

export function generateStaticParams() {
  return LANGSMITH_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const spec = getLangSmithProduct(slug);
  if (!spec) {
    return {
      title: "Product Not Found | Nexos",
      description: "The requested Nexos Control Plane module could not be found.",
    };
  }
  const title = `${spec.badge} — ${spec.headline} | Nexos`;
  return {
    title,
    description: spec.subheadline,
    openGraph: {
      title,
      description: spec.subheadline,
    },
  };
}

export default async function LangSmithProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const spec = getLangSmithProduct(slug);
  if (!spec) notFound();
  return <ProductPageTemplate spec={spec} />;
}
