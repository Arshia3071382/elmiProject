"use client";

import React, { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import Container from "@/component/Container";

interface VlogItem {
  id: string;
  tag: string;
  title: string;
  description: string;
  videoSrc: string;
  poster: string;
  accent: "sky" | "emerald";
}

const VLOGS: VlogItem[] = [
  {
    id: "pardis-park",
    tag: "اردوی علمی",
    title: "پارک علم و فناوری پردیس",
    description: "ورود به دنیای فناوری‌های پیشرفته",
    videoSrc:
      "https://wizokzzmzlxwobjycaqt.supabase.co/storage/v1/object/public/video/pardis.mp4",
    poster: "/image/about/ordoP.jpg",
    accent: "sky",
  },
  {
    id: "nitrogen-friday",
    tag: "آزمایشگاه میدانی",
    title: "جمعه انفجارات نیتروژنی",
    description: "تست موشک نیتروژنی و فیزیک کاربردی",
    videoSrc:
      "https://wizokzzmzlxwobjycaqt.supabase.co/storage/v1/object/public/video/nit.mp4",
    poster: "/image/about/ordoP2.jpg",
    accent: "emerald",
  },
];

function VlogEditorialCard({
  item,
  reversedMobile = false,
  offsetClass = "",
}: {
  item: VlogItem;
  reversedMobile?: boolean;
  offsetClass?: string;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const card = cardRef.current;
    const video = videoRef.current;
    if (!card || !video) return;

    const thresholds = Array.from({ length: 21 }, (_, i) => i / 20);

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        const ratio = entry.isIntersecting ? entry.intersectionRatio : 0;
        const charged = Math.min(100, Math.round((ratio / 0.65) * 100));
        setProgress(charged);

        if (entry.isIntersecting && ratio >= 0.35) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: thresholds },
    );

    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isMuted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
    if (video.paused) {
      video.play().catch(() => {});
    }
  };

  const isSky = item.accent === "sky";

  return (
    <article
      ref={cardRef}
      className={`group relative flex items-center gap-4 sm:gap-5 rounded-[2rem] bg-white p-3 sm:p-4 border border-slate-200/80 shadow-[0_8px_30px_rgb(15,23,42,0.04)] transition-all duration-500 ${offsetClass}`}
    >
      {/* هاله نرم بسیار ملایم در پشت کارت */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-2 -z-10 rounded-[2.4rem] blur-2xl transition-opacity duration-500 ${
          progress > 20 ? "opacity-55" : "opacity-15"
        } ${
          isSky
            ? "bg-gradient-to-br from-sky-100/80 via-transparent to-cyan-50/50"
            : "bg-gradient-to-br from-emerald-100/80 via-transparent to-teal-50/50"
        }`}
      />

      {/* ویدیوی عمودی جمع‌وجور */}
      <div
        className={`relative w-28 sm:w-36 shrink-0 aspect-[9/16] overflow-hidden rounded-[1.4rem] bg-slate-900 ${
          reversedMobile ? "order-2" : "order-1"
        }`}
      >
        <video
          ref={videoRef}
          src={item.videoSrc}
          poster={item.poster}
          autoPlay
          loop
          muted={isMuted}
          playsInline
          preload="metadata"
          disablePictureInPicture
          controlsList="nodownload noplaybackrate noremoteplayback"
          onError={() => console.error("خطا در بارگذاری ویدیو:", item.videoSrc)}
          className="h-full w-full object-cover pointer-events-none"
        />

        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? "فعال کردن صدا" : "قطع کردن صدا"}
          className="absolute bottom-2 left-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-white/85 text-slate-800 backdrop-blur-md transition hover:bg-white cursor-pointer"
        >
          {isMuted ? (
            <VolumeX className="h-3.5 w-3.5" />
          ) : (
            <Volume2
              className={`h-3.5 w-3.5 ${isSky ? "text-sky-600" : "text-emerald-600"}`}
            />
          )}
        </button>
      </div>

      {/* متن مینیمال + نوار پیشرفت ظریف */}
      <div
        className={`min-w-0 flex-1 py-1 text-right ${
          reversedMobile ? "order-1" : "order-2"
        }`}
      >
        <span
          className={`inline-block text-[11px] font-[iranBold] mb-1.5 ${
            isSky ? "text-sky-600" : "text-emerald-600"
          }`}
        >
          {item.tag}
        </span>

        <h3 className="text-base sm:text-xl font-[iranBold] text-slate-900 leading-snug mb-1.5">
          {item.title}
        </h3>

        <p className="text-xs sm:text-sm font-[iranSans-r] text-slate-500 leading-relaxed mb-4">
          {item.description}
        </p>

        {/* نوار پیشرفت شارژی بسیار نازک */}
        <div className="h-[3px] w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-[width] duration-300 ease-out ${
              isSky
                ? "bg-gradient-to-l from-sky-500 to-cyan-300"
                : "bg-gradient-to-l from-emerald-500 to-teal-300"
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </article>
  );
}

export default function RecentVlogsSection() {
  return (
    <section
      dir="rtl"
      aria-label="تازه‌ترین قاب‌های منتظران"
      className="relative py-12 sm:py-16 bg-white overflow-x-clip"
    >
      <Container>
        <div className="text-center max-w-xl mx-auto mb-8 sm:mb-11">
          <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-sky-50 border border-sky-200/70 text-sky-800 text-xs font-[iranBold] mb-2.5">
            فعالیت‌های اخیر
          </span>
          <h2 className="text-2xl sm:text-3xl font-[iranBold] text-slate-900 mb-2">
            تازه‌ترین قاب‌های منتظران
          </h2>
          <p className="text-xs sm:text-sm font-[iranSans-r] text-slate-500">
            پخش خودکار با اسکرول؛ برای شنیدن صدا لمس کنید
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 items-start">
          <VlogEditorialCard item={VLOGS[0]} reversedMobile={false} />
          <VlogEditorialCard
            item={VLOGS[1]}
            reversedMobile={true}
            offsetClass="lg:mt-6"
          />
        </div>
      </Container>
    </section>
  );
}