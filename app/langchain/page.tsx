import React from "react";
import { PRODUCTS } from "@/lib/site-data";
import { ProductPageTemplate } from "@/components/ProductPageTemplate";

export default function LangChainPage() {
  return <ProductPageTemplate spec={PRODUCTS["langchain"]} />;
}
