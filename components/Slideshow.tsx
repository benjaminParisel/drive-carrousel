"use client";

import { useEffect, useState, useCallback, useRef, useMemo } from "react";
import { DriveFile } from "@/lib/types";
import { useSlideshowPreloader } from "@/hooks/useImagePreloader";
import SlideshowControls from "./SlideshowControls";

interface SlideshowProps {
  images: DriveFile[];
  startIndex?: number;
  onClose: () => void;
}

export default function Slideshow({ images, startIndex = 0, onClose }: SlideshowProps) {
  const [currentIndex, setCurrentIndex] = useState(startIndex);
  const [isPlaying, setIsPlaying] = useState(false);
  const [interval, setInterval] = useState(5000);
  const [loop, setLoop] = useState(true);
  const [progress, setProgress] = useState(0);
  const [transition, setTransition] = useState<"fade-in" | "fade-out" | "none">("none");
  const [hasStarted, setHasStarted] = useState(false);
  const [imageLoadedForDisplay, setImageLoadedForDisplay] = useState(false);

  const progressRef = useRef<number>(0);
  const animationRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const previousImagesRef = useRef<string[]>([]);

  // Preload all images
  const {
    isPreloading,
    loadedCount,
    totalCount,
    progress: preloadProgress,
    isImageLoaded,
    getPreloadedUrl,
  } = useSlideshowPreloader(images);

  // Track image IDs to detect changes
  const currentImageIds = useMemo(() => images.map(img => img.id), [images]);

  // Detect new images added
  useEffect(() => {
    const prevIds = previousImagesRef.current;
    const newIds = currentImageIds;

    if (prevIds.length > 0 && newIds.length > prevIds.length) {
      // New images were added - find them
      const addedCount = newIds.length - prevIds.length;
      console.log(`${addedCount} nouvelle(s) image(s) ajoutée(s) au diaporama`);
    }

    previousImagesRef.current = newIds;
  }, [currentImageIds]);

  // Ensure currentIndex is valid when images change
  useEffect(() => {
    if (currentIndex >= images.length && images.length > 0) {
      setCurrentIndex(images.length - 1);
    }
  }, [images.length, currentIndex]);

  const currentImage = images[currentIndex];
  const imageUrl = currentImage ? getPreloadedUrl(currentImage.id) : "";
  const isCurrentImagePreloaded = currentImage ? isImageLoaded(currentImage.id) : false;

  // Auto-start when preloading is complete
  useEffect(() => {
    if (!isPreloading && !hasStarted && preloadProgress >= 100) {
      setHasStarted(true);
      setIsPlaying(true);
    }
  }, [isPreloading, hasStarted, preloadProgress]);

  const goToNext = useCallback(() => {
    if (!images.length) return;

    const nextIndex = currentIndex === images.length - 1 ? 0 : currentIndex + 1;

    if (currentIndex === images.length - 1 && !loop) {
      setIsPlaying(false);
      return;
    }

    setTransition("fade-out");
    setTimeout(() => {
      setCurrentIndex(nextIndex);
      setTransition("fade-in");
      setImageLoadedForDisplay(false);
    }, 150);

    progressRef.current = 0;
    setProgress(0);
  }, [currentIndex, images.length, loop]);

  const goToPrevious = useCallback(() => {
    if (!images.length) return;

    setTransition("fade-out");
    setTimeout(() => {
      if (currentIndex === 0) {
        setCurrentIndex(images.length - 1);
      } else {
        setCurrentIndex(currentIndex - 1);
      }
      setTransition("fade-in");
      setImageLoadedForDisplay(false);
    }, 150);
    progressRef.current = 0;
    setProgress(0);
  }, [currentIndex, images.length]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      switch (e.key) {
        case "Escape":
          onClose();
          break;
        case "ArrowLeft":
          goToPrevious();
          break;
        case "ArrowRight":
          goToNext();
          break;
        case " ":
          e.preventDefault();
          if (hasStarted) {
            setIsPlaying(!isPlaying);
          }
          break;
      }
    },
    [onClose, goToPrevious, goToNext, isPlaying, hasStarted]
  );

  // Keyboard event listener
  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [handleKeyDown]);

  // Animation loop for progress - only advance when image is loaded
  useEffect(() => {
    if (!isPlaying || !hasStarted || !imageLoadedForDisplay) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      lastTimeRef.current = null;
      return;
    }

    const animate = (time: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = time;
      }

      const deltaTime = time - lastTimeRef.current;
      lastTimeRef.current = time;

      progressRef.current += (deltaTime / interval) * 100;
      setProgress(progressRef.current);

      if (progressRef.current >= 100) {
        goToNext();
      } else {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, interval, goToNext, hasStarted, imageLoadedForDisplay]);

  // Reset progress when image changes
  useEffect(() => {
    progressRef.current = 0;
    setProgress(0);
    lastTimeRef.current = null;
    // Don't reset imageLoadedForDisplay here - let onLoad handle it
  }, [currentIndex]);

  // Reset transition after fade-in
  useEffect(() => {
    if (transition === "fade-in") {
      const timeout = setTimeout(() => setTransition("none"), 150);
      return () => clearTimeout(timeout);
    }
  }, [transition]);

  // Handle image load
  const handleImageLoad = useCallback(() => {
    setImageLoadedForDisplay(true);
  }, []);

  // Show preloading screen
  if (isPreloading && preloadProgress < 100) {
    return (
      <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center">
        <div className="text-center">
          <div className="relative w-24 h-24 mb-6">
            <svg className="w-24 h-24 transform -rotate-90">
              <circle
                cx="48"
                cy="48"
                r="44"
                fill="none"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="8"
              />
              <circle
                cx="48"
                cy="48"
                r="44"
                fill="none"
                stroke="white"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 44}`}
                strokeDashoffset={`${2 * Math.PI * 44 * (1 - preloadProgress / 100)}`}
                className="transition-all duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl font-bold text-white">{preloadProgress}%</span>
            </div>
          </div>
          <p className="text-white/80 text-lg mb-2">Chargement des images...</p>
          <p className="text-white/50 text-sm">
            {loadedCount} / {totalCount} images
          </p>
        </div>

        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-white/70 hover:text-white transition-colors"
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

        <button
          onClick={() => {
            setHasStarted(true);
            setIsPlaying(true);
          }}
          className="mt-8 px-6 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
        >
          Demarrer maintenant
        </button>
      </div>
    );
  }

  if (!currentImage) {
    return null;
  }

  const showLoadingSpinner = !imageLoadedForDisplay && !isCurrentImagePreloaded;

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col">
      {/* New images indicator */}
      {totalCount > previousImagesRef.current.length && previousImagesRef.current.length > 0 && (
        <div className="absolute top-4 right-16 px-3 py-1 bg-green-500 text-white text-sm rounded-lg animate-pulse">
          +{totalCount - previousImagesRef.current.length} nouvelle(s) image(s)
        </div>
      )}

      {/* Image container */}
      <div className="flex-1 flex items-center justify-center p-4" style={{ paddingBottom: '120px' }}>
        {showLoadingSpinner && (
          <div className="absolute inset-0 flex items-center justify-center" style={{ bottom: '120px' }}>
            <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
          </div>
        )}
        <img
          key={`${currentImage.id}-${imageUrl}`}
          src={imageUrl}
          alt={currentImage.name}
          onLoad={handleImageLoad}
          style={{ maxHeight: 'calc(100vh - 180px)' }}
          className={`max-w-full object-contain transition-opacity duration-150 ${
            !imageLoadedForDisplay || transition === "fade-out"
              ? "opacity-0"
              : "opacity-100"
          }`}
        />
      </div>

      {/* Image title */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-2 bg-black/50 rounded-lg">
        <p className="text-white/80 text-sm">{currentImage.name}</p>
      </div>

      {/* Controls */}
      <SlideshowControls
        isPlaying={isPlaying}
        onPlayPause={() => setIsPlaying(!isPlaying)}
        onPrevious={goToPrevious}
        onNext={goToNext}
        onClose={onClose}
        currentIndex={currentIndex}
        totalImages={images.length}
        interval={interval}
        onIntervalChange={setInterval}
        loop={loop}
        onLoopToggle={() => setLoop(!loop)}
        progress={progress}
      />
    </div>
  );
}
