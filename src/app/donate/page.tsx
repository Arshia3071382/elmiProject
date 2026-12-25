"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Copy,
  Check,
  HeartHandshake,
  GraduationCap,
  Wrench,
  Compass,
  Users,
  Cpu,
  HandHeart,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Container from "./../../component/Container";

const BANK_INFO = {
  bankName: "بانک شهر",
  owner: "عرشیا مختاری",
  cardNumber: "5047-0616-7910-6167",
  sheba: "IR64-0610-0000-0700-1030-9745-80",
  logoSrc: "/image/banks.png",
};

const ALLOCATION_ITEMS = [
  {
    id: 1,
    title: "برگزاری کلاس‌های درسی و رفع اشکال با کیفیت بالاتر",
    description:
      "تقویت جلسات آموزشی، کارگاه‌های تمرینی و پشتیبانی منظم برای تثبیت مفاهیم پایه‌ای و پیشرفته.",
    icon: GraduationCap,
  },
  {
    id: 2,
    title: "ترمیم و بازسازی واحدهای آموزشی بخش علمی",
    description:
      "بهسازی فضاهای آموزشی، نورپردازی، آکوستیک و استانداردسازی محیط یادگیری متناسب با نیاز روز.",
    icon: Wrench,
  },
  {
    id: 3,
    title: "برگزاری اردوهای علمی متناسب با فضای انتخاب رشته دانش‌آموزان",
    description:
      "ایجاد تجربه میدانی و آشنایی واقعی با رشته‌ها و محیط‌های دانشگاهی برای ساختن آینده‌ای آگاهانه‌تر.",
    icon: Compass,
  },
  {
    id: 4,
    title: "استفاده از دبیران و مشاوران برتر جهت ارتقای سطح علمی دانش‌آموزان",
    description:
      "همکاری با اساتید مجرب و تیم مشاوره تحصیلی برای برنامه‌ریزی دقیق و پیگیری مستمر پیشرفت.",
    icon: Users,
  },
  {
    id: 5,
    title: "افزایش امکانات علمی متناسب با نیاز دانش‌آموزان",
    description:
      "تجهیز منابع کمک‌آموزشی، آزمایشگاه‌های شبیه‌سازی، بسترهای دیجیتال و ابزارهای نوین یادگیری.",
    icon: Cpu,
  },
  {
    id: 6,
    title: "کمک به دانش‌آموزان دارای محدودیت مالی",
    description:
      "تأمین بورسیه، شهریه و ملزومات آموزشی تا هیچ دانش‌آموزی به دلیل دغدغه مالی از مسیر علم باز نماند.",
    icon: HandHeart,
  },
];

const toPersianDigits = (value: string) =>
  value.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);

