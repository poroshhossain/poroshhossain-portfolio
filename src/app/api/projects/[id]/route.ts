import { type NextRequest, NextResponse } from "next/server";
import { isAdminSession, requireAdminApi } from "@/features/auth/require-admin";
import {
  deleteProjectRecord,
  getProjectForViewer,
  ProjectServiceError,
  updateProjectRecord,
} from "@/features/projects/services/project.service";
import { updateProjectSchema } from "@/features/projects/validations/project.schema";

function errorResponse(error: unknown) {
  if (error instanceof ProjectServiceError) {
    return NextResponse.json(
      { error: error.message },
      { status: error.status },
    );
  }
  console.error("Project API error:", error);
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
    const project = await getProjectForViewer(id, isAdmin);
    return NextResponse.json({ project });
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
    const parsed = updateProjectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid project data.", details: parsed.error.flatten() },
        { status: 400 },
      );
    }
    const project = await updateProjectRecord(id, parsed.data);
    return NextResponse.json({ project });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const unauthorized = await requireAdminApi();
    if (unauthorized) return unauthorized;

    const { id } = await context.params;
    await deleteProjectRecord(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return errorResponse(error);
  }
}
