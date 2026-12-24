"use client";

import { useState, useEffect, useCallback } from "react";
import { Trophy, ArrowRight } from "lucide-react";
import Link from "next/link";

interface EliteLeagueTableProps {
  backHref?: string;
  backLabel?: string;
  initialCategory?: "elementary" | "highschool";
}

export default function EliteLeagueTable({
  backHref = "/elite-league",
  backLabel = "بازگشت به انتخاب لیگ‌ها",
  initialCategory = "elementary",
}: EliteLeagueTableProps) {
  const [category, setCategory] = useState<"elementary" | "highschool">(
    initialCategory
  );
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isTableVisible, setIsTableVisible] = useState(true);

  const getGradeTitle = (gradeNum: number | string) => {
    if (typeof gradeNum === "string" && isNaN(Number(gradeNum))) {
      return gradeNum;
    }
    const num = Number(gradeNum);
    const map: { [key: number]: string } = {
      1: "اول",
      2: "دوم",
      3: "سوم",
      4: "چهارم",
      5: "پنجم",
      6: "ششم",
      7: "هفتم",
      8: "هشتم",
      9: "نهم",
      10: "دهم",
      11: "یازدهم",
      12: "دوازدهم",
    };
    return map[num] || `${gradeNum}`;
  };

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/elite?category=${category}`).then((r) =>
        r.json()
      );
      if (Array.isArray(res)) {
        setStudents(res);
        setIsTableVisible(true);
      } else if (res && typeof res === "object") {
        if (res.isVisible !== undefined) {
          setIsTableVisible(res.isVisible);
        }
        if (Array.isArray(res.students)) {
          setStudents(res.students);
        } else if (Array.isArray(res.data)) {
          setStudents(res.data);
        }
      }
    } catch (error) {
      console.error("خطا در بارگذاری جدول نخبگان:", error);
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  return (
    <div>
      <div className="mb-6">
        <Link
          href={backHref}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-sm font-bold transition-all font-[iranSans-r] shadow-sm"
        >
          <ArrowRight className="w-4 h-4 text-amber-700" />
          {backLabel}
        </Link>
      </div>

      <div className="text-center mb-10 px-2">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-50 text-amber-600 mb-4 border border-amber-200 shadow-inner">
          <Trophy className="w-8 h-8" />
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight mb-3 font-iranBold flex items-center justify-center gap-2 flex-wrap">
          <span className="bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-600 bg-clip-text text-transparent drop-shadow-[0_2px_8px_rgba(217,119,6,0.2)] py-2 px-1">
            لیگ نخبگان علمی
          </span>
        </h1>
        <p className="text-gray-500 text-sm md:text-base font-[iranSans-r]">
          رتبه‌بندی دانش‌آموزان برتر و فعال مجموعه‌های علمی منتظران
        </p>
      </div>

      <div className="flex justify-center mb-8">
        <div className="flex bg-gray-100 p-1.5 rounded-2xl border border-gray-200/50 shadow-inner">
          <button
            type="button"
            onClick={() => setCategory("elementary")}
            className={`px-6 py-2.5 text-sm font-bold rounded-xl transition-all duration-200 ${
              category === "elementary"
                ? "bg-amber-500 text-white shadow-md shadow-amber-500/20"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            مقطع ابتدایی
          </button>
          <button
            type="button"
            onClick={() => setCategory("highschool")}
            className={`px-6 py-2.5 text-sm font-bold rounded-xl transition-all duration-200 ${
              category === "highschool"
                ? "bg-amber-500 text-white shadow-md shadow-amber-500/20"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            مقطع متوسطه
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="w-full overflow-hidden">
          <table className="w-full text-right border-collapse text-[11px] sm:text-sm md:text-base table-fixed">
            <thead>
              <tr className="bg-amber-500 text-white">
                <th className="p-2 sm:p-4 text-right w-[15%] sm:w-20 font-bold">
                  رتبه
                </th>
                <th className="p-2 sm:p-4 text-right w-[42%] sm:w-auto font-bold">
                  نام و نام خانوادگی
                </th>
                <th className="p-2 sm:p-4 text-right w-[23%] sm:w-auto font-bold">
                  پایه تحصیلی
                </th>
                <th className="p-2 sm:p-4 text-right w-[20%] sm:w-auto font-bold">
                  امتیاز کل
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={4}
                    className="p-12 text-center text-gray-400 font-medium"
                  >
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
                      <span>در حال بروزرسانی جدول رقابت...</span>
                    </div>
                  </td>
                </tr>
              ) : !isTableVisible ? (
                <tr>
                  <td
                    colSpan={4}
                    className="p-12 text-center text-gray-500 font-medium"
                  >
                    جدول این مقطع در حال حاضر غیرفعال می‌باشد.
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="p-12 text-center text-gray-400 font-medium"
                  >
                    هیچ داده‌ای در این مقطع ثبت نشده است.
                  </td>
                </tr>
              ) : (
                students.map((student, index) => {
                  const nameParts = student.name
                    ? student.name.trim().split(" ")
                    : ["", ""];
                  const firstName = nameParts[0] || "";
                  const lastName = nameParts.slice(1).join(" ") || "";

                  return (
                    <tr
                      key={student._id}
                      className="border-b border-gray-100 hover:bg-amber-50/40 transition duration-150"
                    >
                      <td className="p-2 sm:p-4 text-right font-black">
                        {index === 0 && (
                          <span className="inline-flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-amber-100 text-base sm:text-xl shadow-sm">
                            🥇
                          </span>
                        )}
                        {index === 1 && (
                          <span className="inline-flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-slate-100 text-base sm:text-xl shadow-sm">
                            🥈
                          </span>
                        )}
                        {index === 2 && (
                          <span className="inline-flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-amber-700/10 text-base sm:text-xl shadow-sm">
                            🥉
                          </span>
                        )}
                        {index > 2 && (
                          <span className="inline-flex items-center justify-center w-5 h-5 sm:w-7 sm:h-7 rounded-full bg-gray-100 text-gray-700 font-bold text-[10px] sm:text-xs shadow-sm border border-gray-200">
                            {index + 1}
                          </span>
                        )}
                      </td>

                      <td className="p-2 sm:p-4 font-bold text-gray-800 truncate">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-0 sm:gap-1.5 truncate">
                          <span className="truncate">{firstName}</span>
                          <span className="truncate">{lastName}</span>
                        </div>
                      </td>

                      <td className="p-2 sm:p-4 text-right text-gray-600 font-medium truncate">
                        {getGradeTitle(student.grade)}
                      </td>

                      <td className="p-2 sm:p-4 text-right font-black truncate text-amber-600">
                        {student.score.toLocaleString()}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}