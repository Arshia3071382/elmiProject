"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Container from "@/component/Container";
import ExamHeader from "./ExamHeader";
import ExamSubjectsEditor from "./ExamSubjectsEditor";
import StudentList from "./StudentList";
import ScoreModal from "./ScoreModal";
import {
  IExam,
  IExamSubject,
  IStudentResult,
  ISubjectScore,
  DEFAULT_EXAM_SUBJECTS,
} from "./constants";

type ScoringMode = "percentage" | "score";

interface EditableSubjectScore extends ISubjectScore {
  score?: number;
  maxScore?: number;
}

export default function ExamDetailPage() {
  const params = useParams();
  const router = useRouter();
  const examId = params.examId as string;

  const [exam, setExam] = useState<IExam | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [activeStudent, setActiveStudent] = useState<IStudentResult | null>(null);
  const [modalScores, setModalScores] = useState<EditableSubjectScore[]>([]);
  const [savingScores, setSavingScores] = useState(false);

  const [scoringMode, setScoringMode] = useState<ScoringMode>("percentage");
  const [maxTotalScore, setMaxTotalScore] = useState<number>(100);

  const [examSubjects, setExamSubjects] = useState<IExamSubject[]>(DEFAULT_EXAM_SUBJECTS);
  const [isEditingSubjects, setIsEditingSubjects] = useState(false);
  const [savingExamSubjects, setSavingExamSubjects] = useState(false);

  const fetchExamDetails = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/exams`, {
        credentials: "include",
      });
      const data = await res.json();
      if (data.success) {
        const found = data.exams.find((e: IExam) => e._id === examId);
        if (found) {
          const subjectsList =
            !found.subjects || found.subjects.length === 0
              ? DEFAULT_EXAM_SUBJECTS
              : found.subjects;
          setExam({ ...found, subjects: subjectsList });
          setExamSubjects(subjectsList);

          const foundRecord = found as unknown as Record<string, unknown>;
          if (foundRecord.scoringMode === "score" || foundRecord.scoringMode === "percentage") {
            setScoringMode(foundRecord.scoringMode);
          }
          if (typeof foundRecord.maxTotalScore === "number" && foundRecord.maxTotalScore > 0) {
            setMaxTotalScore(foundRecord.maxTotalScore);
          }
        }
      } else {
        console.error("Auth error:", data.error);
      }
    } catch (err) {
      console.error("خطا در دریافت اطلاعات آزمون:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (examId) fetchExamDetails();
  }, [examId]);

  const handleSaveExamSubjects = async () => {
    if (!exam) return;
    setSavingExamSubjects(true);
    try {
      const res = await fetch("/api/admin/exams", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          examId: exam._id,
          action: "update_subjects",
          subjects: examSubjects,
          scoringMode,
          maxTotalScore,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setExam(data.exam);
        setExamSubjects(data.exam.subjects);
        setIsEditingSubjects(false);
      } else {
        alert(data.error || "خطا در ذخیره دروس آزمون");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingExamSubjects(false);
    }
  };

  const openScoreModal = (student: IStudentResult) => {
    setActiveStudent(student);
    const currentExamSubjects = isEditingSubjects
      ? examSubjects
      : exam?.subjects || DEFAULT_EXAM_SUBJECTS;

    const initialScores: EditableSubjectScore[] = currentExamSubjects.map((sub) => {
      const existingScore = student.scores?.find((s) => s.subjectName === sub.subjectName) as
        | (ISubjectScore & { score?: number; maxScore?: number })
        | undefined;
      const total = sub.totalQuestions || 0;
      const correct = existingScore ? existingScore.correctAnswers : 0;
      const wrong = existingScore ? existingScore.wrongAnswers : 0;
      const unanswered = Math.max(0, total - (correct + wrong));
      const rawScore = correct * 3 - wrong;
      const maxScore = total * 3;
      const percentage =
        existingScore?.percentage ??
        (maxScore > 0 ? Number(((rawScore / maxScore) * 100).toFixed(2)) : 0);

      const subRecord = sub as unknown as Record<string, unknown>;
      const defaultMaxScore =
        typeof subRecord.maxScore === "number" && subRecord.maxScore > 0
          ? subRecord.maxScore
          : 20;

      return {
        subjectName: sub.subjectName,
        totalQuestions: total,
        correctAnswers: correct,
        wrongAnswers: wrong,
        unanswered,
        percentage,
        coefficient: sub.coefficient,
        score:
          typeof existingScore?.score === "number"
            ? existingScore.score
            : Number(((percentage / 100) * defaultMaxScore).toFixed(2)),
        maxScore:
          typeof existingScore?.maxScore === "number" && existingScore.maxScore > 0
            ? existingScore.maxScore
            : defaultMaxScore,
      };
    });

    setModalScores(initialScores);
  };

  const calculateTotals = () => {
    let totalWeightedPercentage = 0;
    let totalCoefficients = 0;
    let totalRawScore = 0;
    let totalMaxScore = 0;

    modalScores.forEach((s) => {
      const coeff = Number(s.coefficient) || 1;
      const pct = Number(s.percentage || 0);
      totalWeightedPercentage += pct * coeff;
      totalCoefficients += coeff;

      const maxS = typeof s.maxScore === "number" && s.maxScore > 0 ? s.maxScore : 20;
      const rawS =
        typeof s.score === "number"
          ? s.score
          : Number(((pct / 100) * maxS).toFixed(2));

      totalRawScore += rawS;
      totalMaxScore += maxS;
    });

    const weightedPercentage =
      totalCoefficients > 0
        ? Number((totalWeightedPercentage / totalCoefficients).toFixed(2))
        : 0;

    const scoreBasedPercentage =
      maxTotalScore > 0
        ? Number(((totalRawScore / maxTotalScore) * 100).toFixed(2))
        : 0;

    return {
      totalRawScore: Number(totalRawScore.toFixed(2)),
      totalMaxScore: Number(totalMaxScore.toFixed(2)),
      weightedPercentage,
      finalPercentage: scoringMode === "score" ? scoreBasedPercentage : weightedPercentage,
    };
  };

  const handleSaveStudentScores = async () => {
    if (!exam || !activeStudent) return;
    setSavingScores(true);
    const totals = calculateTotals();

    try {
      const res = await fetch("/api/admin/exams", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          examId: exam._id,
          studentId: activeStudent.studentId || activeStudent._id,
          resultId: activeStudent._id,
          scoringMode,
          maxTotalScore,
          scores: modalScores,
          totalScore: totals.totalRawScore,
          totalPercentage: totals.finalPercentage,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setExam(data.exam);
        setActiveStudent(null);
      } else {
        alert(data.error || "خطا در ذخیره نمرات");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingScores(false);
    }
  };

  const handleScoreChange = (
    index: number,
    field: "correctAnswers" | "wrongAnswers",
    value: number,
  ) => {
    const updatedScores = [...modalScores];
    const currentSubject = { ...updatedScores[index] };

    let val = value;
    if (isNaN(val) || val < 0) val = 0;

    currentSubject[field] = val;

    const total = currentSubject.totalQuestions;
    const correct = currentSubject.correctAnswers || 0;
    const incorrect = currentSubject.wrongAnswers || 0;

    if (correct + incorrect > total) {
      alert("مجموع پاسخ‌های درست و غلط نمی‌تواند از تعداد کل سوالات آن درس بیشتر باشد!");
      return;
    }

    currentSubject.unanswered = Math.max(0, total - (correct + incorrect));

    const rawScore = correct * 3 - incorrect;
    const maxScore = total * 3;
    currentSubject.percentage =
      maxScore > 0 ? Number(((rawScore / maxScore) * 100).toFixed(2)) : 0;

    const maxS =
      typeof currentSubject.maxScore === "number" && currentSubject.maxScore > 0
        ? currentSubject.maxScore
        : 20;
    currentSubject.score = Number(((currentSubject.percentage / 100) * maxS).toFixed(2));

    updatedScores[index] = currentSubject;
    setModalScores(updatedScores);
  };

  const handleDirectScoreChange = (index: number, value: number) => {
    const updatedScores = [...modalScores];
    const currentSubject = { ...updatedScores[index] };
    const maxS =
      typeof currentSubject.maxScore === "number" && currentSubject.maxScore > 0
        ? currentSubject.maxScore
        : 20;

    let val = value;
    if (isNaN(val) || val < 0) val = 0;
    if (val > maxS) {
      alert(`نمره این درس نمی‌تواند از سقف ${maxS} بیشتر باشد!`);
      return;
    }

    currentSubject.score = val;
    currentSubject.percentage = Number(((val / maxS) * 100).toFixed(2));

    updatedScores[index] = currentSubject;
    setModalScores(updatedScores);
  };

  const handleSubjectMaxScoreChange = (index: number, value: number) => {
    const updatedScores = [...modalScores];
    const currentSubject = { ...updatedScores[index] };
    const maxS = isNaN(value) || value <= 0 ? 20 : value;
    currentSubject.maxScore = maxS;
    const currentScore = Number(currentSubject.score || 0);
    currentSubject.percentage = Number(((currentScore / maxS) * 100).toFixed(2));
    updatedScores[index] = currentSubject;
    setModalScores(updatedScores);
  };

  const handleSubjectChange = (index: number, field: keyof IExamSubject, value: number): void => {
    const updated: IExamSubject[] = [...examSubjects];
    updated[index] = { ...updated[index], [field]: value };
    setExamSubjects(updated);
  };

  const handleRemoveSubject = (index: number): void => {
    const updated: IExamSubject[] = examSubjects.filter((_, i) => i !== index);
    setExamSubjects(updated);
  };

  const handleAddSubject = (subject: IExamSubject): void => {
    setExamSubjects((prev: IExamSubject[]) => [...prev, subject]);
  };

  if (loading) {
    return (
      <div className="text-center py-20 text-slate-400 font-[iranSans-r]">
        در حال بارگذاری اطلاعات آزمون...
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="text-center py-20 space-y-4">
        <p className="text-slate-500">آزمون مورد نظر یافت نشد.</p>
        <button
          onClick={() => router.back()}
          className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-bold"
        >
          بازگشت
        </button>
      </div>
    );
  }

  const filteredStudents = exam.results.filter(
    (stu) =>
      `${stu.firstName} ${stu.lastName}`.includes(searchTerm) ||
      stu.nationalId.includes(searchTerm),
  );

  const currentSubjects: IExamSubject[] = isEditingSubjects
    ? examSubjects
    : exam.subjects || DEFAULT_EXAM_SUBJECTS;

  return (
    <Container>
      <div dir="rtl" className="space-y-6 mt-10 sm:mt-30 font-[iranBold]">
        <ExamHeader
          title={exam.title}
          studentCount={exam.results.length}
          searchTerm={searchTerm}
          onBack={() => router.back()}
          onSearchChange={setSearchTerm}
        />

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-sm sm:text-base font-black text-slate-800">
              نوع ثبت کارنامه این آزمون
            </h2>
            <p className="text-xs text-slate-500 font-[iranSans-r]">
              ابتدا مشخص کنید نمرات به‌صورت درصدی (تستی) ثبت شوند یا نمره عددی تکی با محاسبه جمع نمرات.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
              <button
                type="button"
                onClick={() => setScoringMode("percentage")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                  scoringMode === "percentage"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                ثبت درصد
              </button>
              <button
                type="button"
                onClick={() => setScoringMode("score")}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                  scoringMode === "score"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                ثبت نمره (با جمع نمرات)
              </button>
            </div>

            {scoringMode === "score" && (
              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                <span>سقف جمع نمرات:</span>
                <input
                  type="number"
                  min={1}
                  value={maxTotalScore}
                  onChange={(e) => setMaxTotalScore(Math.max(1, Number(e.target.value) || 100))}
                  className="w-20 border border-slate-300 rounded-lg px-2 py-1 text-center bg-white"
                />
              </label>
            )}
          </div>
        </div>

        <ExamSubjectsEditor
          examSubjects={currentSubjects}
          isEditing={isEditingSubjects}
          saving={savingExamSubjects}
          scoringMode={scoringMode}
          onToggleEdit={() => {
            setExamSubjects(exam.subjects || DEFAULT_EXAM_SUBJECTS);
            setIsEditingSubjects(true);
          }}
          onCancel={() => {
            setExamSubjects(exam.subjects || DEFAULT_EXAM_SUBJECTS);
            setIsEditingSubjects(false);
          }}
          onSave={handleSaveExamSubjects}
          onSubjectChange={handleSubjectChange}
          onRemoveSubject={handleRemoveSubject}
          onAddSubject={handleAddSubject}
        />

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden p-4 sm:p-6">
          <StudentList
            students={filteredStudents}
            scoringMode={scoringMode}
            maxTotalScore={maxTotalScore}
            onStudentSelect={openScoreModal}
          />
        </div>

        <ScoreModal
          student={activeStudent}
          scores={modalScores}
          saving={savingScores}
          scoringMode={scoringMode}
          maxTotalScore={maxTotalScore}
          onClose={() => setActiveStudent(null)}
          onScoreChange={handleScoreChange}
          onDirectScoreChange={handleDirectScoreChange}
          onSubjectMaxScoreChange={handleSubjectMaxScoreChange}
          onSave={handleSaveStudentScores}
        />
      </div>
    </Container>
  );
}