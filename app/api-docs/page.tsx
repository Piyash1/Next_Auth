"use client";

import dynamic from "next/dynamic";
import "swagger-ui-react/swagger-ui.css";

// Dynamic import to avoid SSR issues with swagger-ui-react
const SwaggerUI = dynamic(
  () => import("swagger-ui-react").then((mod) => mod.default),
  { ssr: false }
);

export default function ApiDocsPage() {
  return (
    <div className="min-h-screen bg-[#050505]">
      <SwaggerUI url="/swagger.json" />
    </div>
  );
}
