"use client";

import { useState } from "react";
import { Pencil, Trash2, Check, X, BookOpen } from "lucide-react";

interface Category {
  _id: string;
  name: string;
  slug?: string;
}

interface Course {
  _id: string;
  name: string;
  slug?: string;
  category?: Category | string;
  teacher?: string;
  duration?: string;
  description?: string;
  videoUrl?: string;
}

export interface CourseManagerProps {
  courses: Course[];
  categories: Category[];
  onCourseUpdate: () => void | Promise<void>;
  onShowMessage: (type: "success" | "error", text: string) => void;
}

const toSlug = (value: string) =>
  value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\u0600-\u06FFa-z0-9\-]/g, "")
    .replace(/\-+/g, "-")
    .replace(/^-+|-+$/g, "");

export default function CourseManager({
  courses,
  categories,
  onCourseUpdate,
  onShowMessage,
}: CourseManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [editCategoryId, setEditCategoryId] = useState("");
  const [editTeacher, setEditTeacher] = useState("");
  const [editDuration, setEditDuration] = useState("");
  const [editVideoUrl, setEditVideoUrl] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const getCategoryId = (category?: Category | string) => {
    if (!category) return categories[0]?._id || "";
    return typeof category === "object" ? category._id : category;
  };

  const getCategoryName = (category?: Category | string) => {
    if (!category) return "بدون گروه";
    if (typeof category === "object") return category.name || "بدون گروه";
    return categories.find((c) => c._id === category)?.name || "بدون گروه";
  };

  const startEdit = (course: Course) => {
    setEditingId(course._id);
    setEditName(course.name || "");
    setEditSlug(course.slug || "");
    setEditCategoryId(getCategoryId(course.category));
    setEditTeacher(course.teacher || "");
    setEditDuration(course.duration || "");
    setEditVideoUrl(course.videoUrl || "");
    setEditDescription(course.description || "");
  };

  const handleUpdate = async (id: string) => {
    if (!editName.trim()) {
      onShowMessage("error", "عنوان دوره نمی‌تواند خالی باشد");
      return;
    }

    setLoadingId(id);
    try {
      const res = await fetch("/api/courses", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          name: editName.trim(),
          slug: toSlug(editSlug || editName),
          categoryId: editCategoryId,
          teacher: editTeacher.trim(),
          duration: editDuration.trim(),
          videoUrl: editVideoUrl.trim(),
          description: editDescription.trim(),
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        onShowMessage("success", "دوره با موفقیت ویرایش شد");
        setEditingId(null);
        await onCourseUpdate();
      } else {
        onShowMessage("error", data?.error || "خطا در ویرایش دوره");
      }
    } catch {
      onShowMessage("error", "خطا در ارتباط با سرور");
    } finally {
      setLoadingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setLoadingId(id);
    try {
      const res = await fetch(`/api/courses?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        onShowMessage("success", "دوره حذف شد");
        await onCourseUpdate();
      } else {
        onShowMessage("error", data?.error || "خطا در حذف دوره");
      }
    } catch {
      onShowMessage("error", "خطا در ارتباط با سرور");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="space-y-4 mt-6" dir="rtl">
      <div className="flex items-center gap-2 text-gray-800 font-bold text-base">
        <BookOpen className="w-5 h-5 text-blue-600" />
        <span>لیست دوره‌ها ({courses.length})</span>
      </div>

      {courses.length === 0 ? (
        <div className="text-center text-sm text-gray-500 bg-gray-50 border border-dashed border-gray-200 rounded-xl py-8">
          هنوز هیچ دوره‌ای ثبت نشده است.
        </div>
      ) : (
        <div className="space-y-3">
          {courses.map((course) => {
            const isEditing = editingId === course._id;
            const isBusy = loadingId === course._id;

            return (
              <div
                key={course._id}
                className="bg-gray-50 border border-gray-200 rounded-xl p-4"
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder="عنوان دوره"
                        className="border border-gray-300 bg-white rounded-lg px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        value={editSlug}
                        onChange={(e) => setEditSlug(e.target.value)}
                        placeholder="slug دوره"
                        dir="ltr"
                        className="border border-gray-300 bg-white rounded-lg px-3 py-2 text-sm text-left"
                      />
                      <select
                        value={editCategoryId}
                        onChange={(e) => setEditCategoryId(e.target.value)}
                        className="border border-gray-300 bg-white rounded-lg px-3 py-2 text-sm"
                      >
                        {categories.map((cat) => (
                          <option key={cat._id} value={cat._id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={editTeacher}
                        onChange={(e) => setEditTeacher(e.target.value)}
                        placeholder="مدرس"
                        className="border border-gray-300 bg-white rounded-lg px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        value={editDuration}
                        onChange={(e) => setEditDuration(e.target.value)}
                        placeholder="مدت زمان"
                        className="border border-gray-300 bg-white rounded-lg px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        value={editVideoUrl}
                        onChange={(e) => setEditVideoUrl(e.target.value)}
                        placeholder="لینک ویدیو (embed)"
                        dir="ltr"
                        className="border border-gray-300 bg-white rounded-lg px-3 py-2 text-sm text-left"
                      />
                    </div>

                    <textarea
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      placeholder="توضیحات دوره"
                      rows={2}
                      className="w-full border border-gray-300 bg-white rounded-lg px-3 py-2 text-sm"
                    />

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleUpdate(course._id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs font-bold cursor-pointer disabled:opacity-50"
                      >
                        <Check className="w-4 h-4" />
                        ذخیره
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg text-xs font-bold cursor-pointer disabled:opacity-50"
                      >
                        <X className="w-4 h-4" />
                        انصراف
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="font-bold text-gray-900">{course.name}</div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-medium">
                          {getCategoryName(course.category)}
                        </span>
                        <span dir="ltr" className="text-blue-600">
                          /courses/{course.slug || course._id}
                        </span>
                        {course.teacher && <span>• {course.teacher}</span>}
                        {course.duration && <span>• {course.duration}</span>}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 self-end sm:self-center">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => startEdit(course)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer disabled:opacity-50"
                        title="ویرایش"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDelete(course._id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer disabled:opacity-50"
                        title="حذف"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}