import { NextResponse } from "next/server";
import dbConnect from "./../../../../../lib/dbConnect";
import Article, { IBlock } from "./../../../../../models/Article";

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

// ویرایش مقاله
export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;
    const body = await req.json();

    const updatePayload: Record<string, unknown> = { ...body };
    if (Array.isArray(body?.blocks)) {
      updatePayload.blocks = normalizeBlocks(body.blocks);
    }

    const updatedArticle = await Article.findByIdAndUpdate(id, updatePayload, {
      new: true,
      runValidators: true,
    });

    if (!updatedArticle) {
      return NextResponse.json(
        { success: false, message: "مقاله پیدا نشد" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: updatedArticle });
  } catch {
    return NextResponse.json(
      { success: false, message: "خطا در ویرایش مقاله" },
      { status: 500 }
    );
  }
}

// حذف مقاله
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();
    const { id } = await params;

    const deletedArticle = await Article.findByIdAndDelete(id);

    if (!deletedArticle) {
      return NextResponse.json(
        { success: false, message: "مقاله پیدا نشد" },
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