"use client";

import { useSyncExternalStore } from "react";
import { Toaster as Sonner, toast } from "sonner";

/** Brief confirmation that something worked. Stays up across page changes. */
export function showSuccess(message: string) {
  toast.success(message);
}

const DESKTOP = "(min-width: 640px)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(DESKTOP);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** Mounted once in the root layout. */
export function Toaster() {
  const desktop = useSyncExternalStore(subscribe, () => window.matchMedia(DESKTOP).matches, () => true);

  return (
    <Sonner
      // Phones keep toasts at the top, clear of the bottom tab bar and WhatsApp button.
      position={desktop ? "bottom-right" : "top-center"}
      theme="light"
      richColors
      closeButton
      duration={4000}
      toastOptions={{
        style: {
          fontFamily: "var(--font-landing)",
          fontSize: "0.875rem",
          fontWeight: 600,
          borderRadius: "1rem",
          boxShadow: "0 18px 40px -20px rgba(15, 23, 42, 0.35)",
        },
      }}
    />
  );
}
