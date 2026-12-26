// مسیر فایل: src/app/api/courses/route.ts

import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import dbConnect from "./../../../../lib/dbConnect";
import Course from "./../../../../models/Course";
import Category from "./../../../../models/Category";
import { extractAparatEmbedUrl } from "./../../../../lib/aparatUtils";

const registerModels = () => {
  if (!Category) console.log("Category model initialized");
  if (!Course) console.log("Course model initialized");
};

const createSlug = (text: string) => {
  return text
    .toString()
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\u0600-\u06FFa-z0-9\-]/g, "")
    .replace(/\-+/g, "-")
    .replace(/^-+|-+$/g, "");
};

const generateUniqueSlug = async (rawSlug: string, excludeId?: string) => {
  const baseSlug = createSlug(rawSlug) || `course-${Date.now()}`;
  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const query: Record<string, unknown> = { slug };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    const existing = await Course.findOne(query).select("_id").lean();
    if (!existing) break;
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
};

export async function GET(req: Request) {
  try {
    await dbConnect();
    registerModels();

    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");

    const query = category ? { category } : {};

    const courses = await Course.find(query)
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      courses: Array.isArray(courses) ? courses : [],
    });
  } catch (error) {
    console.error("خطا در GET courses:", error);
    return NextResponse.json(
      { success: false, error: "خطا در دریافت دوره‌ها", courses: [] },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await dbConnect();
    registerModels();

    const formData = await req.formData();
    const name = formData.get("name") as string;
    const rawSlug = (formData.get("slug") as string) || "";
    const categoryId = formData.get("categoryId") as string;
    const description = (formData.get("description") as string) || "";
    const duration = (formData.get("duration") as string) || "";
    const teacher = (formData.get("teacher") as string) || "";

    const videoInput =
      formData.get("video") || formData.get("file") || formData.get("videoUrl");
    let videoUrl = "";

    if (!name || !categoryId) {
      return NextResponse.json(
        { success: false, error: "نام دوره و گروه الزامی است" },
        { status: 400 }
      );
    }

    if (videoInput instanceof File && videoInput.size > 0) {
      const buffer = Buffer.from(await videoInput.arrayBuffer());
      const safeFilename = `${Date.now()}-${videoInput.name.replace(/[^a-zA-Z0-9.]/g, "-")}`;
      const uploadDir = path.join(process.cwd(), "public", "uploads");
      const filePath = path.join(uploadDir, safeFilename);

      await mkdir(uploadDir, { recursive: true });
      await writeFile(filePath, buffer);

      videoUrl = `/uploads/${safeFilename}`;
    } else if (typeof videoInput === "string" && videoInput.trim() !== "") {
      videoUrl = extractAparatEmbedUrl(videoInput);
    }

    const slug = await generateUniqueSlug(rawSlug.trim() || name.trim());

    const course = await Course.create({
      name: name.trim(),
      slug,
      category: categoryId,
      teacher: teacher.trim(),
      description: description.trim(),
      duration: duration.trim(),
      videoUrl: videoUrl || "",
    });

    const populatedCourse = await Course.findById(course._id)
      .populate("category", "name slug")
      .lean();
    return NextResponse.json({ success: true, course: populatedCourse });
  } catch (error) {
    console.error("خطا در POST course:", error);
    return NextResponse.json(
      { success: false, error: "خطا در ایجاد دوره" },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    await dbConnect();
    registerModels();

    const contentType = req.headers.get("content-type") || "";

    let id = "";
    let name = "";
    let rawSlug: string | null = null;
    let categoryId = "";
    let description = "";
    let duration = "";
    let teacher = "";
    let processedVideoUrl = "";

    if (contentType.includes("application/json")) {
      const body = await req.json();
      id = String(body.id || "").trim();
      name = String(body.name || "").trim();
      rawSlug = typeof body.slug === "string" ? body.slug : null;
      categoryId = String(body.categoryId || body.category || "").trim();
      description = String(body.description || "").trim();
      duration = String(body.duration || "").trim();
      teacher = String(body.teacher || "").trim();
      const rawVideoUrl = String(body.videoUrl || "").trim();
      if (rawVideoUrl) {
        processedVideoUrl = extractAparatEmbedUrl(rawVideoUrl);
      }
    } else {
      const formData = await req.formData();
      id = String(formData.get("id") || "").trim();
      name = String(formData.get("name") || "").trim();
      const slugVal = formData.get("slug");
      rawSlug = typeof slugVal === "string" ? slugVal : null;
      categoryId = String(
        formData.get("categoryId") || formData.get("category") || ""
      ).trim();
      description = String(formData.get("description") || "").trim();
      duration = String(formData.get("duration") || "").trim();
      teacher = String(formData.get("teacher") || "").trim();

      const videoInput =
        formData.get("video") || formData.get("file") || formData.get("videoUrl");

      if (videoInput instanceof File && videoInput.size > 0) {
        const buffer = Buffer.from(await videoInput.arrayBuffer());
        const safeFilename = `${Date.now()}-${videoInput.name.replace(/[^a-zA-Z0-9.]/g, "-")}`;
        const uploadDir = path.join(process.cwd(), "public", "uploads");
        const filePath = path.join(uploadDir, safeFilename);

        await mkdir(uploadDir, { recursive: true });
        await writeFile(filePath, buffer);

        processedVideoUrl = `/uploads/${safeFilename}`;
      } else if (typeof videoInput === "string" && videoInput.trim() !== "") {
        processedVideoUrl = extractAparatEmbedUrl(videoInput);
      }
    }

    if (!id || !name || !categoryId) {
      return NextResponse.json(
        { success: false, error: "شناسه، نام دوره و گروه الزامی هستند" },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {
      name,
      category: categoryId,
      teacher,
      description,
      duration,
    };

    if (rawSlug !== null && rawSlug.trim() !== "") {
      updateData.slug = await generateUniqueSlug(rawSlug.trim(), id);
    }

    if (processedVideoUrl) {
      updateData.videoUrl = processedVideoUrl;
    }

    const updatedCourse = await Course.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    })
      .populate("category", "name slug")
      .lean();

    if (!updatedCourse) {
      return NextResponse.json(
        { success: false, error: "دوره مورد نظر یافت نشد" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, course: updatedCourse });
  } catch (error) {
    console.error("خطا در PUT course:", error);
    return NextResponse.json(
      { success: false, error: "خطا در ویرایش دوره" },
      { status: 500 }
    );
  }
}
export async function DELETE(req: Request) {
  try {
    await dbConnect();
    registerModels();

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "شناسه دوره الزامی است" },
        { status: 400 }
      );
    }

    await Course.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("خطا در DELETE course:", error);
    return NextResponse.json(
      { success: false, error: "خطا در حذف دوره" },
      { status: 500 }
    );
  }
}