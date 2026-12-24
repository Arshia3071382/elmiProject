"use client";

import { Trophy, Award, ChevronLeft, Sparkles, BookOpen } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";

export default function EliteLeaguePublicPage() {
  return (
    <div
      dir="rtl"
      className="max-w-5xl mx-auto px-4 sm:px-6 py-12 font-[iranBold] mt-16 md:mt-20 overflow-x-hidden"
    >
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-300 text-white mb-4 shadow-lg shadow-amber-500/20">
            <Trophy className="w-8 h-8" />
          </div>
          <h1 className="text-3xl md:text-4xl font-black text-gray-900 mb-3 font-iranBold">
            سامانه رقابت‌های علمی
          </h1>
          <p className="text-gray-500 text-sm md:text-base font-[iranSans-r]">
            لطفاً لیگ مورد نظر خود را برای مشاهده جدول رتبه‌بندی انتخاب کنید
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <Link href="/elite-league/table" className="block">
            <motion.div
              whileHover={{ y: -6, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className="group cursor-pointer relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-500 via-amber-600 to-amber-700 text-white p-8 shadow-xl shadow-amber-500/20 border border-amber-400/30 flex flex-col justify-between min-h-[260px] transition-all duration-300"
            >
              <div className="absolute -left-10 -top-10 w-36 h-36 bg-yellow-300/20 rounded-full blur-2xl group-hover:bg-yellow-300/30 transition-all" />

              <div className="relative z-10 flex items-start justify-between">
                <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/30 group-hover:scale-110 transition-transform">
                  <Trophy className="w-7 h-7 text-yellow-200" />
                </div>
                <span className="px-3.5 py-1 rounded-full text-xs font-semibold bg-white/20 text-white backdrop-blur-md font-[iranSans-r] border border-white/20">
                  سطح برتر
                </span>
              </div>

              <div className="relative z-10 mt-8">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-5 h-5 text-yellow-200 animate-pulse" />
                  <h2 className="text-2xl sm:text-3xl font-black tracking-wide font-iranBold text-transparent bg-clip-text bg-gradient-to-r from-yellow-100 via-amber-200 to-amber-400 drop-shadow-[0_2px_8px_rgba(217,119,6,0.4)] py-1">
                    لیگ نخبگان علمی
                  </h2>
                </div>
                <p className="text-amber-100 text-sm font-[iranSans-r] leading-relaxed">
                  جدول رتبه‌بندی دانش‌آموزان برتر و ممتاز کل مجموعه‌های علمی
                </p>

                <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/15">
                  <span className="text-xs font-bold text-amber-200 font-[iranSans-r]">
                    مشاهده جدول نخبگان
                  </span>
                  <div className="w-9 h-9 rounded-full bg-white text-amber-600 flex items-center justify-center group-hover:bg-amber-100 transition-all shadow-md">
                    <ChevronLeft className="w-5 h-5" />
                  </div>
                </div>
              </div>
            </motion.div>
          </Link>

          <Link href="/league/grade" className="block">
            <motion.div
              whileHover={{ y: -6, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className="group cursor-pointer relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-blue-700 to-sky-600 text-white p-8 shadow-xl shadow-blue-600/20 border border-sky-400/30 flex flex-col justify-between min-h-[260px] transition-all duration-300"
            >
              <div className="absolute -left-10 -top-10 w-36 h-36 bg-sky-300/20 rounded-full blur-2xl group-hover:bg-sky-300/30 transition-all" />

              <div className="relative z-10 flex items-start justify-between">
                <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/30 group-hover:scale-110 transition-transform">
                  <Award className="w-7 h-7 text-sky-200" />
                </div>
                <span className="px-3.5 py-1 rounded-full text-xs font-semibold bg-white/20 text-white backdrop-blur-md font-[iranSans-r] border border-white/20">
                  تفکیک پایه
                </span>
              </div>

              <div className="relative z-10 mt-8">
                <div className="flex items-center gap-2 mb-2">
                  <BookOpen className="w-5 h-5 text-sky-200" />
                  <h2 className="text-2xl font-black font-iranBold text-white">
                    لیگ علمی پایه
                  </h2>
                </div>
                <p className="text-blue-100 text-sm font-[iranSans-r] leading-relaxed">
                  مشاهده امتیازات و رقابت‌های علمی به تفکیک پایه‌های تحصیلی
                </p>

                <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/15">
                  <span className="text-xs font-bold text-sky-200 font-[iranSans-r]">
                    ورود به جدول پایه‌ها
                  </span>
                  <div className="w-9 h-9 rounded-full bg-white text-blue-700 flex items-center justify-center group-hover:bg-sky-100 transition-all shadow-md">
                    <ChevronLeft className="w-5 h-5" />
                  </div>
                </div>
              </div>
            </motion.div>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
