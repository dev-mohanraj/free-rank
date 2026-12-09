"use client";

import { useState, useEffect } from "react";
import { env, isMockMode, isDev } from "@/lib/env";

const SCENARIOS = ["normal", "empty", "error", "slow"] as const;
type Scenario = (typeof SCENARIOS)[number];

export function ScenarioToolbar() {
  if (!isMockMode || !isDev) return null;

  const [scenario, setScenario] = useState<Scenario>("normal");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const params = new URLSearchParams(window.location.search);
    const current = params.get("scenario") as Scenario | null;
    if (current && SCENARIOS.includes(current)) {
      setScenario(current);
    }
  }, []);

  const handleChange = (newScenario: Scenario) => {
    setScenario(newScenario);
    const url = new URL(window.location.href);
    if (newScenario === "normal") {
      url.searchParams.delete("scenario");
    } else {
      url.searchParams.set("scenario", newScenario);
    }
    window.location.href = url.toString();
  };

  if (!mounted) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: 16,
        right: 16,
        zIndex: 9999,
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-md)",
        padding: "12px 16px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
        fontSize: "13px",
        fontFamily: "var(--font-sans)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
        <strong style={{ color: "var(--text)" }}>MSW Scenario</strong>
        <span
          style={{
            padding: "2px 8px",
            borderRadius: "var(--radius-sm)",
            fontSize: "11px",
            fontWeight: 600,
            background:
              scenario === "normal"
                ? "var(--accent-soft)"
                : scenario === "empty"
                ? "var(--warn)"
                : scenario === "error"
                ? "var(--danger)"
                : "var(--accent)",
            color: scenario === "normal" ? "var(--accent)" : "white",
          }}
        >
          {scenario}
        </span>
      </div>
      <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
        {SCENARIOS.map((s) => (
          <button
            key={s}
            onClick={() => handleChange(s)}
            style={{
              padding: "4px 10px",
              borderRadius: "var(--radius-sm)",
              border: `1px solid ${scenario === s ? "var(--accent)" : "var(--border)"}`,
              background: scenario === s ? "var(--accent)" : "transparent",
              color: scenario === s ? "var(--on-accent)" : "var(--text)",
              cursor: "pointer",
              fontSize: "12px",
              fontWeight: 500,
              transition: "all var(--motion-micro) var(--ease-standard)",
            }}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}