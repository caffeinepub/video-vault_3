import { useEffect, useRef } from "react";
import type { RefObject } from "react";

interface DeleteConfirmDialogProps {
  videoTitle: string;
  isOpen: boolean;
  isDeleting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function DeleteConfirmDialog({
  videoTitle,
  isOpen,
  isDeleting,
  onConfirm,
  onCancel,
}: DeleteConfirmDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = "delete-dialog-title";

  useEffect(() => {
    if (isOpen) {
      cancelRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onCancel();
      if (e.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          "button:not([disabled])",
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        backgroundColor: "rgba(0,0,0,0.7)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
      onKeyDown={(e) => {
        if (e.target === e.currentTarget && e.key === "Enter") onCancel();
      }}
      role="presentation"
    >
      <dialog
        ref={dialogRef as RefObject<HTMLDialogElement>}
        open
        aria-modal="true"
        aria-labelledby={titleId}
        className="modal-content-desktop"
        style={{
          backgroundColor: "#1A1A2E",
          border: "1px solid #2D2D44",
          borderRadius: "16px",
          padding: "32px",
          maxWidth: "420px",
          width: "100%",
          boxShadow: "0 24px 48px rgba(0,0,0,0.5)",
        }}
      >
        {/* Icon */}
        <div
          style={{
            width: "52px",
            height: "52px",
            borderRadius: "12px",
            backgroundColor: "rgba(239,68,68,0.15)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "20px",
          }}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#EF4444"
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
        </div>

        <h2
          id={titleId}
          style={{
            fontSize: "20px",
            fontWeight: 700,
            color: "#E2E8F0",
            marginBottom: "8px",
            lineHeight: "28px",
          }}
        >
          Delete video?
        </h2>

        <p
          style={{
            fontSize: "15px",
            color: "#64748B",
            marginBottom: "28px",
            lineHeight: "22px",
          }}
        >
          <span style={{ color: "#E2E8F0", fontWeight: 600 }}>
            "{videoTitle}"
          </span>{" "}
          will be permanently removed. This cannot be undone.
        </p>

        <div
          style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}
        >
          <button
            ref={cancelRef}
            type="button"
            className="btn-outline button-interactive"
            onClick={onCancel}
            disabled={isDeleting}
            style={{ minWidth: "100px" }}
            data-ocid="delete-cancel-btn"
          >
            Cancel
          </button>
          <button
            type="button"
            className="button-interactive"
            onClick={onConfirm}
            disabled={isDeleting}
            aria-label="Confirm delete"
            data-ocid="delete-confirm-btn"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              height: "44px",
              padding: "0 24px",
              borderRadius: "8px",
              backgroundColor: isDeleting ? "rgba(239,68,68,0.5)" : "#EF4444",
              color: "#fff",
              fontWeight: 600,
              fontSize: "14px",
              minWidth: "100px",
              cursor: isDeleting ? "not-allowed" : "pointer",
              border: "none",
              transition: "all 0.15s ease",
            }}
          >
            {isDeleting ? "Deleting…" : "Delete"}
          </button>
        </div>
      </dialog>
    </div>
  );
}
