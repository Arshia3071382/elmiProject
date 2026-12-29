import { NextResponse } from "next/server";
import dbConnect from "./../../../../lib/dbConnect";
import Article, { IBlock } from "./../../../../models/Article";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function toSlug(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}-]+/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeBlocks(rawBlocks: unknown): IBlock[] {
  if (!Array.isArray(rawBlocks)) return [];

  return rawBlocks
    .filter((b): b is Record<string, unknown> => Boolean(b && typeof b === "object"))
    .map((b) => {
      const type =
        b.type === "title-lg" ||
        b.type === "title-md" ||
        b.type === "title-sm" ||
        b.type === "image" ||
        b.type === "paragraph"
          ? b.type
          : "paragraph";
      const dir = b.dir === "ltr" ? "ltr" : "rtl";
      const rawUrl = typeof b.url === "string" ? b.url.trim() : "";
      const rawContent = typeof b.content === "string" ? b.content.trim() : "";
      const caption = typeof b.caption === "string" ? b.caption.trim() : "";

      if (type === "image") {
        const imageUrl = rawUrl || rawContent;
        return {
          type: "image",
          url: imageUrl,
          content: imageUrl,
          caption,
          dir,
        };
      }

      return {
        type,
        content: rawContent,
        dir,
      };
    });
}

export async function GET() {
  try {
    await dbConnect();
    const articles = await Article.find({}).sort({ createdAt: -1 }).lean();

    return NextResponse.json(
      { success: true, articles },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
          Pragma: "no-cache",
          Expires: "0",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "خطا در دریافت مقالات" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();

    let body: Record<string, unknown>;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "بدنه درخواست نامعتبر است" },
        { status: 400 }
      );
    }

    const title = typeof body.title === "string" ? body.title.trim() : "";
    const rawSlug = typeof body.slug === "string" ? body.slug.trim() : "";
    const slug = toSlug(rawSlug) || toSlug(title);
    const summary = typeof body.summary === "string" ? body.summary.trim() : "";
    const blocks = normalizeBlocks(body.blocks);

    if (!title || !slug) {
      return NextResponse.json(
        { success: false, message: "عنوان و اسلاگ الزامی هستند" },
        { status: 400 }
      );
    }

    const existing = await Article.findOne({ slug }).lean();
    if (existing) {
      return NextResponse.json(
        { success: false, message: "این اسلاگ قبلاً ثبت شده است" },
        { status: 409 }
      );
    }

    const newArticle = await Article.create({
      title,
      slug,
      summary,
      blocks,
    });

    return NextResponse.json(
      { success: true, message: "مقاله با موفقیت ثبت شد", article: newArticle },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("POST /api/articles error:", error);
    const message = error instanceof Error ? error.message : "خطا در ثبت مقاله";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    await dbConnect();

    let body: Record<string, unknown>;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "بدنه درخواست نامعتبر است" },
        { status: 400 }
      );
    }

    const _id = typeof body._id === "string" ? body._id.trim() : "";
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const rawSlug = typeof body.slug === "string" ? body.slug.trim() : "";
    const slug = toSlug(rawSlug) || toSlug(title);
    const summary = typeof body.summary === "string" ? body.summary.trim() : "";
    const blocks = normalizeBlocks(body.blocks);

    if (!_id) {
      return NextResponse.json(
        { success: false, message: "شناسه مقاله (_id) الزامی است" },
        { status: 400 }
      );
    }

    const updatedArticle = await Article.findByIdAndUpdate(
      _id,
      { title, slug, summary, blocks },
      { new: true, runValidators: true }
    );

    if (!updatedArticle) {
      return NextResponse.json(
        { success: false, message: "مقاله مورد نظر یافت نشد" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "مقاله با موفقیت بروزرسانی شد",
      article: updatedArticle,
    });
  } catch (error: unknown) {
    console.error("PUT /api/articles error:", error);
    const message =
      error instanceof Error ? error.message : "خطا در بروزرسانی مقاله";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, message: "شناسه مقاله الزامی است" },
        { status: 400 }
      );
    }

    const deletedArticle = await Article.findByIdAndDelete(id);

    if (!deletedArticle) {
      return NextResponse.json(
        { success: false, message: "مقاله مورد نظر یافت نشد" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: "مقاله با موفقیت حذف شد" });
  } catch {
    return NextResponse.json(
      { success: false, message: "خطا در حذف مقاله" },
      { status: 500 }
    );
  }
}