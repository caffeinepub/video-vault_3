import { InternetIdentityProvider } from "@caffeineai/core-infrastructure";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

BigInt.prototype.toJSON = function () {
  return this.toString();
};

declare global {
  interface BigInt {
    toJSON(): string;
  }
}

// BeforeInstallPromptEvent is not in standard lib
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const queryClient = new QueryClient();

function PWAInstallBanner() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // Track visit count
    const visitCount =
      Number.parseInt(localStorage.getItem("vv-visit-count") || "0", 10) + 1;
    localStorage.setItem("vv-visit-count", String(visitCount));

    // Track session start
    if (!sessionStorage.getItem("vv-session-start")) {
      sessionStorage.setItem("vv-session-start", String(Date.now()));
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);

      // Check install prompt eligibility
      const sessionStart = Number.parseInt(
        sessionStorage.getItem("vv-session-start") || "0",
        10,
      );
      const sessionMinutes = (Date.now() - sessionStart) / 60000;

      if (visitCount >= 2 && sessionMinutes >= 5) {
        setShowBanner(true);
      } else {
        // Delay check: show after 5 min in this session if visits >= 2
        const delay = Math.max(0, (5 - sessionMinutes) * 60000);
        if (visitCount >= 2) {
          setTimeout(() => setShowBanner(true), delay);
        }
      }
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setShowBanner(false);
      setDeferredPrompt(null);
    }
  };

  const handleDismiss = () => {
    setShowBanner(false);
  };

  if (!showBanner || !deferredPrompt) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        background: "#1A1A2E",
        borderTop: "1px solid #2D2D44",
        padding: "12px 16px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px",
      }}
      role="banner"
      aria-label="Install Video Vault"
    >
      <div style={{ color: "#E2E8F0", fontSize: "14px", fontWeight: 500 }}>
        📱 Add Video Vault to your home screen
      </div>
      <div style={{ display: "flex", gap: "8px", flexShrink: 0 }}>
        <button
          type="button"
          onClick={handleDismiss}
          style={{
            background: "transparent",
            border: "1px solid #2D2D44",
            borderRadius: "8px",
            color: "#64748B",
            padding: "8px 16px",
            fontSize: "14px",
            cursor: "pointer",
            height: "36px",
          }}
          aria-label="Dismiss install prompt"
        >
          Not now
        </button>
        <button
          type="button"
          onClick={handleInstall}
          style={{
            background: "#6366F1",
            border: "none",
            borderRadius: "8px",
            color: "#fff",
            padding: "8px 16px",
            fontSize: "14px",
            fontWeight: 600,
            cursor: "pointer",
            height: "36px",
          }}
          aria-label="Add to Home Screen"
        >
          Add to Home Screen
        </button>
      </div>
    </div>
  );
}

// Register service worker
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .catch((err) => console.warn("SW registration failed:", err));
  });
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <InternetIdentityProvider>
      <App />
      <PWAInstallBanner />
    </InternetIdentityProvider>
  </QueryClientProvider>,
);
