import { type NextRequest, NextResponse } from "next/server";
import { isAdminSession, requireAdminApi } from "@/features/auth/require-admin";
import {
  createProjectRecord,
  listProjects,
  ProjectServiceError,
} from "@/features/projects/services/project.service";
import {
  createProjectSchema,
  projectListQuerySchema,
} from "@/features/projects/validations/project.schema";

function errorResponse(error: unknown) {
  if (error instanceof ProjectServiceError) {
    return NextResponse.json(
      { error: error.message },
      { status: error.status },
    );
  }
  console.error("Projects API error:", error);
  return NextResponse.json(
    { error: "Unable to complete the request." },
    { status: 500 },
  );
}

export async function GET(request: NextRequest) {
  try {
    const parsed = projectListQuerySchema.safeParse(
      Object.fromEntries(request.nextUrl.searchParams),
    );
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid query parameters." },
        { status: 400 },
      );
    }
    const isAdmin = await isAdminSession();
    const result = await listProjects(parsed.data, isAdmin);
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
    const parsed = createProjectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid project data.", details: parsed.error.flatten() },
        { status: 400 },
      );
    }
    const project = await createProjectRecord(parsed.data);
    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
