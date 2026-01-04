import { DriveFile, DriveFolder, BreadcrumbItem, GoogleDriveApiResponse } from "./types";

const API_KEY = process.env.GOOGLE_API_KEY;
const ROOT_FOLDER_ID = process.env.GOOGLE_DRIVE_FOLDER_ID;

const DRIVE_API_BASE = "https://www.googleapis.com/drive/v3/files";

// Use proxy to avoid CORS issues
export function getImageUrl(fileId: string): string {
  return `/api/proxy/image/${fileId}`;
}

export function getImageUrls(fileId: string): string[] {
  return [
    `/api/proxy/image/${fileId}`,
    `/api/proxy/thumbnail/${fileId}?sz=2000`,
  ];
}

export function getThumbnailUrl(fileId: string, size: number = 400): string {
  return `/api/proxy/thumbnail/${fileId}?sz=${size}`;
}

export function getThumbnailUrls(fileId: string, thumbnailLink?: string, size: number = 400): string[] {
  const urls: string[] = [];

  // Use thumbnailLink from API via proxy if available (most reliable)
  if (thumbnailLink) {
    // Convert lh3.googleusercontent.com URL to proxy URL
    const lh3Match = thumbnailLink.match(/https:\/\/lh3\.googleusercontent\.com\/(.+)/);
    if (lh3Match) {
      const path = lh3Match[1].replace(/=s\d+$/, `=s${size}`);
      urls.push(`/api/proxy/lh3/${path}`);
    }
  }

  // Proxy through our API to avoid CORS
  urls.push(`/api/proxy/thumbnail/${fileId}?sz=${size}`);

  // Direct proxy as fallback
  urls.push(`/api/proxy/image/${fileId}`);

  return urls;
}

export function getRootFolderId(): string {
  if (!ROOT_FOLDER_ID) {
    throw new Error("GOOGLE_DRIVE_FOLDER_ID is not configured");
  }
  return ROOT_FOLDER_ID;
}

async function fetchFromDrive(query: string, fields: string): Promise<DriveFile[]> {
  if (!API_KEY) {
    throw new Error("GOOGLE_API_KEY is not configured");
  }

  const params = new URLSearchParams({
    q: query,
    key: API_KEY,
    fields: `files(${fields})`,
    pageSize: "1000",
  });

  const response = await fetch(`${DRIVE_API_BASE}?${params}`, {
    cache: "no-store", // Always fetch fresh data for auto-reload to work
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Google Drive API error: ${response.status} - ${error}`);
  }

  const data: GoogleDriveApiResponse = await response.json();
  return data.files || [];
}

export async function listFolders(parentId: string): Promise<DriveFolder[]> {
  const query = `'${parentId}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`;
  const files = await fetchFromDrive(query, "id,name,mimeType");

  return files.sort((a, b) => a.name.localeCompare(b.name));
}

export async function listImages(parentId: string): Promise<DriveFile[]> {
  const query = `'${parentId}' in parents and mimeType contains 'image/' and trashed=false`;
  const files = await fetchFromDrive(query, "id,name,mimeType,thumbnailLink,webContentLink");

  return files.sort((a, b) => a.name.localeCompare(b.name));
}

export async function getFolderInfo(folderId: string): Promise<{ name: string; parents?: string[] } | null> {
  if (!API_KEY) {
    throw new Error("GOOGLE_API_KEY is not configured");
  }

  const params = new URLSearchParams({
    key: API_KEY,
    fields: "name,parents",
  });

  const response = await fetch(`${DRIVE_API_BASE}/${folderId}?${params}`, {
    cache: "no-store", // Fresh data for auto-reload
  });

  if (!response.ok) {
    if (response.status === 404) {
      return null;
    }
    throw new Error(`Google Drive API error: ${response.status}`);
  }

  return response.json();
}

export async function buildBreadcrumb(folderId: string): Promise<BreadcrumbItem[]> {
  const rootId = getRootFolderId();
  const path: BreadcrumbItem[] = [];
  let currentId: string | undefined = folderId;

  while (currentId && currentId !== rootId) {
    const info = await getFolderInfo(currentId);
    if (!info) break;

    path.unshift({ id: currentId, name: info.name });
    currentId = info.parents?.[0];
  }

  return path;
}

export async function getFolderContents(folderId: string): Promise<{
  folders: DriveFolder[];
  images: DriveFile[];
}> {
  const [folders, images] = await Promise.all([
    listFolders(folderId),
    listImages(folderId),
  ]);

  return { folders, images };
}
