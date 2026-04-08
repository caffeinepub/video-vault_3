import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import DeleteConfirmDialog from "../components/DeleteConfirmDialog";
import {
  deleteVideo,
  getVideos,
  toggleFavorite,
} from "../services/videoService";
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
  onFavoriteToggle: (id: bigint) => void;
  onDeleteRequest: (video: Video) => void;
}

function VideoCard({
  video,
  isNew,
  onClick,
  onFavoriteToggle,
  onDeleteRequest,
}: VideoCardProps) {
  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick(video);
    }
  }

  return (
    <div
      className={`card-video${isNew ? " card-slide-in" : ""}`}
      style={{ minWidth: "300px", position: "relative" }}
    >
      {/* Thumbnail + overlay buttons */}
      <div style={{ position: "relative" }}>
        <button
          type="button"
          style={{
            display: "block",
            width: "100%",
            background: "none",
            border: "none",
            padding: 0,
            cursor: "pointer",
          }}
          onClick={() => onClick(video)}
          onKeyDown={handleKeyDown}
          aria-label={`Play video: ${video.title}`}
          data-ocid="video-card"
          tabIndex={0}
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
        </button>

        {/* Overlay action buttons */}
        <div
          style={{
            position: "absolute",
            top: "8px",
            right: "8px",
            display: "flex",
            gap: "6px",
          }}
        >
          {/* Favorite button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onFavoriteToggle(video.id);
            }}
            aria-label={
              video.is_favorite ? "Remove from favorites" : "Add to favorites"
            }
            data-ocid="favorite-btn"
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "10px",
              backgroundColor: "rgba(15,15,35,0.75)",
              backdropFilter: "blur(6px)",
              border: "1px solid rgba(255,255,255,0.1)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all 0.2s ease",
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill={video.is_favorite ? "#F87171" : "none"}
              stroke={video.is_favorite ? "#F87171" : "#E2E8F0"}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
            </svg>
          </button>

          {/* Delete button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDeleteRequest(video);
            }}
            aria-label="Delete video"
            data-ocid="delete-btn"
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "10px",
              backgroundColor: "rgba(15,15,35,0.75)",
              backdropFilter: "blur(6px)",
              border: "1px solid rgba(255,255,255,0.1)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all 0.2s ease",
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
              <path d="M10 11v6M14 11v6" />
              <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" />
            </svg>
          </button>
        </div>
      </div>

      {/* Card body */}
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
    </div>
  );
}

