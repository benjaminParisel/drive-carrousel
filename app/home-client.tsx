"use client";

import { useState } from "react";
import { DriveFolder, DriveFile } from "@/lib/types";
import FolderCard from "@/components/FolderCard";
import ImageGrid from "@/components/ImageGrid";
import Slideshow from "@/components/Slideshow";

interface HomeClientProps {
  folders: DriveFolder[];
  images: DriveFile[];
  formUrl?: string;
}

export default function HomeClient({ folders, images, formUrl }: HomeClientProps) {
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
      {formUrl && (
        <section>
          <a
            href={formUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-4 p-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-md border border-gray-100 dark:border-gray-700 transition-all hover:scale-[1.02]"
          >
            <div className="flex-shrink-0 w-12 h-12 bg-green-50 dark:bg-green-900/30 rounded-lg flex items-center justify-center group-hover:bg-green-100 dark:group-hover:bg-green-900/50">
              <svg
                className="w-6 h-6 text-green-500 dark:text-green-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-medium text-gray-900 dark:text-white truncate group-hover:text-green-600 dark:group-hover:text-green-400">
                Formulaire
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Ajouter des photos
              </p>
            </div>
            <svg
              className="w-5 h-5 text-gray-400 group-hover:text-green-500 group-hover:translate-x-1 transition-transform"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
              />
            </svg>
          </a>
        </section>
      )}

      {hasFolders && (
        <section>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Concours Photos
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
