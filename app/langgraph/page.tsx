import React from "react";
import { PRODUCTS } from "@/lib/site-data";
import { ProductPageTemplate } from "@/components/ProductPageTemplate";

export default function LangGraphPage() {
  return <ProductPageTemplate spec={PRODUCTS["langgraph"]} />;
}
