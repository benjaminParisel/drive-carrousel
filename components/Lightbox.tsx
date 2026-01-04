"use client";

import { useEffect, useState, useCallback } from "react";
import { DriveFile } from "@/lib/types";
import { getImageUrls } from "@/lib/google-drive";

interface LightboxProps {
  images: DriveFile[];
  currentIndex: number;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
}

export default function Lightbox({
  images,
  currentIndex,
  onClose,
  onPrevious,
  onNext,
}: LightboxProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [urlIndex, setUrlIndex] = useState(0);
  const currentImage = images[currentIndex];
  const imageUrls = getImageUrls(currentImage.id);
  const imageUrl = imageUrls[urlIndex];

  const handleImageError = useCallback(() => {
    if (urlIndex < imageUrls.length - 1) {
      setUrlIndex(urlIndex + 1);
      setIsLoading(true);
    }
  }, [urlIndex, imageUrls.length]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      switch (e.key) {
        case "Escape":
          onClose();
          break;
        case "ArrowLeft":
          onPrevious();
          break;
        case "ArrowRight":
          onNext();
          break;
      }
    },
    [onClose, onPrevious, onNext]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [handleKeyDown]);

  useEffect(() => {
    setIsLoading(true);
    setUrlIndex(0);
  }, [currentIndex]);

  // Preload next image
  useEffect(() => {
    if (currentIndex < images.length - 1) {
      const nextUrls = getImageUrls(images[currentIndex + 1].id);
      const nextImage = new Image();
      nextImage.src = nextUrls[0];
    }
  }, [currentIndex, images]);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
      onClick={onClose}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-10 p-2 text-white/70 hover:text-white transition-colors"
        aria-label="Fermer"
      >
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </button>

      {/* Navigation buttons */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onPrevious();
        }}
        className="absolute left-4 z-10 p-2 text-white/70 hover:text-white transition-colors"
        aria-label="Image précédente"
      >
        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 19l-7-7 7-7"
          />
        </svg>
      </button>

      <button
        onClick={(e) => {
          e.stopPropagation();
          onNext();
        }}
        className="absolute right-4 z-10 p-2 text-white/70 hover:text-white transition-colors"
        aria-label="Image suivante"
      >
        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5l7 7-7 7"
          />
        </svg>
      </button>

      {/* Image container */}
      <div
        className="relative max-w-[90vw] max-h-[85vh] flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
          </div>
        )}
        <img
          key={imageUrl}
          src={imageUrl}
          alt={currentImage.name}
          onLoad={() => setIsLoading(false)}
          onError={handleImageError}
          className={`max-w-full max-h-[85vh] object-contain transition-opacity duration-300 ${
            isLoading ? "opacity-0" : "opacity-100"
          }`}
        />
      </div>

      {/* Image info */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-center text-white/80">
        <p className="text-sm mb-1">{currentImage.name}</p>
        <p className="text-xs text-white/60">
          {currentIndex + 1} / {images.length}
        </p>
      </div>
    </div>
  );
}
