"use client";

import { useEffect, useCallback, useState } from "react";
import { useRouter } from "next/navigation";

const RELOAD_INTERVAL = parseInt(
  process.env.NEXT_PUBLIC_RELOAD_INTERVAL || "0",
  10
);

export default function AutoReload() {
  const router = useRouter();
  const [lastReload, setLastReload] = useState<Date>(new Date());
  const [isReloading, setIsReloading] = useState(false);

  const reload = useCallback(() => {
    setIsReloading(true);
    router.refresh();
    setLastReload(new Date());
    // Reset reloading state after a short delay
    setTimeout(() => setIsReloading(false), 1000);
  }, [router]);

  useEffect(() => {
    // Don't set up auto-reload if interval is 0 or negative
    if (RELOAD_INTERVAL <= 0) return;

    const intervalId = setInterval(() => {
      reload();
    }, RELOAD_INTERVAL * 1000);

    return () => clearInterval(intervalId);
  }, [reload]);

  // Don't render anything if auto-reload is disabled
  if (RELOAD_INTERVAL <= 0) return null;

  return (
    <div className="fixed bottom-4 left-4 z-40">
      <div
        className={`flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 text-xs text-gray-500 dark:text-gray-400 transition-opacity ${
          isReloading ? "opacity-100" : "opacity-60 hover:opacity-100"
        }`}
      >
        {isReloading ? (
          <>
            <div className="w-3 h-3 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <span>Actualisation...</span>
          </>
        ) : (
          <>
            <svg
              className="w-3 h-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            <span>
              Auto-refresh: {RELOAD_INTERVAL}s
            </span>
            <button
              onClick={reload}
              className="ml-1 p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
              title="Actualiser maintenant"
            >
              <svg
                className="w-3 h-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
