import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { isAdminSession, requireAdminApi } from "@/features/auth/require-admin";
import {
  deleteSkillRecord,
  getSkillForViewer,
  SKILLS_CACHE_TAG,
  SkillServiceError,
  updateSkillRecord,
} from "@/features/skills/services/skill.service";
import { updateSkillSchema } from "@/features/skills/validations/skill.schema";

function errorResponse(error: unknown) {
  if (error instanceof SkillServiceError) {
    return NextResponse.json(
      { error: error.message },
      { status: error.status },
    );
  }
  console.error("Skill API error:", error);
  return NextResponse.json(
    { error: "Unable to complete the request." },
    { status: 500 },
  );
}

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const isAdmin = await isAdminSession();
    const skill = await getSkillForViewer(id, isAdmin);
    return NextResponse.json({ skill });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const unauthorized = await requireAdminApi();
    if (unauthorized) return unauthorized;

    const { id } = await context.params;
    const body: unknown = await request.json().catch(() => null);
    const parsed = updateSkillSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid skill data.", details: parsed.error.flatten() },
        { status: 400 },
      );
    }
    const skill = await updateSkillRecord(id, parsed.data);
    revalidateTag(SKILLS_CACHE_TAG, { expire: 0 });
    return NextResponse.json({ skill });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const unauthorized = await requireAdminApi();
    if (unauthorized) return unauthorized;

    const { id } = await context.params;
    await deleteSkillRecord(id);
    revalidateTag(SKILLS_CACHE_TAG, { expire: 0 });
    return NextResponse.json({ success: true });
  } catch (error) {
    return errorResponse(error);
  }
}
