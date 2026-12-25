import { NextResponse } from 'next/server';
import dbConnect from './../../../../lib/dbConnect';
import Category from './../../../../models/Category';

const normalizeSlug = (value: string) =>
  value
    .toString()
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\u0600-\u06FFa-z0-9\-]/g, '')
    .replace(/\-+/g, '-')
    .replace(/^-+|-+$/g, '');

export async function GET() {
  try {
    await dbConnect();

    const categories = await Category.find({}).sort({ createdAt: -1 }).lean();
    const categoriesArray = Array.isArray(categories) ? categories : [];

    return NextResponse.json({ success: true, categories: categoriesArray });
  } catch (error) {
    console.error('خطا در دریافت گروه‌ها:', error);
    const errorMessage = error instanceof Error ? error.message : 'خطا در دریافت گروه‌ها';
    return NextResponse.json(
      { success: false, error: errorMessage, categories: [] },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();

    const { name, description, slug: rawSlug } = body;

    if (!name || String(name).trim() === '') {
      return NextResponse.json(
        { success: false, error: 'نام گروه الزامی است' },
        { status: 400 }
      );
    }

    const baseSlug = normalizeSlug(rawSlug || name) || `category-${Date.now()}`;
    const slug = encodeURIComponent(baseSlug);

    const existingCategory = await Category.findOne({
      $or: [{ slug }, { slug: baseSlug }],
    });
    if (existingCategory) {
      return NextResponse.json(
        { success: false, error: 'گروهی با این اسلاگ یا نام قبلاً ثبت شده است' },
        { status: 400 }
      );
    }

    const category = await Category.create({
      name: String(name).trim(),
      slug: baseSlug,
      description: description || '',
    });

    return NextResponse.json({
      success: true,
      category,
    });
  } catch (error) {
    console.error('خطا در ایجاد گروه:', error);
    const errorMessage = error instanceof Error ? error.message : 'خطا در ایجاد گروه';
    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    const { id, name, slug: rawSlug } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'شناسه گروه الزامی است' },
        { status: 400 }
      );
    }

    if (!name || String(name).trim() === '') {
      return NextResponse.json(
        { success: false, error: 'نام گروه نمی‌تواند خالی باشد' },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {
      name: String(name).trim(),
    };

    const normalizedSlug = normalizeSlug(rawSlug || '');
    if (normalizedSlug) {
      const duplicate = await Category.findOne({
        _id: { $ne: id },
        $or: [{ slug: normalizedSlug }, { slug: encodeURIComponent(normalizedSlug) }],
      });
      if (duplicate) {
        return NextResponse.json(
          { success: false, error: 'این اسلاگ قبلاً برای گروه دیگری ثبت شده است' },
          { status: 400 }
        );
      }
      updateData.slug = normalizedSlug;
    }

    const category = await Category.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!category) {
      return NextResponse.json(
        { success: false, error: 'گروه یافت نشد' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, category });
  } catch (error) {
    console.error('خطا در ویرایش گروه:', error);
    const errorMessage = error instanceof Error ? error.message : 'خطا در ویرایش گروه';
    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'شناسه گروه الزامی است' },
        { status: 400 }
      );
    }

    const category = await Category.findByIdAndDelete(id);

    if (!category) {
      return NextResponse.json(
        { success: false, error: 'گروه یافت نشد' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('خطا در حذف گروه:', error);
    const errorMessage = error instanceof Error ? error.message : 'خطا در حذف گروه';
    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 }
    );
  }
}