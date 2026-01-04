import { NextResponse } from "next/server";
import { listFolders, getRootFolderId } from "@/lib/google-drive";

export async function GET() {
  try {
    const rootId = getRootFolderId();
    const folders = await listFolders(rootId);

    return NextResponse.json({ folders });
  } catch (error) {
    console.error("Error fetching root folders:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch folders" },
      { status: 500 }
    );
  }
}
