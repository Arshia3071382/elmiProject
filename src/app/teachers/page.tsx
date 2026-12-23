"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  BookOpen,
  Award,
  ExternalLink,
  GraduationCap,
  Tag,
  ChevronLeft,
} from "lucide-react";
import Container from "@/component/Container";
import Image from "next/image";
import aparat from "./../../../public/image/Aparat_Icon.png";

export interface TeacherCourse {
  title: string;
  url: string;
}

export interface Teacher {
  id: string;
  name: string;
  role: string;
  subject: string;
  avatar: string;
  bio: string;
  education: string;
  articlesCount: number;
  experienceYears: number;
  achievements: string[];
  recentTopics: string[];
  email: string;
  teachingSampleUrl: string;
  courses: TeacherCourse[];
}

interface ApiTeacher {
  _id: string;
  name: string;
  role: string;
  subject: string;
  avatar: string;
  bio?: string;
  education?: string;
  articlesCount?: number;
  experienceYears?: number;
  achievements?: string[];
  recentTopics?: string[];
  email?: string;
  teachingSampleUrl?: string;
  courses?: TeacherCourse[];
}

export default function TeachersSection() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchTeachers = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await fetch("/api/teachers", {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`خطا در دریافت اطلاعات اساتید: ${response.status}`);
        }
        const result = await response.json();
        if (!result.success || !Array.isArray(result.data)) {
          throw new Error("ساختار اطلاعات دریافتی از سرور صحیح نیست");
        }
        const formattedTeachers: Teacher[] = result.data.map(
          (teacher: ApiTeacher) => ({
            id: teacher._id,
            name: teacher.name || "",
            role: teacher.role || "",
            subject: teacher.subject || "",
            avatar: teacher.avatar || "/default-avatar.png",
            bio: teacher.bio || "",
            education: teacher.education || "",
            articlesCount: teacher.articlesCount ?? 0,
            experienceYears: teacher.experienceYears ?? 0,
            achievements: Array.isArray(teacher.achievements)
              ? teacher.achievements
              : [],
            recentTopics: Array.isArray(teacher.recentTopics)
              ? teacher.recentTopics
              : [],
            email: teacher.email || "",
            teachingSampleUrl: teacher.teachingSampleUrl || "",
            courses: Array.isArray(teacher.courses)
              ? teacher.courses
                  .filter((course) => course && course.title && course.url)
                  .map((course) => ({
                    title: course.title,
                    url: course.url,
                  }))
              : [],
          }),
        );
        setTeachers(formattedTeachers);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        console.error("Error fetching teachers:", err);
        setError(
          err instanceof Error ? err.message : "خطا در دریافت اطلاعات اساتید",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchTeachers();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!selectedTeacher) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedTeacher(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedTeacher]);

  return (
    <section dir="rtl" id="teachers" className="py-16 sm:py-24">
      <Container>
        {/* Header */}
        <div className="text-center mb-12">
          <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-teal-50 border border-teal-200/80 text-teal-700 text-xs font-['iranBold'] mb-3">
            کادر علمی و استادان
          </span>
          <h2 className="text-2xl sm:text-3xl font-['iranBold'] text-slate-900 mb-2">
            معرفی اساتید و دبیران
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            بهره‌گیری از دانش برترین اساتید و متخصصین علمی
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="w-9 h-9 rounded-full border-4 border-teal-100 border-t-cyan-600 animate-spin mb-3" />
            <p className="text-sm text-slate-600 font-['iranSans-r']">
              در حال دریافت اطلاعات اساتید...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-12 h-12 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center mb-3">
              <X className="w-5 h-5 text-rose-500" />
            </div>
            <h3 className="text-base font-['iranBold'] text-rose-700 mb-1">
              دریافت اطلاعات با خطا مواجه شد
            </h3>
            <p className="text-xs text-slate-600 max-w-md">{error}</p>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && teachers.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mb-4">
              <GraduationCap className="w-6 h-6 text-emerald-600" />
            </div>
            <h3 className="text-lg font-['iranBold'] text-slate-900 mb-1">
              هنوز استادی برای نمایش ثبت نشده است
            </h3>
            <p className="text-xs sm:text-sm text-slate-600">
              به زودی اساتید گرانقدر به این بخش اضافه خواهند شد.
            </p>
          </div>
        )}

        {/* Teachers Grid */}
        {!loading && !error && teachers.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {teachers.map((teacher) => (
              <article
                key={teacher.id}
                className="group relative flex flex-col overflow-hidden rounded-[2rem] bg-white border border-emerald-100 shadow-sm hover:shadow-xl hover:shadow-cyan-900/10 hover:border-cyan-300 hover:-translate-y-1.5 transition-all duration-300"
              >
                {/* نوار و هاله رنگی بالای کارت */}
                <div className="relative pt-6 px-6 pb-4 bg-gradient-to-b from-emerald-50/80 via-cyan-50/40 to-white">
                  <div className="relative mx-auto w-36 h-44 rounded-3xl p-[2.5px] bg-gradient-to-br from-emerald-300 via-teal-400 to-cyan-500 shadow-md shadow-cyan-500/15 group-hover:shadow-cyan-500/25 transition-shadow duration-300">
                    <div className="relative w-full h-full rounded-[21px] overflow-hidden bg-slate-100">
                      <img
                        src={teacher.avatar || "/default-avatar.png"}
                        alt={teacher.name}
                        loading="lazy"
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                        onError={(event) => {
                          const image = event.currentTarget;
                          if (image.src.endsWith("/default-avatar.png")) return;
                          image.src = "/default-avatar.png";
                        }}
                      />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-slate-900/35 to-transparent" />
                      {teacher.experienceYears > 0 && (
                        <span className="absolute bottom-2 right-2 px-2.5 py-0.5 rounded-full bg-white/95 text-teal-800 text-[10px] font-['iranBold'] shadow-sm">
                          {teacher.experienceYears} سال سابقه
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* اطلاعات دبیر */}
                <div className="flex flex-1 flex-col items-center text-center px-6 pb-6 pt-1">
                  <h3 className="text-lg font-['iranBold'] text-slate-900 mb-1">
                    {teacher.name}
                  </h3>

                  {teacher.role && (
                    <p className="text-xs text-slate-500 mb-3">
                      {teacher.role}
                    </p>
                  )}

                  {teacher.subject && (
                    <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-cyan-50 border border-cyan-200/80 text-cyan-800 text-xs font-['iranBold'] mb-5">
                      {teacher.subject}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedTeacher(teacher)}
                    className="mt-auto w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-['iranBold'] text-xs shadow-sm shadow-cyan-700/15 transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>اطلاعات تکمیلی</span>
                    <ChevronLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Modal */}
        {selectedTeacher && (
          <div
            className="fixed inset-0 z-[110] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <div
              onClick={() => setSelectedTeacher(null)}
              className="absolute inset-0 bg-slate-900/45"
            />

            <div
              dir="rtl"
              className="relative w-full max-w-xl bg-white border border-teal-100 rounded-3xl shadow-xl overflow-hidden z-10 max-h-[88vh] flex flex-col font-['iranSans-r']"
            >
              <button
                type="button"
                onClick={() => setSelectedTeacher(null)}
                className="absolute top-4 left-4 z-20 p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
                aria-label="بستن"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Header */}
              <div className="p-6 bg-gradient-to-l from-emerald-50/80 via-white to-cyan-50/80 border-b border-slate-100 flex items-center gap-4">
                <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-cyan-200 bg-slate-100 shrink-0">
                  <img
                    src={selectedTeacher.avatar || "/default-avatar.png"}
                    alt={selectedTeacher.name}
                    className="w-full h-full object-cover"
                    onError={(event) => {
                      const image = event.currentTarget;
                      if (image.src.endsWith("/default-avatar.png")) return;
                      image.src = "/default-avatar.png";
                    }}
                  />
                </div>
                <div className="min-w-0">
                  {selectedTeacher.subject && (
                    <span className="inline-block px-2.5 py-0.5 rounded-md bg-cyan-50 border border-cyan-200 text-cyan-800 text-[10px] font-['iranBold'] mb-1">
                      {selectedTeacher.subject}
                    </span>
                  )}
                  <h3 className="text-xl font-['iranBold'] text-slate-900 truncate">
                    {selectedTeacher.name}
                  </h3>
                  {selectedTeacher.role && (
                    <p className="text-xs text-slate-500">
                      {selectedTeacher.role}
                    </p>
                  )}
                </div>
              </div>

              {/* Body */}
              <div className="p-6 space-y-5 overflow-y-auto">
                {selectedTeacher.bio && (
                  <div>
                    <h4 className="text-xs font-['iranBold'] text-slate-800 mb-1.5">
                      توضیحات و بیوگرافی
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50/80 p-3.5 rounded-2xl border border-slate-100">
                      {selectedTeacher.bio}
                    </p>
                  </div>
                )}

                {selectedTeacher.education && (
                  <div className="flex items-center gap-3 p-3 rounded-2xl bg-cyan-50/70 border border-cyan-100">
                    <GraduationCap className="w-5 h-5 text-cyan-700 shrink-0" />
                    <div>
                      <div className="text-[10px] text-cyan-700 font-['iranBold'] mb-0.5">
                        مدرک تحصیلی
                      </div>
                      <div className="text-xs font-['iranBold'] text-slate-900">
                        {selectedTeacher.education}
                      </div>
                    </div>
                  </div>
                )}

                {(selectedTeacher.articlesCount > 0 ||
                  selectedTeacher.experienceYears > 0) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {selectedTeacher.articlesCount > 0 && (
                      <div className="flex items-center gap-3 p-3 rounded-2xl bg-emerald-50/70 border border-emerald-100">
                        <BookOpen className="w-5 h-5 text-emerald-700 shrink-0" />
                        <div>
                          <div className="text-sm font-['iranBold'] text-slate-900">
                            {selectedTeacher.articlesCount}
                          </div>
                          <div className="text-[10px] text-slate-600">
                            مقاله منتشر شده
                          </div>
                        </div>
                      </div>
                    )}
                    {selectedTeacher.experienceYears > 0 && (
                      <div className="flex items-center gap-3 p-3 rounded-2xl bg-teal-50/70 border border-teal-100">
                        <GraduationCap className="w-5 h-5 text-teal-700 shrink-0" />
                        <div>
                          <div className="text-sm font-['iranBold'] text-slate-900">
                            {selectedTeacher.experienceYears}
                          </div>
                          <div className="text-[10px] text-slate-600">
                            سال سابقه تدریس
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {selectedTeacher.teachingSampleUrl && (
                  <a
                    href={selectedTeacher.teachingSampleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-rose-50/70 border border-rose-100 hover:bg-rose-50 transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-white flex items-center justify-center border border-rose-100">
                        <Image
                          src={aparat}
                          alt="aparatLogo"
                          className="w-7 h-7 object-contain"
                        />
                      </div>
                      <div>
                        <div className="text-sm font-['iranBold'] text-rose-800">
                          مشاهده نمونه تدریس
                        </div>
                        <div className="text-[10px] text-rose-600 mt-0.5">
                          مشاهده ویدئوی تدریس استاد در آپارات
                        </div>
                      </div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-rose-600 group-hover:-translate-x-1 transition-transform" />
                  </a>
                )}

                {selectedTeacher.courses.length > 0 && (
                  <div>
                    <h4 className="flex items-center gap-1.5 text-xs font-['iranBold'] text-slate-800 mb-2.5">
                      <BookOpen className="w-4 h-4 text-cyan-700" />
                      <span>دوره‌های آموزشی</span>
                    </h4>
                    <div className="space-y-2">
                      {selectedTeacher.courses.map((course, index) => (
                        <div
                          key={`${course.title}-${index}`}
                          className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50/80 border border-slate-100"
                        >
                          <span className="text-xs font-['iranBold'] text-slate-900 truncate">
                            {course.title}
                          </span>
                          <a
                            href={course.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="shrink-0 px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-cyan-700 text-white text-[10px] font-['iranBold'] transition-colors flex items-center gap-1"
                          >
                            <span>مشاهده دوره</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedTeacher.recentTopics.length > 0 && (
                  <div>
                    <h4 className="text-xs font-['iranBold'] text-slate-800 mb-2 flex items-center gap-1.5">
                      <Tag className="w-4 h-4 text-teal-700" />
                      <span>حوزه‌های تخصصی و پژوهشی</span>
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedTeacher.recentTopics.map((topic, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 rounded-full bg-emerald-50/80 border border-emerald-200/70 text-xs text-emerald-900 font-['iranBold']"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedTeacher.achievements.length > 0 && (
                  <div>
                    <h4 className="text-xs font-['iranBold'] text-slate-800 mb-2 flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-amber-600" />
                      <span>افتخارات و سوابق</span>
                    </h4>
                    <div className="space-y-1.5">
                      {selectedTeacher.achievements.map((item, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-2 text-xs text-slate-700 bg-slate-50/80 p-2.5 rounded-xl border border-slate-100"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan-600 shrink-0" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-center gap-2 p-3 rounded-2xl bg-emerald-50 border border-emerald-200/70">
                  <span className="text-sm font-['iranBold'] text-emerald-800">
                    میزان رضایت دانش‌آموزان:
                  </span>
                  <span
                    className="text-2xl leading-none"
                    role="img"
                    aria-label="رضایت بالا"
                  >
                    😊
                  </span>
                </div>
              </div>

              {/* Footer */}
              <div className="p-4 bg-slate-50/80 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedTeacher(null)}
                  className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-cyan-700 text-white font-['iranBold'] text-xs transition-colors cursor-pointer"
                >
                  بستن جزئیات
                </button>
              </div>
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}