type ViewMode = "all" | "favorites";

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
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("all");
  const [deleteTarget, setDeleteTarget] = useState<Video | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const prevVideoIds = useRef<Set<string>>(new Set());
  const errorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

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

  // ESC clears search
  useEffect(() => {
    function handleGlobalKey(e: KeyboardEvent) {
      if (e.key === "Escape" && document.activeElement === searchRef.current) {
        setSearchQuery("");
      }
    }
    window.addEventListener("keydown", handleGlobalKey);
    return () => window.removeEventListener("keydown", handleGlobalKey);
  }, []);

  async function handleFavoriteToggle(id: bigint) {
    const prev = videos.find((v) => v.id === id);
    if (!prev) return;

    // Optimistic update
    setVideos((vids) =>
      vids.map((v) =>
        v.id === id ? { ...v, is_favorite: !v.is_favorite } : v,
      ),
    );

    const newState = await toggleFavorite(id);
    if (typeof newState !== "boolean") {
      // Revert
      setVideos((vids) =>
        vids.map((v) =>
          v.id === id ? { ...v, is_favorite: prev.is_favorite } : v,
        ),
      );
      toast.error("Failed to update favorite");
      return;
    }

    // Sync with server truth
    setVideos((vids) =>
      vids.map((v) => (v.id === id ? { ...v, is_favorite: newState } : v)),
    );
    announce(newState ? "Added to favorites" : "Removed from favorites");
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    setIsDeleting(true);

    const target = deleteTarget;
    // Optimistic remove
    setVideos((vids) => vids.filter((v) => v.id !== target.id));
    setDeleteTarget(null);
    setIsDeleting(false);

    const ok = await deleteVideo(target.id);
    if (!ok) {
      // Restore
      setVideos((vids) =>
        [target, ...vids].sort((a, b) =>
          a.created_at > b.created_at ? -1 : 1,
        ),
      );
      toast.error("Failed to delete video. Please try again.");
    } else {
      toast.success("Video deleted");
      announce("Video deleted");
    }
  }

  // Filtered videos
  const filtered = videos
    .filter((v) => {
      if (viewMode === "favorites") return v.is_favorite;
      return true;
    })
    .filter((v) =>
      searchQuery.trim() === ""
        ? true
        : v.title.toLowerCase().includes(searchQuery.toLowerCase()),
    );

  const totalCount = videos.length;
  const favoritesCount = videos.filter((v) => v.is_favorite).length;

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
          gap: "16px",
        }}
        data-ocid="site-header"
      >
        {/* Logo */}
        <span
          style={{
            fontSize: "22px",
            fontWeight: 800,
            color: "#6366F1",
            fontFamily: '"Inter", -apple-system, system-ui, sans-serif',
            lineHeight: "28px",
            letterSpacing: "-0.02em",
            flexShrink: 0,
          }}
        >
          Video Vault
        </span>

        {/* Stats (center) */}
        {!isLoading && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "20px",
              flex: 1,
              justifyContent: "center",
            }}
            aria-label="Library stats"
          >
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#64748B"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M15 10l4.553-2.069A1 1 0 0121 8.87v6.263a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
              </svg>
              <span
                style={{ fontSize: "13px", fontWeight: 600, color: "#E2E8F0" }}
              >
                {totalCount}
              </span>
              <span style={{ fontSize: "13px", color: "#64748B" }}>
                video{totalCount !== 1 ? "s" : ""}
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill={favoritesCount > 0 ? "#F87171" : "none"}
                stroke={favoritesCount > 0 ? "#F87171" : "#64748B"}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
              </svg>
              <span
                style={{ fontSize: "13px", fontWeight: 600, color: "#E2E8F0" }}
              >
                {favoritesCount}
              </span>
              <span style={{ fontSize: "13px", color: "#64748B" }}>
                favorite{favoritesCount !== 1 ? "s" : ""}
              </span>
            </div>
          </div>
        )}

        {/* Upload button */}
        <button
          type="button"
          className="btn-primary button-interactive"
          onClick={onUploadClick}
          aria-label="Upload a new video"
          data-ocid="upload-btn"
          style={{ flexShrink: 0 }}
        >
          + Upload
        </button>
      </header>

      {/* Main Content */}
      <main style={{ flex: 1, paddingTop: "80px" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "24px" }}>
          {/* Search bar */}
          <div
            style={{
              position: "relative",
              marginBottom: "16px",
            }}
          >
            <label htmlFor="search-videos" className="sr-only">
              Search videos by title
            </label>
            <div style={{ position: "relative" }}>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#64748B"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                style={{
                  position: "absolute",
                  left: "14px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  pointerEvents: "none",
                }}
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                ref={searchRef}
                id="search-videos"
                type="search"
                placeholder="Search videos…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search videos by title"
                data-ocid="search-input"
                style={{
                  width: "100%",
                  height: "48px",
                  backgroundColor: "#1A1A2E",
                  border: "1px solid #2D2D44",
                  borderRadius: "12px",
                  paddingLeft: "44px",
                  paddingRight: searchQuery ? "44px" : "16px",
                  fontSize: "15px",
                  color: "#E2E8F0",
                  outline: "none",
                  transition: "border-color 0.2s ease",
                  boxSizing: "border-box",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = "#6366F1";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = "#2D2D44";
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    searchRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  data-ocid="search-clear-btn"
                  style={{
                    position: "absolute",
                    right: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: "44px",
                    height: "44px",
                    borderRadius: "6px",
                    backgroundColor: "rgba(255,255,255,0.08)",
                    border: "none",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#64748B",
                  }}
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          {/* View mode tabs */}
          <div
            style={{
              display: "flex",
              gap: "4px",
              marginBottom: "24px",
              backgroundColor: "#1A1A2E",
              border: "1px solid #2D2D44",
              borderRadius: "10px",
              padding: "4px",
              width: "fit-content",
            }}
            role="tablist"
            aria-label="Filter videos"
          >
            {(["all", "favorites"] as ViewMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                role="tab"
                aria-selected={viewMode === mode}
                data-ocid={`tab-${mode}`}
                onClick={() => setViewMode(mode)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  height: "44px",
                  padding: "0 16px",
                  borderRadius: "7px",
                  border: "none",
                  cursor: "pointer",
                  fontSize: "14px",
                  fontWeight: 600,
                  transition: "all 0.2s ease",
                  backgroundColor:
                    viewMode === mode ? "#6366F1" : "transparent",
                  color: viewMode === mode ? "#fff" : "#64748B",
                }}
              >
                {mode === "favorites" && (
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill={viewMode === "favorites" ? "#fff" : "none"}
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
                  </svg>
                )}
                {mode === "all" ? "All" : "Favorites"}
              </button>
            ))}
          </div>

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

          {/* Empty vault state */}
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

          {/* Favorites empty state */}
          {!isLoading &&
            !error &&
            videos.length > 0 &&
            viewMode === "favorites" &&
            favoritesCount === 0 && (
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
                data-ocid="favorites-empty-state"
              >
                <svg
                  width="80"
                  height="80"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#64748B"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
                </svg>
                <p
                  style={{
                    fontSize: "18px",
                    color: "#64748B",
                    maxWidth: "360px",
                    lineHeight: "26px",
                  }}
                >
                  No favorites yet. Click the heart on any video to add it here.
                </p>
              </div>
            )}

          {/* Search no-results */}
          {!isLoading &&
            !error &&
            videos.length > 0 &&
            searchQuery.trim() !== "" &&
            filtered.length === 0 && (
              <output
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "80px 24px",
                  gap: "16px",
                  textAlign: "center",
                }}
                data-ocid="search-empty-state"
                aria-live="polite"
              >
                <svg
                  width="64"
                  height="64"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#64748B"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <p style={{ fontSize: "18px", color: "#64748B" }}>
                  No videos match your search
                </p>
              </output>
            )}

          {/* Video grid */}
          {!isLoading && !error && filtered.length > 0 && (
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
              {filtered.map((video) => (
                <li key={video.id.toString()}>
                  <VideoCard
                    video={video}
                    isNew={newVideoIds.has(String(video.id))}
                    onClick={onVideoClick}
                    onFavoriteToggle={handleFavoriteToggle}
                    onDeleteRequest={setDeleteTarget}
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

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        isOpen={!!deleteTarget}
        videoTitle={deleteTarget?.title ?? ""}
        isDeleting={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
