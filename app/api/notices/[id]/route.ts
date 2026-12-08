import { NextRequest, NextResponse } from "next/server";
import {
  deleteNoticeAsAdmin,
  resolveNoticeViewer,
  updateNoticeAsAdmin,
} from "@/lib/notices/service";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const viewer = await resolveNoticeViewer(req);
    if (!viewer) {
      return NextResponse.json(
        { error: "Unauthorized: Please sign in." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const body = await req.json().catch(() => ({}));
    const result = await updateNoticeAsAdmin(viewer, id, body);

    if (result.error || !result.notice) {
      return NextResponse.json(
        { error: result.error || "Could not update notice." },
        { status: result.status }
      );
    }

    return NextResponse.json({ notice: result.notice, success: true });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to update notice.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const viewer = await resolveNoticeViewer(req);
    if (!viewer) {
      return NextResponse.json(
        { error: "Unauthorized: Please sign in." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const result = await deleteNoticeAsAdmin(viewer, id);

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error || "Could not delete notice." },
        { status: result.status }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to delete notice.",
      },
      { status: 500 }
    );
  }
}
