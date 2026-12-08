import { NextRequest, NextResponse } from "next/server";
import {
  createNoticeAsAdmin,
  listNoticesForViewer,
  resolveNoticeViewer,
} from "@/lib/notices/service";

export async function GET(req: NextRequest) {
  try {
    const viewer = await resolveNoticeViewer(req);
    if (!viewer) {
      return NextResponse.json(
        { error: "Unauthorized: Please sign in." },
        { status: 401 }
      );
    }

    const audienceFilter = req.nextUrl.searchParams.get("audience");
    const schoolIdOverride = req.nextUrl.searchParams.get("school_id");

    const notices = await listNoticesForViewer(viewer, {
      audienceFilter,
      schoolIdOverride,
    });

    return NextResponse.json(
      {
        notices,
        viewer: {
          userId: viewer.userId,
          schoolId: viewer.schoolId,
          isSystemAdmin: viewer.isSystemAdmin,
          audienceGroup: viewer.audienceGroup,
          roles: viewer.roles,
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err: unknown) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to load notices.",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const viewer = await resolveNoticeViewer(req);
    if (!viewer) {
      return NextResponse.json(
        { error: "Unauthorized: Please sign in." },
        { status: 401 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const result = await createNoticeAsAdmin(viewer, body);

    if (result.error || !result.notice) {
      return NextResponse.json(
        { error: result.error || "Could not create notice." },
        { status: result.status }
      );
    }

    return NextResponse.json(
      { notice: result.notice, success: true },
      { status: 201 }
    );
  } catch (err: unknown) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to publish notice.",
      },
      { status: 500 }
    );
  }
}
