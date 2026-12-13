import React from "react";
import { PRODUCTS } from "@/lib/site-data";
import { ProductPageTemplate } from "@/components/ProductPageTemplate";

export default function DeepAgentsPage() {
  return <ProductPageTemplate spec={PRODUCTS["deep-agents"]} />;
}
