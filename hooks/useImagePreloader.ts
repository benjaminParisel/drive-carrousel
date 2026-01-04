"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { DriveFile } from "@/lib/types";
import { getImageUrls } from "@/lib/google-drive";

interface PreloadedImage {
  id: string;
  url: string;
  loaded: boolean;
}

export function useSlideshowPreloader(images: DriveFile[]) {
  const [preloadedImages, setPreloadedImages] = useState<Map<string, PreloadedImage>>(new Map());
  const [isPreloading, setIsPreloading] = useState(true);
  const [loadedCount, setLoadedCount] = useState(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  const preloadImage = useCallback((image: DriveFile): Promise<PreloadedImage> => {
    return new Promise((resolve) => {
      const urls = getImageUrls(image.id);
      const img = new Image();

      const tryNextUrl = (urlIndex: number) => {
        if (urlIndex >= urls.length) {
          // All URLs failed, resolve anyway to not block
          resolve({ id: image.id, url: urls[0], loaded: false });
          return;
        }

        img.onload = () => {
          resolve({ id: image.id, url: urls[urlIndex], loaded: true });
        };
        img.onerror = () => {
          tryNextUrl(urlIndex + 1);
        };
        img.src = urls[urlIndex];
      };

      tryNextUrl(0);
    });
  }, []);

  const preloadAll = useCallback(async (imagesToPreload: DriveFile[]) => {
    if (imagesToPreload.length === 0) {
      setIsPreloading(false);
      return;
    }

    setIsPreloading(true);
    setLoadedCount(0);
    setPreloadedImages(new Map());

    const newPreloaded = new Map<string, PreloadedImage>();
    let count = 0;

    // Preload in parallel batches of 4
    const batchSize = 4;
    for (let i = 0; i < imagesToPreload.length; i += batchSize) {
      const batch = imagesToPreload.slice(i, i + batchSize);

      const results = await Promise.all(batch.map(preloadImage));

      results.forEach((result) => {
        newPreloaded.set(result.id, result);
        count++;
        setLoadedCount(count);
        setPreloadedImages(new Map(newPreloaded));
      });
    }

    setIsPreloading(false);
  }, [preloadImage]);

  // Preload when images change
  useEffect(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = new AbortController();

    preloadAll(images);

    return () => {
      abortControllerRef.current?.abort();
    };
  }, [images, preloadAll]);

  const isImageLoaded = useCallback(
    (imageId: string) => preloadedImages.get(imageId)?.loaded ?? false,
    [preloadedImages]
  );

  const getPreloadedUrl = useCallback(
    (imageId: string) => preloadedImages.get(imageId)?.url ?? getImageUrls(imageId)[0],
    [preloadedImages]
  );

  const progress = images.length > 0 ? Math.round((loadedCount / images.length) * 100) : 100;

  return {
    isPreloading,
    loadedCount,
    totalCount: images.length,
    progress,
    isImageLoaded,
    getPreloadedUrl,
    preloadedImages,
  };
}
