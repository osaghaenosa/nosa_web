import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  deleteCourse,
  getCourses,
  upsertCourse,
  type CourseRecord,
} from "@/lib/storage";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const courses = await getCourses();
  return NextResponse.json({ courses });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as Partial<CourseRecord>;
  if (!body.title || !String(body.title).trim()) {
    return NextResponse.json(
      { error: "Course title is required." },
      { status: 400 }
    );
  }
  if (!body.summary || !String(body.summary).trim()) {
    return NextResponse.json(
      { error: "Short summary is required." },
      { status: 400 }
    );
  }

  const course = await upsertCourse(body);
  try {
    revalidatePath("/courses");
    revalidatePath(`/courses/${course.slug}`);
  } catch {
    // Ignore revalidation errors outside Next request context
  }

  const courses = await getCourses();
  return NextResponse.json({ ok: true, course, courses });
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id") || searchParams.get("slug") || "";
  if (!id.trim()) {
    return NextResponse.json(
      { error: "Missing course id or slug." },
      { status: 400 }
    );
  }

  await deleteCourse(id);
  try {
    revalidatePath("/courses");
  } catch {
    // Ignore
  }

  const courses = await getCourses();
  return NextResponse.json({ ok: true, courses });
}
