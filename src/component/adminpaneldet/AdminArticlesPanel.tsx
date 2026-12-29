"use client";

import React, { useState, useEffect } from "react";
import { Trash2, Edit, X, RefreshCw, Heading1, AlignRight, ImagePlus } from "lucide-react";

export type BlockType = "title-lg" | "title-md" | "title-sm" | "image" | "paragraph";
export type TextDirection = "rtl" | "ltr";

export interface IBlock {
  type: BlockType;
  content: string;
  url?: string;
  caption?: string;
  dir?: TextDirection;
}

export interface IArticleData {
  _id?: string;
  title: string;
  slug: string;
  summary?: string;
  blocks: IBlock[];
  createdAt?: string;
}

interface AdminArticlesPanelProps {
  onShowMessage?: (type: "success" | "error", msg: string) => void;
}

const BLOCK_LABELS: Record<BlockType, string> = {
  "title-lg": "تیتر بزرگ",
  "title-md": "تیتر متوسط",
  "title-sm": "تیتر کوچک",
  image: "تصویر",
  paragraph: "پاراگراف",
};

function sanitizeSlugInput(value: string): string {
  return value
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}-]+/gu, "")
    .replace(/-+/g, "-");
}

export default function AdminArticlesPanel({ onShowMessage }: AdminArticlesPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [summary, setSummary] = useState("");
  const [blocks, setBlocks] = useState<IBlock[]>([]);

  const [articles, setArticles] = useState<IArticleData[]>([]);
  const [loading, setLoading] = useState(false);
  const [fetchingList, setFetchingList] = useState(true);

  const fetchArticles = async () => {
    setFetchingList(true);
    try {
      const res = await fetch("/api/articles");
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          setArticles(data);
        } else if (data && Array.isArray(data.articles)) {
          setArticles(data.articles);
        } else {
          setArticles([]);
        }
      } else {
        setArticles([]);
      }
    } catch (err) {
      console.error("خطا در دریافت لیست مقالات:", err);
      setArticles([]);
    } finally {
      setFetchingList(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setSummary("");
    setBlocks([]);
  };

  const handleEditClick = (article: IArticleData) => {
    setEditingId(article._id || null);
    setTitle(article.title);
    setSlug(article.slug);
    setSummary(article.summary || "");
    setBlocks(
      Array.isArray(article.blocks)
        ? article.blocks.map((b) => ({
            ...b,
            dir: b.dir || "rtl",
            url: b.url || (b.type === "image" ? b.content : ""),
            caption: b.caption || "",
          }))
        : []
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const addBlock = (type: BlockType) => {
    setBlocks((prev) => [
      ...prev,
      type === "image"
        ? { type, content: "", url: "", caption: "", dir: "rtl" }
        : { type, content: "", dir: "rtl" },
    ]);
  };

  const updateBlock = (index: number, fields: Partial<IBlock>) => {
    setBlocks((prev) => {
      const updated = [...prev];
      const next = { ...updated[index], ...fields };
      if (next.type === "image" && fields.url !== undefined) {
        next.content = fields.url;
      }
      updated[index] = next;
      return updated;
    });
  };

  const removeBlock = (index: number) => {
    setBlocks((prev) => prev.filter((_, i) => i !== index));
  };

  const isValidImageUrl = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return false;
    if (trimmed.startsWith("/")) return true;
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSlug = sanitizeSlugInput(slug).replace(/^-|-$/g, "");
    if (!title.trim() || !cleanSlug) {
      if (onShowMessage) onShowMessage("error", "لطفاً عنوان و اسلاگ را وارد کنید");
      return;
    }

    const hasInvalidImage = blocks.some(
      (b) => b.type === "image" && b.url && !isValidImageUrl(b.url)
    );
    if (hasInvalidImage) {
      if (onShowMessage)
        onShowMessage("error", "لینک تصویر باید با http:// یا https:// یا / شروع شود");
      return;
    }

    setLoading(true);
    try {
      const method = editingId ? "PUT" : "POST";
      const normalizedBlocks = blocks.map((b) =>
        b.type === "image"
          ? {
              ...b,
              dir: b.dir || "rtl",
              url: (b.url || b.content || "").trim(),
              content: (b.url || b.content || "").trim(),
              caption: (b.caption || "").trim(),
            }
          : { ...b, dir: b.dir || "rtl" }
      );
      const payload = editingId
        ? { _id: editingId, title: title.trim(), slug: cleanSlug, summary, blocks: normalizedBlocks }
        : { title: title.trim(), slug: cleanSlug, summary, blocks: normalizedBlocks };

      const res = await fetch("/api/articles", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const msg = editingId
          ? "مقاله با موفقیت به‌روزرسانی شد"
          : "مقاله جدید با موفقیت ثبت شد";
        if (onShowMessage) onShowMessage("success", msg);
        resetForm();
        fetchArticles();
      } else {
        const errorData = await res.json();
        if (onShowMessage)
          onShowMessage("error", errorData.message || "خطا در ذخیره‌سازی مقاله");
      }
    } catch {
      if (onShowMessage) onShowMessage("error", "خطای شبکه یا سرور");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, articleTitle: string) => {
    if (!confirm(`آیا از حذف مقاله "${articleTitle}" اطمینان دارید؟`)) return;

    try {
      const res = await fetch(`/api/articles?id=${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        if (onShowMessage) onShowMessage("success", "مقاله با موفقیت حذف شد");
        if (editingId === id) resetForm();
        fetchArticles();
      } else {
        const errorData = await res.json();
        if (onShowMessage)
          onShowMessage("error", errorData.message || "خطا در حذف مقاله");
      }
    } catch {
      if (onShowMessage) onShowMessage("error", "خطای ارتباط با سرور");
    }
  };

  return (
    <div className="space-y-8" dir="rtl">
      <div className="bg-surface border border-border rounded-3xl p-6 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <h2 className="text-xl font-bold text-text-primary">
            {editingId ? "ویرایش مقاله" : "ایجاد مقاله جدید"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="flex items-center gap-1.5 text-xs text-rose-500 hover:bg-rose-50 px-3 py-1.5 rounded-xl transition-colors font-bold"
            >
              <X className="w-4 h-4" />
              <span>انصراف از ویرایش</span>
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-text-secondary mb-1">
              عنوان مقاله
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="عنوان مقاله..."
              className="w-full p-3 text-sm bg-bg border border-border rounded-xl focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-text-secondary mb-1">
              اسلاگ (URL)
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(sanitizeSlugInput(e.target.value))}
              placeholder="مثلاً: lorem-ipsum"
              className="w-full p-3 text-sm bg-bg border border-border rounded-xl focus:outline-none text-left"
              dir="ltr"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-text-secondary mb-1">
              خلاصه مقاله (اختیاری)
            </label>
            <textarea
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="توضیح کوتاه درباره مقاله..."
              className="w-full p-3 text-sm bg-bg border border-border rounded-xl focus:outline-none resize-y"
            />
          </div>

          <div className="pt-2">
            <label className="block text-sm font-bold text-text-primary mb-3">
              محتوای مقاله (۳ مدل تیتر + تصویر + پاراگراف + جهت نوشتار)
            </label>

            <div className="space-y-3">
              {blocks.map((block, index) => {
                const currentDir: TextDirection = block.dir || "rtl";
                const alignClass = currentDir === "ltr" ? "text-left" : "text-right";
                const previewUrl = block.url || block.content || "";

                return (
                  <div
                    key={index}
                    className="p-4 bg-bg border border-border rounded-2xl space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-text-secondary border-b border-border pb-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span>
                          #{index + 1} — {BLOCK_LABELS[block.type]}
                        </span>

                        <select
                          value={block.type}
                          onChange={(e) =>
                            updateBlock(index, { type: e.target.value as BlockType })
                          }
                          aria-label="نوع بلوک"
                          className="px-2.5 py-1 text-xs bg-surface text-text-primary border border-border rounded-lg focus:outline-none"
                        >
                          <option value="title-lg">تیتر بزرگ</option>
                          <option value="title-md">تیتر متوسط</option>
                          <option value="title-sm">تیتر کوچک</option>
                          <option value="image">تصویر</option>
                          <option value="paragraph">پاراگراف</option>
                        </select>

                        <select
                          value={currentDir}
                          onChange={(e) =>
                            updateBlock(index, {
                              dir: e.target.value as TextDirection,
                            })
                          }
                          aria-label="جهت نوشتار"
                          className="px-2.5 py-1 text-xs bg-surface text-text-primary border border-border rounded-lg focus:outline-none"
                        >
                          <option value="rtl">راست‌به‌چپ (RTL)</option>
                          <option value="ltr">چپ‌به‌راست (LTR)</option>
                        </select>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeBlock(index)}
                        className="text-rose-500 hover:bg-rose-50 p-1 rounded-lg transition-colors"
                        title="حذف بلوک"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {block.type === "image" ? (
                      <div className="space-y-2.5">
                        <input
                          type="url"
                          dir="ltr"
                          placeholder="https://example.com/image.jpg"
                          value={previewUrl}
                          onChange={(e) =>
                            updateBlock(index, { url: e.target.value, content: e.target.value })
                          }
                          className="w-full p-2.5 text-sm bg-surface border border-border rounded-xl focus:outline-none text-left"
                        />
                        <input
                          type="text"
                          dir={currentDir}
                          placeholder="توضیح زیر تصویر (اختیاری)..."
                          value={block.caption || ""}
                          onChange={(e) =>
                            updateBlock(index, { caption: e.target.value })
                          }
                          className={`w-full p-2.5 text-xs bg-surface border border-border rounded-xl focus:outline-none ${alignClass}`}
                        />
                        {isValidImageUrl(previewUrl) && (
                          <div className="overflow-hidden rounded-xl border border-border bg-surface max-h-52 flex items-center justify-center">
                            <img
                              src={previewUrl}
                              alt={block.caption || `تصویر ${index + 1}`}
                              referrerPolicy="no-referrer"
                              className="max-h-52 w-auto object-contain"
                              loading="lazy"
                            />
                          </div>
                        )}
                      </div>
                    ) : block.type === "paragraph" ? (
                      <textarea
                        rows={3}
                        dir={currentDir}
                        placeholder="متن پاراگراف..."
                        value={block.content}
                        onChange={(e) =>
                          updateBlock(index, { content: e.target.value })
                        }
                        className={`w-full p-2.5 text-sm bg-surface border border-border rounded-xl focus:outline-none resize-y ${alignClass}`}
                      />
                    ) : (
                      <input
                        type="text"
                        dir={currentDir}
                        placeholder={`متن ${BLOCK_LABELS[block.type]}...`}
                        value={block.content}
                        onChange={(e) =>
                          updateBlock(index, { content: e.target.value })
                        }
                        className={`w-full p-2.5 text-sm font-bold bg-surface border border-border rounded-xl focus:outline-none ${alignClass}`}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mt-3">
              <button
                type="button"
                onClick={() => addBlock("title-lg")}
                className="flex items-center justify-center gap-1.5 py-2.5 px-2 bg-surface hover:bg-bg border border-border text-xs font-bold rounded-xl transition-colors"
              >
                <Heading1 className="w-4 h-4 text-primary" />
                <span>تیتر بزرگ</span>
              </button>

              <button
                type="button"
                onClick={() => addBlock("title-md")}
                className="flex items-center justify-center gap-1.5 py-2.5 px-2 bg-surface hover:bg-bg border border-border text-xs font-bold rounded-xl transition-colors"
              >
                <Heading1 className="w-4 h-4 text-secondary" />
                <span>تیتر متوسط</span>
              </button>

              <button
                type="button"
                onClick={() => addBlock("title-sm")}
                className="flex items-center justify-center gap-1.5 py-2.5 px-2 bg-surface hover:bg-bg border border-border text-xs font-bold rounded-xl transition-colors"
              >
                <Heading1 className="w-4 h-4 text-accent" />
                <span>تیتر کوچک</span>
              </button>

              <button
                type="button"
                onClick={() => addBlock("image")}
                className="flex items-center justify-center gap-1.5 py-2.5 px-2 bg-surface hover:bg-bg border border-border text-xs font-bold rounded-xl transition-colors"
              >
                <ImagePlus className="w-4 h-4 text-primary" />
                <span>تصویر</span>
              </button>

              <button
                type="button"
                onClick={() => addBlock("paragraph")}
                className="flex items-center justify-center gap-1.5 py-2.5 px-2 bg-surface hover:bg-bg border border-border text-xs font-bold rounded-xl transition-colors col-span-2 sm:col-span-1"
              >
                <AlignRight className="w-4 h-4 text-secondary" />
                <span>پاراگراف</span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-primary text-white font-bold rounded-xl hover:opacity-95 transition-opacity disabled:opacity-50 mt-4"
          >
            {loading
              ? "در حال ذخیره‌سازی..."
              : editingId
              ? "ذخیره تغییرات"
              : "ثبت مقاله"}
          </button>
        </form>
      </div>

      <div className="bg-surface border border-border rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-border">
          <h3 className="text-lg font-bold text-text-primary">مدیریت مقالات موجود</h3>
          <button
            onClick={fetchArticles}
            className="p-2 hover:bg-bg rounded-xl text-text-secondary transition-colors"
            title="بروزرسانی لیست"
          >
            <RefreshCw className={`w-4 h-4 ${fetchingList ? "animate-spin" : ""}`} />
          </button>
        </div>

        {fetchingList ? (
          <p className="text-xs text-text-secondary text-center py-6">
            در حال دریافت مقالات...
          </p>
        ) : articles.length === 0 ? (
          <p className="text-xs text-text-secondary text-center py-6">
            هنوز مقاله‌ای ثبت نشده است.
          </p>
        ) : (
          <div className="space-y-3">
            {articles.map((item) => (
              <div
                key={item._id}
                className="flex items-center justify-between p-4 bg-bg border border-border rounded-2xl gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <h4 className="font-bold text-sm text-text-primary truncate">
                    {item.title}
                  </h4>
                  <p className="text-xs text-text-secondary truncate dir-ltr text-right">
                    /{item.slug}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleEditClick(item)}
                    className="p-2 bg-surface hover:bg-secondary/10 text-secondary border border-border rounded-xl transition-colors"
                    title="ویرایش"
                  >
                    <Edit className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => item._id && handleDelete(item._id, item.title)}
                    className="p-2 bg-surface hover:bg-rose-50 text-rose-500 border border-border rounded-xl transition-colors"
                    title="حذف"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}