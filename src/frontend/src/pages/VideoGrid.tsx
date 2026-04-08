import { useCallback, useEffect, useRef, useState } from "react";
import { getVideos } from "../services/videoService";
import type { Video } from "../types/video";

const SKELETON_KEYS = ["sk-a", "sk-b", "sk-c", "sk-d", "sk-e", "sk-f"] as const;

function formatDate(createdAt: bigint): string {
  const ms = Number(createdAt) / 1_000_000;
  const date = new Date(ms);
  return `Uploaded ${date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  })}`;
}

function SkeletonCard() {
  return (
    <div
      className="card-video"
      aria-hidden="true"
      style={{ minWidth: "300px" }}
    >
      <div
        className="skeleton-shimmer"
        style={{ aspectRatio: "16/9", width: "100%" }}
      />
      <div
        className="skeleton-shimmer"
        style={{
          height: "18px",
          margin: "12px 12px 0",
          borderRadius: "4px",
          width: "70%",
        }}
      />
      <div
        className="skeleton-shimmer"
        style={{
          height: "14px",
          margin: "4px 12px 12px",
          borderRadius: "4px",
          width: "40%",
        }}
      />
    </div>
  );
}

interface VideoCardProps {
  video: Video;
  isNew: boolean;
  onClick: (video: Video) => void;
}

function VideoCard({ video, isNew, onClick }: VideoCardProps) {
  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick(video);
    }
  }

  return (
    <button
      type="button"
      className={`card-video${isNew ? " card-slide-in" : ""}`}
      style={{
        minWidth: "300px",
        textAlign: "left",
        width: "100%",
        background: "none",
        padding: 0,
      }}
      onClick={() => onClick(video)}
      onKeyDown={handleKeyDown}
      aria-label={`Play video: ${video.title}`}
      data-ocid="video-card"
    >
      <img
        src={video.thumbnail_url}
        alt={`Thumbnail for ${video.title}`}
        loading="lazy"
        style={{
          aspectRatio: "16/9",
          width: "100%",
          objectFit: "cover",
          borderRadius: "12px 12px 0 0",
          display: "block",
        }}
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).src =
            "https://via.placeholder.com/320x180/1A1A2E/6366F1?text=No+Thumbnail";
        }}
      />
      <p
        style={{
          fontSize: "18px",
          fontWeight: 600,
          color: "#E2E8F0",
          marginTop: "12px",
          padding: "0 12px",
          overflow: "hidden",
          whiteSpace: "nowrap",
          textOverflow: "ellipsis",
        }}
        title={video.title}
      >
        {video.title}
      </p>
      <p
        style={{
          fontSize: "14px",
          color: "#64748B",
          padding: "4px 12px 12px",
          fontWeight: 500,
        }}
      >
        {formatDate(video.created_at)}
      </p>
    </button>
  );
}

interface VideoGridProps {
  refreshKey: number;
  onUploadClick: () => void;
  onVideoClick: (video: Video) => void;
  announce: (msg: string) => void;
}

