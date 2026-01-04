"use client";

import { useState } from "react";
import { DriveFolder, DriveFile } from "@/lib/types";
import FolderCard from "@/components/FolderCard";
import ImageGrid from "@/components/ImageGrid";
import Slideshow from "@/components/Slideshow";

interface HomeClientProps {
  folders: DriveFolder[];
  images: DriveFile[];
}

export default function HomeClient({ folders, images }: HomeClientProps) {
  const [showSlideshow, setShowSlideshow] = useState(false);

  const hasFolders = folders.length > 0;
  const hasImages = images.length > 0;

  if (!hasFolders && !hasImages) {
    return (
      <div className="text-center py-12">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full mb-4">
          <svg
            className="w-8 h-8 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
            />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          Dossier vide
        </h2>
        <p className="text-gray-500 dark:text-gray-400">
          Le dossier racine ne contient ni dossiers ni images
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {hasFolders && (
        <section>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Dossiers
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {folders.map((folder) => (
              <FolderCard key={folder.id} folder={folder} />
            ))}
          </div>
        </section>
      )}

      {hasImages && (
        <section>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Images
          </h2>
          <ImageGrid
            images={images}
            onStartSlideshow={() => setShowSlideshow(true)}
          />
        </section>
      )}

      {showSlideshow && (
        <Slideshow images={images} onClose={() => setShowSlideshow(false)} />
      )}
    </div>
  );
}
