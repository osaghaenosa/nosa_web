"use client";

import { useState } from "react";
import { PLACEHOLDERS, PORTRAIT_URL } from "@/lib/portfolio-data";

export function PortraitImg({
  alt,
  width,
  height,
  fallback = PLACEHOLDERS.avatar,
}: {
  alt: string;
  width: number;
  height: number;
  fallback?: string;
}) {
  const [src, setSrc] = useState(PORTRAIT_URL);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      onError={() => {
        if (src !== fallback) setSrc(fallback);
      }}
    />
  );
}
