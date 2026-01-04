import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  const searchParams = request.nextUrl.searchParams;

  // Reconstruct the Google URL
  let googleUrl: string;

  const type = path[0];

  if (type === "thumbnail") {
    // /api/proxy/thumbnail/[fileId]?sz=400
    const fileId = path[1];
    const size = searchParams.get("sz") || "400";
    googleUrl = `https://drive.google.com/thumbnail?id=${fileId}&sz=w${size}`;
  } else if (type === "image") {
    // /api/proxy/image/[fileId]
    const fileId = path[1];
    googleUrl = `https://drive.google.com/uc?export=view&id=${fileId}`;
  } else if (type === "lh3") {
    // /api/proxy/lh3/[...rest] - proxy lh3.googleusercontent.com URLs
    const restPath = path.slice(1).join("/");
    const queryString = searchParams.toString();
    googleUrl = `https://lh3.googleusercontent.com/${restPath}${queryString ? `?${queryString}` : ""}`;
  } else {
    return NextResponse.json({ error: "Invalid proxy type" }, { status: 400 });
  }

  try {
    const response = await fetch(googleUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      redirect: "follow",
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Failed to fetch: ${response.status}` },
        { status: response.status }
      );
    }

    const contentType = response.headers.get("content-type") || "image/jpeg";
    const buffer = await response.arrayBuffer();

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400", // Cache for 24 hours
      },
    });
  } catch (error) {
    console.error("Proxy error:", error);
    return NextResponse.json(
      { error: "Failed to fetch image" },
      { status: 500 }
    );
  }
}
