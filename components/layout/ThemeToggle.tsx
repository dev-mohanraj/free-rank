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
      className={`theme-toggle ${preference === "dark" ? "is-dark" : "is-light"}`}
      onClick={cycleTheme}
      role="switch"
      aria-checked={preference === "dark"}
      aria-label="Dark theme"
      title={`${label}. Toggle theme`}
    >
      <span className="theme-switch-track" aria-hidden="true"><span className="theme-switch-thumb" /></span>
      <span className="theme-toggle-label">{preference}</span>
    </button>
  );
}
