import confetti from "canvas-confetti";
import { useCallback, useEffect, useRef, useState } from "react";
import type {
  FormEvent,
  TouchEvent as ReactTouchEvent,
  RefObject,
} from "react";
import { addVideo } from "../services/videoService";
import type { UploadFormData } from "../types/video";

/* ─────────────────────────────────── Types */
export interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface FormState {
  title: string;
  video_url: string;
  thumbnail_url: string;
}

interface FieldMeta {
  touched: boolean;
  error: string;
}

interface Toast {
  id: number;
  type: "success" | "error";
  message: string;
  retryable?: boolean;
}

/* ─────────────────────────────────── Validation */
function isValidUrl(value: string): boolean {
  return value.startsWith("http://") || value.startsWith("https://");
}

function validateField(name: keyof FormState, value: string): string {
  if (name === "title") return value.trim() === "" ? "Required" : "";
  if (name === "video_url") {
    if (value.trim() === "") return "Required";
    if (!isValidUrl(value.trim())) return "Must start with http:// or https://";
    return "";
  }
  if (name === "thumbnail_url") {
    if (value.trim() !== "" && !isValidUrl(value.trim()))
      return "Must start with http:// or https://";
    return "";
  }
  return "";
}

/* ─────────────────────────────────── Toast */
let toastSeq = 0;

function ToastContainer({
  toasts,
  onDismiss,
  onRetry,
}: {
  toasts: Toast[];
  onDismiss: (id: number) => void;
  onRetry: (id: number) => void;
}) {
  if (toasts.length === 0) return null;
  return (
    <output
      aria-live="polite"
      aria-atomic="false"
      style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        gap: 8,
        pointerEvents: "none",
      }}
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "12px 16px",
            borderRadius: 10,
            backgroundColor: t.type === "success" ? "#10b981" : "#ef4444",
            color: "#fff",
            fontSize: 14,
            fontWeight: 500,
            fontFamily: '"Inter", -apple-system, system-ui, sans-serif',
            boxShadow: "0 4px 20px rgba(0,0,0,0.35)",
            minWidth: 240,
            maxWidth: 340,
            pointerEvents: "auto",
            animation: "toast-in 0.3s ease-out",
          }}
        >
          <span style={{ flex: 1 }}>{t.message}</span>
          {t.retryable && (
            <button
              type="button"
              onClick={() => onRetry(t.id)}
              style={{
                background: "rgba(255,255,255,0.25)",
                border: "none",
                borderRadius: 6,
                color: "#fff",
                fontSize: 12,
                fontWeight: 700,
                padding: "4px 10px",
                cursor: "pointer",
                whiteSpace: "nowrap",
                minHeight: 28,
                fontFamily: "inherit",
              }}
            >
              Retry
            </button>
          )}
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => onDismiss(t.id)}
            style={{
              background: "none",
              border: "none",
              color: "rgba(255,255,255,0.8)",
              cursor: "pointer",
              fontSize: 18,
              lineHeight: 1,
              padding: 2,
              minWidth: 28,
              minHeight: 28,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "inherit",
            }}
          >
            ×
          </button>
        </div>
      ))}
    </output>
  );
}

