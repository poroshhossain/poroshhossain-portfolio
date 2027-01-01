import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { isAdminSession, requireAdminApi } from "@/features/auth/require-admin";
import {
  createSkillRecord,
  listSkills,
  SKILLS_CACHE_TAG,
  SkillServiceError,
} from "@/features/skills/services/skill.service";
import {
  createSkillSchema,
  skillListQuerySchema,
} from "@/features/skills/validations/skill.schema";

function errorResponse(error: unknown) {
  if (error instanceof SkillServiceError) {
    return NextResponse.json(
      { error: error.message },
      { status: error.status },
    );
  }
  console.error("Skills API error:", error);
  return NextResponse.json(
    { error: "Unable to complete the request." },
    { status: 500 },
  );
}

export async function GET(request: NextRequest) {
  try {
    const parsed = skillListQuerySchema.safeParse(
      Object.fromEntries(request.nextUrl.searchParams),
    );
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid query parameters." },
        { status: 400 },
      );
    }
    const isAdmin = await isAdminSession();
    const result = await listSkills(parsed.data, isAdmin);
    return NextResponse.json(result);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const unauthorized = await requireAdminApi();
    if (unauthorized) return unauthorized;

    const body: unknown = await request.json().catch(() => null);
    const parsed = createSkillSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid skill data.", details: parsed.error.flatten() },
        { status: 400 },
      );
    }
    const skill = await createSkillRecord(parsed.data);
    revalidateTag(SKILLS_CACHE_TAG, { expire: 0 });
    return NextResponse.json({ skill }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
