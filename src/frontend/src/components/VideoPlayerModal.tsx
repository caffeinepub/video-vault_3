import { useEffect, useRef, useState } from "react";
import type { Video } from "../types/video";

interface VideoPlayerModalProps {
  video: Video | null;
  isOpen: boolean;
  onClose: () => void;
}

export function VideoPlayerModal({
  video,
  isOpen,
  onClose,
}: VideoPlayerModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const touchStartY = useRef(0);

  // Reset state when video changes or modal opens
  useEffect(() => {
    if (isOpen && video) {
      setIsLoading(true);
      setHasError(false);
      setIsFadingOut(false);
      // Focus X button after animation starts
      const timer = setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isOpen, video]);

  // ESC key handler
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        triggerClose();
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Focus trap inside modal
  useEffect(() => {
    if (!isOpen) return;
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleFocusTrap = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const focusable = dialog.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    dialog.addEventListener("keydown", handleFocusTrap);
    return () => dialog.removeEventListener("keydown", handleFocusTrap);
  }, [isOpen]);

  function triggerClose() {
    videoRef.current?.pause();
    setIsFadingOut(true);
    setTimeout(() => {
      setIsFadingOut(false);
      onClose();
    }, 200);
  }

  function handleBackdropClick(e: React.MouseEvent<HTMLDialogElement>) {
    // Close only when clicking directly on the backdrop (dialog element itself)
    if (e.target === e.currentTarget) {
      triggerClose();
    }
  }

  function handleTouchStart(e: React.TouchEvent) {
    touchStartY.current = e.touches[0].clientY;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    const deltaY = e.changedTouches[0].clientY - touchStartY.current;
    if (deltaY > 50) triggerClose();
  }

  if (!isOpen || !video) return null;

  return (
    <>
      {/* Screen reader live region */}
      <div
        aria-live="polite"
        aria-atomic="true"
        style={{
          position: "absolute",
          width: "1px",
          height: "1px",
          padding: 0,
          margin: "-1px",
          overflow: "hidden",
          clip: "rect(0,0,0,0)",
          whiteSpace: "nowrap",
          border: 0,
        }}
      >
        {isOpen && video ? `Now playing: ${video.title}` : ""}
      </div>

      <dialog
        ref={dialogRef}
        open
        aria-modal="true"
        aria-label={`Video player: ${video.title}`}
        className="modal-backdrop"
        onClick={handleBackdropClick}
        onKeyDown={(e) => {
          if (e.key === "Escape") triggerClose();
        }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(15,15,35,0.95)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 100,
          padding: "24px",
          border: "none",
          width: "100vw",
          height: "100vh",
          maxWidth: "100vw",
          maxHeight: "100vh",
          animation: isFadingOut
            ? "fadeOut 0.2s ease-in forwards"
            : "fadeIn 0.2s ease-out",
        }}
        data-ocid="video-player-modal"
      >
        {/* Modal content card — stop click propagation to prevent backdrop close */}
        <div
          className="modal-content-desktop"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
          style={{
            width: "100%",
            maxWidth: "min(90vw, 960px)",
            backgroundColor: "#1A1A2E",
            borderRadius: "16px",
            overflow: "hidden",
            boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
            border: "1px solid #2D2D44",
          }}
        >
          {/* Header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "16px 24px",
              borderBottom: "1px solid #2D2D44",
            }}
          >
            <h2
              style={{
                fontSize: "24px",
                lineHeight: "32px",
                fontWeight: 600,
                color: "#E2E8F0",
                fontFamily: '"Inter", -apple-system, system-ui, sans-serif',
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                marginRight: "16px",
                minWidth: 0,
                flex: 1,
              }}
              title={video.title}
            >
              {video.title}
            </h2>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={triggerClose}
              aria-label="Close video player"
              className="button-interactive"
              style={{
                width: "32px",
                height: "32px",
                minWidth: "44px",
                minHeight: "44px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "transparent",
                border: "none",
                color: "#64748B",
                cursor: "pointer",
                borderRadius: "6px",
                fontSize: "22px",
                flexShrink: 0,
                transition: "color 0.15s ease, transform 0.15s ease",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.color = "#E2E8F0";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.color = "#64748B";
              }}
              data-ocid="player-close-btn"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M15 5L5 15M5 5l10 10"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>

          {/* Video container */}
          <div
            style={{
              position: "relative",
              backgroundColor: "#000",
              aspectRatio: "16/9",
            }}
          >
            {/* Loading overlay */}
            {isLoading && !hasError && (
              <output
                aria-live="polite"
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "12px",
                  backgroundColor: "#0F0F23",
                  zIndex: 10,
                }}
                data-ocid="player-loading-state"
              >
                <svg
                  width="40"
                  height="40"
                  viewBox="0 0 40 40"
                  fill="none"
                  aria-hidden="true"
                  style={{ animation: "spin 0.8s linear infinite" }}
                >
                  <circle
                    cx="20"
                    cy="20"
                    r="16"
                    stroke="#6366F1"
                    strokeWidth="3"
                    strokeDasharray="50"
                    strokeDashoffset="16"
                  />
                </svg>
                <span
                  style={{
                    fontSize: "14px",
                    lineHeight: "20px",
                    color: "#64748B",
                  }}
                >
                  Loading video...
                </span>
              </output>
            )}

            {/* Error overlay */}
            {hasError && (
              <div
                role="alert"
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "16px",
                  backgroundColor: "#0F0F23",
                  zIndex: 10,
                  padding: "24px",
                }}
                data-ocid="player-error-state"
              >
                {video.thumbnail_url && (
                  <img
                    src={video.thumbnail_url}
                    alt={`Thumbnail for ${video.title}`}
                    style={{
                      width: "120px",
                      height: "68px",
                      objectFit: "cover",
                      borderRadius: "8px",
                      opacity: 0.5,
                    }}
                  />
                )}
                <p
                  style={{
                    fontSize: "16px",
                    lineHeight: "24px",
                    color: "#64748B",
                    textAlign: "center",
                  }}
                >
                  Video unavailable
                </p>
                <button
                  type="button"
                  className="btn-outline button-interactive"
                  onClick={triggerClose}
                  data-ocid="player-error-close-btn"
                >
                  Close
                </button>
              </div>
            )}

            {/* HTML5 Video */}
            {!hasError && (
              <video
                ref={videoRef}
                src={video.video_url}
                style={{
                  width: "100%",
                  maxHeight: "80vh",
                  height: "100%",
                  display: "block",
                  borderRadius: "0 0 8px 8px",
                  backgroundColor: "#000",
                }}
                autoPlay
                muted
                controls
                playsInline
                onCanPlayThrough={() => setIsLoading(false)}
                onError={() => {
                  setIsLoading(false);
                  setHasError(true);
                }}
                aria-label={video.title}
                data-ocid="video-player"
              />
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}

export default VideoPlayerModal;