export default function VideoGrid({
  refreshKey,
  onUploadClick,
  onVideoClick,
  announce,
}: VideoGridProps) {
  const [videos, setVideos] = useState<Video[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showSlowError, setShowSlowError] = useState(false);
  const [newVideoIds, setNewVideoIds] = useState<Set<string>>(new Set());
  const prevVideoIds = useRef<Set<string>>(new Set());
  const errorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchVideos = useCallback(
    async (isRefresh = false) => {
      setIsLoading(true);
      setError(null);
      setShowSlowError(false);

      if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
      errorTimerRef.current = setTimeout(() => setShowSlowError(true), 3000);

      try {
        const data = await getVideos();
        if (errorTimerRef.current) clearTimeout(errorTimerRef.current);

        if (isRefresh) {
          const incoming = new Set(data.map((v) => String(v.id)));
          const newIds = new Set<string>();
          for (const id of incoming) {
            if (!prevVideoIds.current.has(id)) newIds.add(id);
          }
          prevVideoIds.current = incoming;
          setNewVideoIds(newIds);
          setTimeout(() => setNewVideoIds(new Set()), 600);
        } else {
          prevVideoIds.current = new Set(data.map((v) => String(v.id)));
        }

        setVideos(data);
        setIsLoading(false);
        announce(`${data.length} video${data.length !== 1 ? "s" : ""} loaded`);
      } catch (err) {
        if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
        setError(err instanceof Error ? err.message : "Unknown error");
        setIsLoading(false);
      }
    },
    [announce],
  );

  useEffect(() => {
    fetchVideos(refreshKey > 0);
    return () => {
      if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
    };
  }, [refreshKey, fetchVideos]);

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#0F0F23",
      }}
    >
      {/* Fixed Header */}
      <header
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          backgroundColor: "rgba(15,15,35,0.95)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          borderBottom: "1px solid #2D2D44",
          padding: "0 24px",
          height: "64px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
        data-ocid="site-header"
      >
        <span
          style={{
            fontSize: "28px",
            fontWeight: 800,
            color: "#6366F1",
            fontFamily: '"Inter", -apple-system, system-ui, sans-serif',
            lineHeight: "36px",
            letterSpacing: "-0.02em",
          }}
        >
          Video Vault
        </span>
        <button
          type="button"
          className="btn-primary button-interactive"
          onClick={onUploadClick}
          aria-label="Upload a new video"
          data-ocid="upload-btn"
        >
          + Upload Video
        </button>
      </header>

      {/* Main Content — padded for fixed header */}
      <main
        style={{
          flex: 1,
          paddingTop: "80px",
        }}
      >
        <div
          style={{
            maxWidth: "1200px",
            margin: "0 auto",
            padding: "24px",
          }}
        >
          {/* Loading skeletons */}
          {isLoading && (
            <output
              aria-live="polite"
              aria-label="Loading videos"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
                gap: "24px",
              }}
            >
              {SKELETON_KEYS.map((key) => (
                <SkeletonCard key={key} />
              ))}
            </output>
          )}

          {/* Error state */}
          {!isLoading && error && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "80px 24px",
                gap: "16px",
                textAlign: "center",
              }}
              role="alert"
              data-ocid="error-state"
            >
              <p style={{ fontSize: "16px", color: "#64748B" }}>
                {showSlowError
                  ? "Failed to load. Retrying..."
                  : "Something went wrong. Please try again."}
              </p>
              <button
                type="button"
                className="btn-outline button-interactive"
                onClick={() => fetchVideos(false)}
                data-ocid="retry-btn"
              >
                Refresh
              </button>
            </div>
          )}

          {/* Empty state */}
          {!isLoading && !error && videos.length === 0 && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "80px 24px",
                gap: "20px",
                textAlign: "center",
              }}
              data-ocid="empty-state"
            >
              <svg
                width="120"
                height="120"
                viewBox="0 0 120 120"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="60"
                  cy="60"
                  r="56"
                  stroke="#6366F1"
                  strokeWidth="4"
                  fill="none"
                />
                <polygon points="48,38 88,60 48,82" fill="#6366F1" />
              </svg>
              <p
                style={{
                  fontSize: "20px",
                  lineHeight: "28px",
                  color: "#64748B",
                  fontWeight: 400,
                  maxWidth: "380px",
                }}
              >
                No videos in your vault yet. Click + to add your first one!
              </p>
              <button
                type="button"
                className="btn-primary button-interactive"
                onClick={onUploadClick}
                data-ocid="empty-upload-btn"
              >
                + Upload Video
              </button>
            </div>
          )}

          {/* Video grid */}
          {!isLoading && !error && videos.length > 0 && (
            <ul
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
                gap: "24px",
                listStyle: "none",
                padding: 0,
                margin: 0,
              }}
              aria-label="Your video library"
              data-ocid="video-grid"
            >
              {videos.map((video) => (
                <li key={video.id.toString()}>
                  <VideoCard
                    video={video}
                    isNew={newVideoIds.has(String(video.id))}
                    onClick={onVideoClick}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer
        style={{
          padding: "24px",
          textAlign: "center",
          borderTop: "1px solid #2D2D44",
          marginTop: "auto",
        }}
      >
        <p style={{ fontSize: "12px", color: "#64748B", lineHeight: "16px" }}>
          Powered by ICP &mdash;{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "#64748B", textDecoration: "underline" }}
          >
            Built with caffeine.ai
          </a>{" "}
          &copy; {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  );
}