/* ─────────────────────────────────── FormInput */
function FormInput({
  id,
  label,
  value,
  placeholder,
  required,
  meta,
  submitAttempted,
  disabled,
  onChange,
  onBlur,
  inputRef,
}: {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  required?: boolean;
  meta: FieldMeta;
  submitAttempted: boolean;
  disabled: boolean;
  onChange: (v: string) => void;
  onBlur: () => void;
  inputRef?: RefObject<HTMLInputElement | null>;
}) {
  const showError = (meta.touched || submitAttempted) && meta.error !== "";
  const showValid =
    (meta.touched || submitAttempted) &&
    meta.error === "" &&
    value.trim() !== "";

  const borderColor = showError ? "#ef4444" : showValid ? "#10b981" : "#2d2d44";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label
        htmlFor={id}
        style={{
          fontSize: 14,
          fontWeight: 500,
          color: "#e2e8f0",
          lineHeight: "20px",
        }}
      >
        {label}
        {required && <span style={{ color: "#ef4444", marginLeft: 3 }}>*</span>}
      </label>
      <div style={{ position: "relative" }}>
        <input
          ref={inputRef}
          id={id}
          type="text"
          value={value}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          aria-invalid={showError || undefined}
          aria-describedby={showError ? `${id}-err` : undefined}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          data-ocid={id}
          style={{
            width: "100%",
            height: 48,
            padding: showValid ? "0 40px 0 12px" : "0 12px",
            borderRadius: 8,
            border: `1.5px solid ${borderColor}`,
            backgroundColor: "#0f0f23",
            color: "#e2e8f0",
            fontSize: 16,
            fontFamily: '"Inter", -apple-system, system-ui, sans-serif',
            outline: "none",
            transition: "border-color 0.2s ease",
            boxSizing: "border-box",
            opacity: disabled ? 0.6 : 1,
            cursor: disabled ? "not-allowed" : "text",
          }}
        />
        {showValid && (
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              right: 12,
              top: "50%",
              transform: "translateY(-50%)",
              color: "#10b981",
              fontSize: 17,
              fontWeight: 700,
              lineHeight: 1,
              pointerEvents: "none",
            }}
          >
            ✓
          </span>
        )}
      </div>
      {showError && (
        <span
          id={`${id}-err`}
          role="alert"
          style={{ color: "#ef4444", fontSize: 12, lineHeight: "16px" }}
        >
          {meta.error}
        </span>
      )}
    </div>
  );
}

