"use client";

import { useEffect, useState } from "react";

type ThemePreference = "light" | "dark";

const STORAGE_KEY = "fmi-theme";

function applyTheme(preference: ThemePreference) {
  const root = document.documentElement;
  const isDark = preference === "dark";
  root.dataset.theme = preference;
  root.classList.toggle("dark", isDark);
  root.style.colorScheme = isDark ? "dark" : "light";
}

export function ThemeToggle() {
  const [preference, setPreference] = useState<ThemePreference>("dark");

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    const next: ThemePreference = stored === "light" ? "light" : "dark";
    setPreference(next);
    applyTheme(next);
  }, []);

  function cycleTheme() {
    const next: ThemePreference = preference === "dark" ? "light" : "dark";
    setPreference(next);
    window.localStorage.setItem(STORAGE_KEY, next);
    applyTheme(next);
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
