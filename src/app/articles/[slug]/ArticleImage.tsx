"use client";

import React, { useState } from "react";
import type { TextDirection } from "./../../../../models/Article";

interface ArticleImageProps {
  src: string;
  alt: string;
  caption?: string;
  dir: TextDirection;
  alignClass: string;
}

export function ArticleImage({
  src,
  alt,
  caption,
  dir,
  alignClass,
}: ArticleImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <figure
        dir={dir}
        className="my-5 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-900"
      >
        <p className="font-bold mb-1">تصویر از لینک خارجی بارگذاری نشد</p>
        <a
          href={src}
          target="_blank"
          rel="noopener noreferrer"
          dir="ltr"
          className="inline-block break-all text-[11px] underline opacity-80 hover:opacity-100"
        >
          {src}
        </a>
        {caption && (
          <figcaption className={`mt-2 ${alignClass}`}>{caption}</figcaption>
        )}
      </figure>
    );
  }

  return (
    <figure
      dir={dir}
      className="my-6 flex flex-col items-center justify-center gap-2.5 overflow-hidden rounded-2xl border border-border bg-bg/60 p-3 sm:p-4"
    >
      <div className="flex w-full items-center justify-center overflow-hidden rounded-xl bg-surface/50">
        <img
          src={src}
          alt={caption || alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-auto w-auto max-h-[460px] max-w-full rounded-xl object-contain"
        />
      </div>
      {caption && (
        <figcaption
          className={`w-full px-1 text-xs sm:text-sm text-text-secondary leading-relaxed ${alignClass}`}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
}