/* ─────────────────────────────────── Modal */
export function UploadModal({ isOpen, onClose, onSuccess }: UploadModalProps) {
  const [form, setForm] = useState<FormState>({
    title: "",
    video_url: "",
    thumbnail_url: "",
  });
  const [meta, setMeta] = useState<Record<keyof FormState, FieldMeta>>({
    title: { touched: false, error: "" },
    video_url: { touched: false, error: "" },
    thumbnail_url: { touched: false, error: "" },
  });
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [closing, setClosing] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const lastFormRef = useRef<UploadFormData | null>(null);
  const firstInputRef = useRef<HTMLInputElement>(null);
  const timersRef = useRef<number[]>([]);

  /* Reset on open */
  useEffect(() => {
    if (isOpen) {
      setForm({ title: "", video_url: "", thumbnail_url: "" });
      setMeta({
        title: { touched: false, error: "" },
        video_url: { touched: false, error: "" },
        thumbnail_url: { touched: false, error: "" },
      });
      setSubmitAttempted(false);
      setIsSubmitting(false);
      setClosing(false);
      setShaking(false);
      setTimeout(() => firstInputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  /* Lock body scroll */
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  /* ESC key */
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) triggerClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [isOpen, isSubmitting]);

  /* Cleanup timers */
  useEffect(
    () => () => {
      for (const id of timersRef.current) clearTimeout(id);
    },
    [],
  );

  const triggerClose = useCallback(() => {
    if (isSubmitting) return;
    setClosing(true);
    const t = window.setTimeout(() => {
      setClosing(false);
      onClose();
    }, 200);
    timersRef.current.push(t);
  }, [isSubmitting, onClose]);

  const addToast = useCallback(
    (toast: Omit<Toast, "id">, dismissMs: number) => {
      const id = ++toastSeq;
      setToasts((prev) => [...prev, { ...toast, id }]);
      const t = window.setTimeout(
        () => setToasts((prev) => prev.filter((x) => x.id !== id)),
        dismissMs,
      );
      timersRef.current.push(t);
      return id;
    },
    [],
  );

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((x) => x.id !== id));
  }, []);

  const handleRetry = useCallback(
    (toastId: number) => {
      dismissToast(toastId);
      if (lastFormRef.current) submitForm(lastFormRef.current);
    },
    [dismissToast],
  );

  const submitForm = useCallback(
    async (data: UploadFormData) => {
      setIsSubmitting(true);
      lastFormRef.current = data;
      try {
        await addVideo(data);
        /* Success — fade out then close */
        setClosing(true);
        const t = window.setTimeout(() => {
          setClosing(false);
          onClose();
          onSuccess();
        }, 200);
        timersRef.current.push(t);
        addToast({ type: "success", message: "Video added!" }, 3000);
        confetti({
          particleCount: 30,
          spread: 45,
          colors: ["#6366F1", "#8B5CF6", "#10B981"],
          origin: { y: 0.7 },
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        addToast(
          {
            type: "error",
            message: `Upload failed: ${msg}. Retry?`,
            retryable: true,
          },
          5000,
        );
        setIsSubmitting(false);
      }
    },
    [onClose, onSuccess, addToast],
  );

  const updateField = (name: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (meta[name].touched || submitAttempted) {
      setMeta((prev) => ({
        ...prev,
        [name]: {
          touched: prev[name].touched,
          error: validateField(name, value),
        },
      }));
    }
  };

  const blurField = (name: keyof FormState) => {
    setMeta((prev) => ({
      ...prev,
      [name]: { touched: true, error: validateField(name, form[name]) },
    }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitAttempted(true);

    const newMeta = { ...meta };
    let hasError = false;
    for (const key of Object.keys(form) as (keyof FormState)[]) {
      const error = validateField(key, form[key]);
      newMeta[key] = { touched: true, error };
      if (error) hasError = true;
    }
    setMeta(newMeta);

    if (hasError) {
      setShaking(true);
      const t = window.setTimeout(() => setShaking(false), 450);
      timersRef.current.push(t);
      return;
    }

    submitForm({
      title: form.title.trim(),
      video_url: form.video_url.trim(),
      thumbnail_url: form.thumbnail_url.trim() || undefined,
    });
  };

  const isFormValid =
    form.title.trim() !== "" &&
    form.video_url.trim() !== "" &&
    isValidUrl(form.video_url.trim()) &&
    (form.thumbnail_url.trim() === "" || isValidUrl(form.thumbnail_url.trim()));

  /* ── Swipe-down to close (mobile) */
  const touchStartY = useRef(0);
  const handleTouchStart = (e: ReactTouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };
  const handleTouchEnd = (e: ReactTouchEvent) => {
    if (e.changedTouches[0].clientY - touchStartY.current > 80) triggerClose();
  };

  if (!isOpen && !closing && toasts.length === 0) return null;

  return (
    <>
      {(isOpen || closing) && (
        <>
          {/* Backdrop */}
          <div
            aria-hidden="true"
            onClick={triggerClose}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") triggerClose();
            }}
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(15,15,35,0.9)",
              zIndex: 1000,
              opacity: closing ? 0 : 1,
              transition: "opacity 0.2s ease",
            }}
          />

          {/* Dialog */}
          <dialog
            open
            aria-modal="true"
            aria-labelledby="upload-modal-title"
            style={{
              border: "none",
              padding: 0,
              margin: 0,
              background: "none",
              maxWidth: "none",
              maxHeight: "none",
              overflow: "visible",
              position: "fixed",
              inset: 0,
              zIndex: 1001,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              pointerEvents: "none",
              width: "100vw",
              height: "100vh",
            }}
          >
            <div
              className={shaking ? "shake" : ""}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              style={{
                pointerEvents: "auto",
                /* Desktop: 500×600. Mobile: fullscreen */
                width: "min(500px, 100vw)",
                minHeight: "min(600px, 100dvh)",
                maxHeight: "100dvh",
                backgroundColor: "#1a1a2e",
                border: "1px solid #2d2d44",
                /* border-radius: 16px on desktop, 0 on mobile fullscreen */
                borderRadius: "clamp(0px, (100vw - 500px) * 999, 16px)",
                boxShadow: "0 20px 40px rgba(0,0,0,0.3)",
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
                opacity: closing ? 0 : 1,
                transform: closing ? "scale(0.97)" : "scale(1)",
                transition: "opacity 0.2s ease, transform 0.2s ease",
                animation: closing ? "none" : "scaleIn 0.4s ease-out",
              }}
            >
              {/* Drag handle (mobile) */}
              <div
                aria-hidden="true"
                style={{
                  width: 40,
                  height: 4,
                  backgroundColor: "#2d2d44",
                  borderRadius: 2,
                  margin: "12px auto 0",
                }}
              />

              {/* Header */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "16px 24px 0",
                }}
              >
                <h2
                  id="upload-modal-title"
                  style={{
                    margin: 0,
                    fontSize: 20,
                    fontWeight: 700,
                    color: "#e2e8f0",
                    lineHeight: "28px",
                  }}
                >
                  Upload Video
                </h2>
                <button
                  ref={null}
                  type="button"
                  aria-label="Close upload modal"
                  onClick={triggerClose}
                  data-ocid="modal-close-btn"
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "#64748b",
                    fontSize: 22,
                    lineHeight: 1,
                    padding: 4,
                    borderRadius: 6,
                    minWidth: 44,
                    minHeight: 44,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "color 0.15s ease, transform 0.15s ease",
                    fontFamily: "inherit",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.color =
                      "#e2e8f0";
                    (e.currentTarget as HTMLButtonElement).style.transform =
                      "scale(1.02)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.color =
                      "#64748b";
                    (e.currentTarget as HTMLButtonElement).style.transform =
                      "scale(1)";
                  }}
                >
                  ✕
                </button>
              </div>

              {/* Form */}
              <form
                onSubmit={handleSubmit}
                noValidate
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  padding: "20px 24px 24px",
                  gap: 20,
                  overflowY: "auto",
                }}
              >
                <FormInput
                  id="upload-title"
                  label="Video Title"
                  value={form.title}
                  placeholder="Enter video title"
                  required
                  meta={meta.title}
                  submitAttempted={submitAttempted}
                  disabled={isSubmitting}
                  onChange={(v) => updateField("title", v)}
                  onBlur={() => blurField("title")}
                  inputRef={firstInputRef}
                />
                <FormInput
                  id="upload-video-url"
                  label="Video URL"
                  value={form.video_url}
                  placeholder="https://example.com/video.mp4"
                  required
                  meta={meta.video_url}
                  submitAttempted={submitAttempted}
                  disabled={isSubmitting}
                  onChange={(v) => updateField("video_url", v)}
                  onBlur={() => blurField("video_url")}
                />
                <FormInput
                  id="upload-thumbnail-url"
                  label="Thumbnail URL"
                  value={form.thumbnail_url}
                  placeholder="https://example.com/thumb.jpg (optional)"
                  meta={meta.thumbnail_url}
                  submitAttempted={submitAttempted}
                  disabled={isSubmitting}
                  onChange={(v) => updateField("thumbnail_url", v)}
                  onBlur={() => blurField("thumbnail_url")}
                />

                <div style={{ flex: 1 }} />

                {/* Buttons */}
                <div style={{ display: "flex", gap: 12 }}>
                  <button
                    type="button"
                    onClick={triggerClose}
                    disabled={isSubmitting}
                    data-ocid="cancel-btn"
                    className="btn-outline button-interactive"
                    style={{ flex: 1 }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || !isFormValid}
                    data-ocid="submit-upload-btn"
                    className="btn-primary button-interactive"
                    style={{
                      flex: 2,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                      opacity: isSubmitting || !isFormValid ? 0.5 : 1,
                      cursor:
                        isSubmitting || !isFormValid
                          ? "not-allowed"
                          : "pointer",
                    }}
                  >
                    {isSubmitting ? (
                      <>
                        <span
                          aria-hidden="true"
                          style={{
                            display: "inline-block",
                            width: 16,
                            height: 16,
                            border: "2px solid rgba(255,255,255,0.35)",
                            borderTopColor: "#fff",
                            borderRadius: "50%",
                            animation: "spin 0.7s linear infinite",
                            flexShrink: 0,
                          }}
                        />
                        Uploading…
                      </>
                    ) : (
                      "Upload Video"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </dialog>
        </>
      )}

      {/* Toasts rendered outside modal stack */}
      <ToastContainer
        toasts={toasts}
        onDismiss={dismissToast}
        onRetry={handleRetry}
      />
    </>
  );
}

/* Keep default export for backward compatibility */
export default UploadModal;
