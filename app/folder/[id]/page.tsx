import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getFolderContents, buildBreadcrumb, getFolderInfo } from "@/lib/google-drive";
import Breadcrumb from "@/components/Breadcrumb";
import { FolderSkeleton, GridSkeleton } from "@/components/Loading";
import FolderPageClient from "./folder-client";

interface FolderPageProps {
  params: Promise<{ id: string }>;
}

async function FolderContent({ id }: { id: string }) {
  try {
    const [contents, path, folderInfo] = await Promise.all([
      getFolderContents(id),
      buildBreadcrumb(id),
      getFolderInfo(id),
    ]);

    if (!folderInfo) {
      notFound();
    }

    return (
      <div>
        <Breadcrumb items={path} />
        <FolderPageClient
          folders={contents.folders}
          images={contents.images}
          folderName={folderInfo.name}
        />
      </div>
    );
  } catch (error) {
    return (
      <div className="text-center py-12">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full mb-4">
          <svg
            className="w-8 h-8 text-red-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          Erreur de chargement
        </h2>
        <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
          {error instanceof Error
            ? error.message
            : "Impossible de charger le contenu du dossier."}
        </p>
      </div>
    );
  }
}

function LoadingFallback() {
  return (
    <div className="space-y-8">
      <div className="flex items-center gap-2 mb-6">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-16 animate-pulse"></div>
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-4 animate-pulse"></div>
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24 animate-pulse"></div>
      </div>
      <div>
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-48 mb-4 animate-pulse"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <FolderSkeleton key={i} />
          ))}
        </div>
      </div>
      <div>
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-32 mb-4 animate-pulse"></div>
        <GridSkeleton count={12} />
      </div>
    </div>
  );
}

export default async function FolderPage({ params }: FolderPageProps) {
  const { id } = await params;

  return (
    <Suspense fallback={<LoadingFallback />}>
      <FolderContent id={id} />
    </Suspense>
  );
}

export async function generateMetadata({ params }: FolderPageProps) {
  const { id } = await params;

  try {
    const folderInfo = await getFolderInfo(id);
    if (folderInfo) {
      return {
        title: `${folderInfo.name} - Concours déguisement 2G2F 2026`,
        description: `Parcourez les images du dossier ${folderInfo.name}`,
      };
    }
  } catch {
    // Fallback metadata
  }

  return {
    title: "Concours déguisement 2G2F 2026",
  };
}
