"use client";

import { useSyncExternalStore } from "react";

type ThemePreference = "light" | "dark";

const STORAGE_KEY = "fmi-theme";

function applyTheme(preference: ThemePreference) {
  const root = document.documentElement;
  const isDark = preference === "dark";
  root.dataset.theme = preference;
  root.classList.toggle("dark", isDark);
  root.style.colorScheme = isDark ? "dark" : "light";
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

export function ThemeToggle() {
  const isDark = useSyncExternalStore(subscribe,
    () => document.documentElement.classList.contains("dark"), () => true);
  const preference = isDark ? "dark" : "light";

  function cycleTheme() {
    const next = isDark ? "light" : "dark";
    applyTheme(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Keep the current page usable when browser storage is disabled.
    }
  }

  const label = `${preference[0].toUpperCase()}${preference.slice(1)} theme`;

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={cycleTheme}
      role="switch"
      aria-checked={preference === "dark"}
      aria-label="Dark theme"
      title={`${label}. Toggle theme`}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {isDark ? <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
        </> : <path d="M20.7 14.1A9 9 0 0 1 9.9 3.3a9 9 0 1 0 10.8 10.8Z" />}
      </svg>
    </button>
  );
}
