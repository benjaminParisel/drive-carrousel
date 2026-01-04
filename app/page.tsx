import { Suspense } from "react";
import { listFolders, listImages, getRootFolderId } from "@/lib/google-drive";
import FolderCard from "@/components/FolderCard";
import ImageGrid from "@/components/ImageGrid";
import Loading, { FolderSkeleton, GridSkeleton } from "@/components/Loading";
import HomeClient from "./home-client";

async function RootFolderContent() {
  try {
    const rootId = getRootFolderId();
    const [folders, images] = await Promise.all([
      listFolders(rootId),
      listImages(rootId),
    ]);

    return <HomeClient folders={folders} images={images} />;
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
            : "Impossible de charger le contenu. Vérifiez la configuration de l'API Google Drive."}
        </p>
      </div>
    );
  }
}

function LoadingFallback() {
  return (
    <div className="space-y-8">
      <div>
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-48 mb-4 animate-pulse"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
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

export default function HomePage() {
  return (
    <div>
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Galerie Google Drive
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          Parcourez les dossiers et images de la galerie
        </p>
      </header>

      <Suspense fallback={<LoadingFallback />}>
        <RootFolderContent />
      </Suspense>
    </div>
  );
}
