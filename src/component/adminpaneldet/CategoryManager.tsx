"use client";

import { useState } from "react";
import { FolderPlus, Pencil, Trash2, Check, X } from "lucide-react";

interface Category {
  _id: string;
  name: string;
  slug?: string;
}

export interface CategoryManagerProps {
  categories: Category[];
  coursesCount?: (categoryId: string) => number;
  onCategoryUpdate: () => void | Promise<void>;
  onShowMessage: (type: "success" | "error", text: string) => void;
  onOpenAddModal?: () => void;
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

export default function CategoryManager({
  categories,
  coursesCount,
  onCategoryUpdate,
  onShowMessage,
  onOpenAddModal,
}: CategoryManagerProps) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    try {
      const finalSlug = toSlug(slug || name);
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), slug: finalSlug }),
      });
      const data = await res.json();
      if (data.success) {
        onShowMessage("success", "گروه جدید با اسلاگ ثبت شد");
        setName("");
        setSlug("");
        await onCategoryUpdate();
      } else {
        onShowMessage("error", data.error || "خطا در ثبت گروه");
      }
    } catch {
      onShowMessage("error", "خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (cat: Category) => {
    setEditingId(cat._id);
    setEditName(cat.name);
    setEditSlug(cat.slug || "");
  };

  const handleUpdate = async (id: string) => {
    if (!editName.trim()) return;

    setLoading(true);
    try {
      const finalSlug = toSlug(editSlug || editName);
      const res = await fetch("/api/categories", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          name: editName.trim(),
          slug: finalSlug,
        }),
      });
      const data = await res.json();
      if (data.success) {
        onShowMessage("success", "گروه و اسلاگ آن ویرایش شد");
        setEditingId(null);
        await onCategoryUpdate();
      } else {
        onShowMessage("error", data.error || "خطا در ویرایش گروه");
      }
    } catch {
      onShowMessage("error", "خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/categories?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        onShowMessage("success", "گروه حذف شد");
        await onCategoryUpdate();
      } else {
        onShowMessage("error", data.error || "خطا در حذف گروه");
      }
    } catch {
      onShowMessage("error", "خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6" dir="rtl">
      <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="نام گروه (مثال: word)"
          required
          className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm"
        />
        <input
          type="text"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          placeholder="اسلاگ گروه (مثال: word)"
          dir="ltr"
          className="border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-left"
        />
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-4 py-2.5 text-sm disabled:opacity-50 cursor-pointer"
          >
            <FolderPlus className="w-4 h-4" />
            افزودن گروه
          </button>
          {onOpenAddModal && (
            <button
              type="button"
              onClick={onOpenAddModal}
              className="px-3 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 cursor-pointer"
            >
              مدال
            </button>
          )}
        </div>
      </form>

      <div className="space-y-2">
        {categories.map((cat) => {
          const count = coursesCount ? coursesCount(cat._id) : undefined;
          return (
            <div
              key={cat._id}
              className="flex items-center justify-between gap-3 bg-gray-50 border border-gray-200 rounded-xl p-3"
            >
              {editingId === cat._id ? (
                <div className="flex flex-1 flex-wrap gap-2">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="flex-1 min-w-[160px] border border-gray-300 rounded-lg px-3 py-1.5 text-sm"
                  />
                  <input
                    type="text"
                    value={editSlug}
                    onChange={(e) => setEditSlug(e.target.value)}
                    placeholder="slug"
                    dir="ltr"
                    className="flex-1 min-w-[160px] border border-gray-300 rounded-lg px-3 py-1.5 text-sm text-left"
                  />
                  <button
                    type="button"
                    onClick={() => handleUpdate(cat._id)}
                    className="p-2 bg-green-600 text-white rounded-lg cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="p-2 bg-gray-300 text-gray-700 rounded-lg cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <>
                  <div>
                    <div className="font-bold text-gray-800 flex items-center gap-2">
                      <span>{cat.name}</span>
                      {typeof count === "number" && (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">
                          {count} دوره
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-blue-600" dir="ltr">
                      /courses?category={cat.slug || cat._id}
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEdit(cat)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(cat._id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}