import { Toaster } from "@/components/ui/sonner";
import { useEffect, useRef, useState } from "react";
import UploadModal from "./components/UploadModal";
import VideoPlayerModal from "./components/VideoPlayerModal";
import VideoGrid from "./pages/VideoGrid";
import type { Video } from "./types/video";

export default function App() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showUpload, setShowUpload] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const announceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  function announce(message: string) {
    if (announceRef.current) {
      announceRef.current.textContent = "";
      requestAnimationFrame(() => {
        if (announceRef.current) {
          announceRef.current.textContent = message;
        }
      });
    }
  }

  function handleUploadSuccess() {
    setShowUpload(false);
    setRefreshKey((k) => k + 1);
    announce("Upload successful. Video added to your vault.");
  }

  return (
    <div
      className="min-h-screen font-body animate-fade-in"
      style={{ backgroundColor: "#0F0F23", color: "#E2E8F0" }}
    >
      {/* Offline banner */}
      {!isOnline && (
        <output
          aria-live="polite"
          className="flex items-center justify-center text-white text-sm font-medium w-full"
          style={{
            backgroundColor: "#EF4444",
            height: "44px",
            zIndex: 9999,
            position: "relative",
            display: "flex",
          }}
        >
          Connection lost. Retrying...
        </output>
      )}

      {/* Live region for screen reader announcements */}
      <div
        ref={announceRef}
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      />

      <VideoGrid
        refreshKey={refreshKey}
        onUploadClick={() => setShowUpload(true)}
        onVideoClick={setSelectedVideo}
        announce={announce}
      />

      <UploadModal
        isOpen={showUpload}
        onClose={() => setShowUpload(false)}
        onSuccess={handleUploadSuccess}
      />

      <VideoPlayerModal
        video={selectedVideo}
        isOpen={!!selectedVideo}
        onClose={() => setSelectedVideo(null)}
      />

      <Toaster position="bottom-right" />
    </div>
  );
}
