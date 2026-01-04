export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  thumbnailLink?: string;
  webContentLink?: string;
}

export interface DriveFolder {
  id: string;
  name: string;
  mimeType: string;
}

export interface FolderContents {
  folders: DriveFolder[];
  images: DriveFile[];
  path: BreadcrumbItem[];
}

export interface BreadcrumbItem {
  id: string;
  name: string;
}

export interface GoogleDriveApiResponse {
  files: DriveFile[];
}