export default function DonatePage() {
  const [copiedField, setCopiedField] = useState<"card" | "sheba" | null>(null);

  const handleCopy = async (text: string, field: "card" | "sheba") => {
    const cleanText = text.replace(/[-\s]/g, "");
    try {
      await navigator.clipboard.writeText(cleanText);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2200);
    } catch {
      setCopiedField(null);
    }
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen mt-10 sm:mt-28 pb-16"
      style={{ backgroundColor: "#F8FAFC" }}
    >
      <Container>
        {/* هدر صفحه */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="text-center max-w-3xl mx-auto pt-6 pb-10"
        >
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold mb-4 border"
            style={{
              backgroundColor: "rgba(37, 99, 235, 0.08)",
              borderColor: "rgba(37, 99, 235, 0.2)",
              color: "#1F3A5F",
              fontFamily: "IRANSansXFaNum-Bold, iranBold, sans-serif",
            }}
          >
            <HeartHandshake className="w-4 h-4 text-red-600" />
            <span>حمایت از زیرساخت آموزشی مجموعه علمی منتظران</span>
          </div>

          <h1
            className="text-2xl sm:text-4xl font-black mb-3"
            style={{
              color: "#1F3A5F",
              fontFamily: "IRANSansXFaNum-Bold, iranBold, sans-serif",
            }}
          >
            مشارکت و کمک مالی به بخش علمی
          </h1>

          <p
            className="text-sm sm:text-base leading-relaxed"
            style={{
              color: "#475569",
              fontFamily: "IRANSansXFaNum-Regular, iranSans-r, sans-serif",
            }}
          >
            همراهی شما در توسعه آموزش باکیفیت، عدالت آموزشی و توانمندسازی نسل
            آینده، سرمایه‌ای ماندگار در مسیر علم و دانایی است.
          </p>
        </motion.section>

        {/* کارت بانکی قرمز بانک شهر */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className="max-w-xl mx-auto mb-14"
        >
          <div
            className="relative overflow-hidden rounded-3xl p-6 sm:p-10 text-white shadow-2xl border border-red-300/30"
            style={{
              background:
                "linear-gradient(135deg, #7F1D1D 0%, #B91C1C 48%, #DC2626 100%)",
            }}
          >
            {/* لایه‌های نوری پس‌زمینه کارت */}
            <div className="pointer-events-none absolute -top-20 -left-20 w-64 h-64 rounded-full bg-white/10 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-16 w-72 h-72 rounded-full bg-rose-950/40 blur-2xl" />

            {/* ردیف بالا: لوگوی بانک شهر و عنوان */}
            <div className="relative z-10 flex items-center justify-between gap-4 mb-8">
              <div className="flex items-center gap-3.5">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white shadow-lg flex items-center justify-center overflow-hidden border border-white/90 shrink-0">
                  <img
                    src={BANK_INFO.logoSrc}
                    alt={BANK_INFO.bankName}
                    className="w-full h-full object-cover scale-[1.55]"
                  />
                </div>
                <div>
                  <p className="text-xs text-red-100/90">حساب حمایتی بخش علمی</p>
                  <h2
                    className="text-lg sm:text-xl font-extrabold"
                    style={{ fontFamily: "IRANSansXFaNum-Bold, iranBold, sans-serif" }}
                  >
                    {BANK_INFO.bankName}
                  </h2>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 text-[11px] bg-white/15 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 shrink-0">
                <ShieldCheck className="w-3.5 h-3.5" />
                واریز مستقیم
              </span>
            </div>

            {/* شماره کارت */}
            <div className="relative z-10 mb-5">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs text-red-100/90">شماره کارت</span>
                <button
                  type="button"
                  onClick={() => handleCopy(BANK_INFO.cardNumber, "card")}
                  className="inline-flex items-center gap-1.5 text-xs bg-white/15 hover:bg-white/25 transition px-3 py-1 rounded-lg border border-white/20"
                >
                  {copiedField === "card" ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-300" />
                      <span>کپی شد</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>کپی کارت</span>
                    </>
                  )}
                </button>
              </div>
              <div
                dir="ltr"
                className="text-xl sm:text-2xl font-black tracking-[0.18em] text-center py-3 px-4 rounded-2xl bg-black/20 border border-white/15 select-all"
              >
                {toPersianDigits(BANK_INFO.cardNumber)}
              </div>
            </div>

            {/* شماره شبا */}
            <div className="relative z-10 mb-7">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs text-red-100/90">شماره شبا (IBAN)</span>
                <button
                  type="button"
                  onClick={() => handleCopy(BANK_INFO.sheba, "sheba")}
                  className="inline-flex items-center gap-1.5 text-xs bg-white/15 hover:bg-white/25 transition px-3 py-1 rounded-lg border border-white/20"
                >
                  {copiedField === "sheba" ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-300" />
                      <span>کپی شد</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>کپی شبا</span>
                    </>
                  )}
                </button>
              </div>
              <div
                dir="ltr"
                className="text-sm sm:text-base font-bold tracking-wider text-center py-2.5 px-4 rounded-2xl bg-black/20 border border-white/15 select-all"
              >
                {BANK_INFO.sheba}
              </div>
            </div>

            {/* نام صاحب کارت */}
            <div className="relative z-10 flex items-center justify-between pt-4 border-t border-white/20">
              <span className="text-xs text-red-100/85">صاحب حساب</span>
              <span
                className="text-base sm:text-lg font-extrabold"
                style={{ fontFamily: "IRANSansXFaNum-Bold, iranBold, sans-serif" }}
              >
                {BANK_INFO.owner}
              </span>
            </div>
          </div>
        </motion.section>

        {/* بخش رسمی محل مصرف کمک‌های مالی */}
        <section className="max-w-5xl mx-auto mb-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-red-700 bg-red-50 border border-red-200/70 px-3 py-1 rounded-full mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>شفافیت و اولویت‌بندی</span>
              </div>
              <h2
                className="text-xl sm:text-2xl font-black"
                style={{
                  color: "#1F3A5F",
                  fontFamily: "IRANSansXFaNum-Bold, iranBold, sans-serif",
                }}
              >
                مسیر مصرف و اولویت‌های تخصیص کمک‌های مالی
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500">
              تمامی حمایت‌ها به‌صورت هدفمند در محورهای زیر هزینه می‌شوند
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {ALLOCATION_ITEMS.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: index * 0.06 }}
                  className="group relative rounded-2xl p-5 border shadow-sm hover:shadow-md transition-all duration-300"
                  style={{
                    backgroundColor: "rgba(255, 255, 255, 0.9)",
                    borderColor: "#E2E8F0",
                  }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-11 h-11 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center text-red-700 group-hover:bg-red-600 group-hover:text-white transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                      ۰{item.id}
                    </span>
                  </div>

                  <h3
                    className="text-base font-extrabold mb-2 leading-snug"
                    style={{
                      color: "#1F3A5F",
                      fontFamily: "IRANSansXFaNum-Bold, iranBold, sans-serif",
                    }}
                  >
                    {item.title}
                  </h3>

                  <p
                    className="text-xs sm:text-sm leading-relaxed"
                    style={{
                      color: "#475569",
                      fontFamily: "IRANSansXFaNum-Regular, iranSans-r, sans-serif",
                    }}
                  >
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* حدیث مشهور با خط نستعلیق */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45 }}
          className="max-w-3xl mx-auto"
        >
          <div className="rounded-3xl bg-white border border-slate-200/90 shadow-sm px-6 py-8 sm:px-10 text-center relative overflow-hidden">
            <div className="w-12 h-1 rounded-full bg-red-600/80 mx-auto mb-5" />

            <p
              className="text-3xl sm:text-5xl text-slate-900 leading-[1.9] mb-3"
              style={{
                fontFamily:
                  '"IranNastaliq", "Adobe Naskh", "Noto Nastaliq Urdu", serif',
              }}
            >
              زَکَاةُ الْعِلْمِ نَشْرُهُ
            </p>

            <p
              className="text-sm sm:text-base font-bold text-slate-700 mb-1"
              style={{ fontFamily: "IRANSansXFaNum-Bold, iranBold, sans-serif" }}
            >
              «زکاتِ دانش، نشر و گسترش آن است.»
            </p>
            <p className="text-xs text-slate-400">
              حدیث مشهور منسوب به امیرالمؤمنین علی (ع)
            </p>
          </div>
        </motion.section>
      </Container>
    </div>
  );
}