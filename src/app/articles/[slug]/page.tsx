import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Calendar, Heart, ExternalLink } from "lucide-react";
import dbConnect from "./../../../../lib/dbConnect";
import Article, {
  IArticle,
  IBlock,
  TextDirection,
} from "./../../../../models/Article";
import Container from "@/component/Container";
import { ArticleImage } from "./ArticleImage";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

function normalizeSlugQuery(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}-]+/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

async function getArticle(slug: string) {
  try {
    await dbConnect();
    let decodedSlug = slug;
    try {
      decodedSlug = decodeURIComponent(slug);
    } catch {
      decodedSlug = slug;
    }

    const candidates = Array.from(
      new Set(
        [
          slug,
          decodedSlug,
          normalizeSlugQuery(slug),
          normalizeSlugQuery(decodedSlug),
        ].filter(Boolean),
      ),
    );

    const article = await Article.findOne({
      slug: { $in: candidates },
    }).lean<IArticle>();

    if (!article) return null;

    return {
      ...article,
      _id: String(article._id),
      createdAt: article.createdAt
        ? new Date(article.createdAt).toISOString()
        : null,
    };
  } catch (error) {
    console.error("خطا در دریافت مقاله:", error);
    return null;
  }
}

function truncateUrl(url: string, maxLength: number = 40): string {
  if (!url) return "";
  if (url.length <= maxLength) return url;
  return `${url.substring(0, 20)}...${url.substring(url.length - 15)}`;
}

function isSafeImageSrc(src: string): boolean {
  const trimmed = src.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export default async function ArticleDetailsPage({ params }: PageProps) {
  const { slug } = await params;
  const article = await getArticle(slug);

  if (!article) {
    notFound();
  }

  const formattedDate = article.createdAt
    ? new Date(article.createdAt).toLocaleDateString("fa-IR", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  return (
    <main
      className="min-h-screen bg-bg py-12 font-[iranSans-r] text-text-primary overflow-x-hidden"
      dir="rtl"
    >
      <Container>
        <div className="max-w-3xl mx-auto w-full text-right">
          <div className="mb-8">
            <Link
              href="/articles"
              className="inline-flex items-center gap-2 text-sm font-bold text-text-secondary hover:text-secondary transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
              <span>بازگشت به لیست مقالات</span>
            </Link>
          </div>

          <header className="bg-surface rounded-3xl p-6 sm:p-8 border border-border shadow-sm mb-8 break-words overflow-hidden text-right">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-[iranBold] text-primary leading-tight mb-4 break-words text-right">
              {article.title}
            </h1>

            {article.summary && (
              <p className="text-text-secondary text-sm sm:text-base leading-relaxed mb-6 border-r-4 border-accent pr-4 pl-2 bg-accent/10 py-2.5 rounded-l-lg break-words text-right">
                {article.summary}
              </p>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-border text-xs text-text-secondary font-medium">
              {formattedDate && (
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-accent" />
                  <span>انتشار: {formattedDate}</span>
                </div>
              )}

              <div className="flex items-center gap-1.5 bg-rose-50 text-rose-600 px-3 py-1 rounded-full font-bold border border-rose-100">
                <Heart className="w-3.5 h-3.5 fill-rose-500" />
                <span>{article.likes} لایک</span>
              </div>
            </div>
          </header>

          <div className="bg-surface rounded-3xl p-6 sm:p-8 border border-border shadow-sm space-y-5 overflow-hidden w-full">
            {article.blocks && article.blocks.length > 0 ? (
              article.blocks.map((block: IBlock, index: number) => {
                const blockDir: TextDirection = block.dir || "rtl";
                const alignClass =
                  blockDir === "ltr" ? "text-left" : "text-right";

                if (block.type === "title-lg") {
                  return (
                    <h2
                      key={index}
                      dir={blockDir}
                      className={`text-2xl sm:text-3xl font-[iranBold] text-primary leading-snug pt-3 break-words ${alignClass}`}
                    >
                      {block.content}
                    </h2>
                  );
                }

                if (block.type === "title-md") {
                  return (
                    <h3
                      key={index}
                      dir={blockDir}
                      className={`text-xl sm:text-2xl font-[iranBold] text-primary leading-snug pt-2 break-words ${alignClass}`}
                    >
                      {block.content}
                    </h3>
                  );
                }

                if (block.type === "title-sm") {
                  return (
                    <h4
                      key={index}
                      dir={blockDir}
                      className={`text-lg sm:text-xl font-bold text-secondary leading-snug pt-1 break-words ${alignClass}`}
                    >
                      {block.content}
                    </h4>
                  );
                }

                if (block.type === "image") {
                  const src = (block.url || block.content || "").trim();
                  if (!isSafeImageSrc(src)) return null;

                  return (
                    <ArticleImage
                      key={index}
                      src={src}
                      alt={article.title}
                      caption={block.caption}
                      dir={blockDir}
                      alignClass={alignClass}
                    />
                  );
                }

                const isLink =
                  block.content.startsWith("http://") ||
                  block.content.startsWith("https://");

                if (isLink) {
                  return (
                    <div
                      key={index}
                      dir={blockDir}
                      className={`my-3 p-3 bg-bg rounded-xl border border-border ${alignClass}`}
                    >
                      <a
                        href={block.content}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-secondary hover:underline font-bold text-sm break-all"
                        dir="ltr"
                      >
                        <ExternalLink className="w-4 h-4 shrink-0" />
                        <span>{truncateUrl(block.content)}</span>
                      </a>
                    </div>
                  );
                }

                return (
                  <p
                    key={index}
                    dir={blockDir}
                    className={`text-text-primary text-base sm:text-lg leading-loose whitespace-pre-line break-words w-full overflow-hidden ${alignClass}`}
                  >
                    {block.content}
                  </p>
                );
              })
            ) : (
              <p className="text-text-secondary text-center py-6">
                محتوایی برای این مقاله ثبت نشده است.
              </p>
            )}
          </div>
        </div>
      </Container>
    </main>
  );
}
