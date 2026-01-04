"use client";

interface SlideshowControlsProps {
  isPlaying: boolean;
  onPlayPause: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onClose: () => void;
  currentIndex: number;
  totalImages: number;
  interval: number;
  onIntervalChange: (interval: number) => void;
  loop: boolean;
  onLoopToggle: () => void;
  progress: number;
}

const INTERVAL_OPTIONS = [
  { value: 3000, label: "3s" },
  { value: 5000, label: "5s" },
  { value: 10000, label: "10s" },
];

export default function SlideshowControls({
  isPlaying,
  onPlayPause,
  onPrevious,
  onNext,
  onClose,
  currentIndex,
  totalImages,
  interval,
  onIntervalChange,
  loop,
  onLoopToggle,
  progress,
}: SlideshowControlsProps) {
  return (
    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent pt-16 pb-6 px-6">
      {/* Progress bar */}
      <div className="w-full h-1 bg-white/20 rounded-full mb-4 overflow-hidden">
        <div
          className="h-full bg-white transition-all duration-100 ease-linear rounded-full"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex items-center justify-between">
        {/* Left controls */}
        <div className="flex items-center gap-4">
          {/* Counter */}
          <span className="text-white/80 text-sm font-medium min-w-[60px]">
            {currentIndex + 1} / {totalImages}
          </span>

          {/* Interval selector */}
          <div className="flex items-center gap-1 bg-white/10 rounded-lg p-1">
            {INTERVAL_OPTIONS.map((option) => (
              <button
                key={option.value}
                onClick={() => onIntervalChange(option.value)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                  interval === option.value
                    ? "bg-white text-black"
                    : "text-white/70 hover:text-white hover:bg-white/10"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          {/* Loop toggle */}
          <button
            onClick={onLoopToggle}
            className={`p-2 rounded-lg transition-colors ${
              loop
                ? "bg-white/20 text-white"
                : "text-white/50 hover:text-white hover:bg-white/10"
            }`}
            aria-label={loop ? "Désactiver la boucle" : "Activer la boucle"}
            title={loop ? "Boucle activée" : "Boucle désactivée"}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          </button>
        </div>

        {/* Center controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={onPrevious}
            className="p-3 text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-colors"
            aria-label="Image précédente"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>

          <button
            onClick={onPlayPause}
            className="p-4 bg-white text-black rounded-full hover:bg-white/90 transition-colors"
            aria-label={isPlaying ? "Pause" : "Lecture"}
          >
            {isPlaying ? (
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>

          <button
            onClick={onNext}
            className="p-3 text-white/70 hover:text-white hover:bg-white/10 rounded-full transition-colors"
            aria-label="Image suivante"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={onClose}
            className="flex items-center gap-2 px-4 py-2 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors text-sm"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
            <span className="hidden sm:inline">Fermer</span>
            <kbd className="hidden sm:inline text-xs text-white/40 ml-1">Échap</kbd>
          </button>
        </div>
      </div>
    </div>
  );
}
