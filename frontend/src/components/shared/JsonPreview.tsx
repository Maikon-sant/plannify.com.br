"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";

interface JsonPreviewProps {
  data: unknown;
  maxHeight?: string;
}

export function JsonPreview({ data, maxHeight = "400px" }: JsonPreviewProps) {
  const formatted = JSON.stringify(data, null, 2);

  return (
    <div
      className="bg-slate-950 rounded-lg overflow-auto text-sm font-mono"
      style={{ maxHeight }}
    >
      <pre className="p-4 text-slate-300 whitespace-pre-wrap break-all">
        {formatted}
      </pre>
    </div>
  );
}
