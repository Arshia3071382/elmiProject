"use client";

import React, { useState, useEffect, useMemo } from "react";
import { X, Link2, Save } from "lucide-react";

interface Category {
  _id: string;
  name: string;
  slug?: string;
}

export interface EditableCourse {
  _id: string;
  name: string;
  slug?: string;
  category?: Category | string;
  teacher?: string;
  duration?: string;
  description?: string;
  videoUrl?: string;
}

interface EditCourseModalProps {
  course: EditableCourse | null;
  categories: Category[];
  onClose: () => void;
  onSave: (formData: FormData) => Promise<boolean>;
}

const normalizeSlug = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\u0600-\u06FFa-z0-9\-]/g, "")
    .replace(/\-+/g, "-")
    .replace(/^-+|-+$/g, "");

export default function EditCourseModal({
  course,
  categories,
  onClose,
  onSave,
}: EditCourseModalProps) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [teacher, setTeacher] = useState("");
  const [duration, setDuration] = useState("");
  const [description, setDescription] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!course) return;
    setName(course.name || "");
    setSlug(course.slug || "");
    const catId =
      typeof course.category === "object" && course.category?._id
        ? course.category._id
        : typeof course.category === "string"
          ? course.category
          : "";
    setCategoryId(catId);
    setTeacher(course.teacher || "");
    setDuration(course.duration || "");
    setDescription(course.description || "");
    setVideoUrl(course.videoUrl || "");
  }, [course]);

  const selectedCategorySlug = useMemo(() => {
    const found = categories.find((c) => c._id === categoryId);
    return found?.slug?.trim() || categoryId || "category";
  }, [categories, categoryId]);

  if (!course) return null;

  const finalSlug = normalizeSlug(slug || name);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !categoryId) return;

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("id", course._id);
      formData.append("name", name.trim());
      formData.append("slug", finalSlug);
      formData.append("categoryId", categoryId);
      formData.append("teacher", teacher.trim());
      formData.append("duration", duration.trim());
      formData.append("description", description.trim());
      formData.append("videoUrl", videoUrl.trim());

      const ok = await onSave(formData);
      if (ok) onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
      dir="rtl"
    >
      <div className="bg-white rounded-2xl w-full max-w-xl p-6 shadow-2xl border border-gray-100 space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <h3 className="text-lg font-black text-gray-800">ویرایش دوره و اسلاگ</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1">نام دوره</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1">گروه آموزشی</label>
            <select
              required
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm"
            >
              <option value="">انتخاب گروه</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1">
              اسلاگ (نامک آدرس صفحه)
            </label>
            <div className="relative">
              <Link2 className="absolute right-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="react-nextjs-course"
                dir="ltr"
                className="w-full border border-gray-200 rounded-xl pr-9 pl-3.5 py-2.5 text-sm text-left"
              />
            </div>
            {finalSlug && (
              <p className="text-[11px] text-gray-400 mt-1 text-left" dir="ltr">
                /courses/{selectedCategorySlug}/{finalSlug}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">اساتید</label>
              <input
                type="text"
                value={teacher}
                onChange={(e) => setTeacher(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">مدت زمان</label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1">لینک یا امبد ویدیو</label>
            <input
              type="text"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              dir="ltr"
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-left"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1">توضیحات</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-gray-200 text-sm text-gray-600"
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saving ? "در حال ذخیره..." : "ذخیره تغییرات"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}