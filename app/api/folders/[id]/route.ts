import { NextResponse } from "next/server";
import { getFolderContents, buildBreadcrumb } from "@/lib/google-drive";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const [contents, path] = await Promise.all([
      getFolderContents(id),
      buildBreadcrumb(id),
    ]);

    return NextResponse.json({
      folders: contents.folders,
      images: contents.images,
      path,
    });
  } catch (error) {
    console.error("Error fetching folder contents:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch folder contents" },
      { status: 500 }
    );
  }
}
