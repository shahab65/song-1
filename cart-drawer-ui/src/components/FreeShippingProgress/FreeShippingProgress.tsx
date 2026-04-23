import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./FreeShippingProgress.module.css";
import { ShippingUnlockedCelebration } from "./ShippingUnlockedCelebration";
import { coerceMoneyMinor } from "../../utils/coerceMoneyMinor";

export interface FreeShippingProgressProps {
  /** Cart `total_price` (smallest currency unit). */
  currentTotalMinor: number;
  /** Minimum cart total in the same unit; omit or ≤0 to hide. */
  thresholdMinor: number;
  currency: string;
  /** When false, do not show the viewport celebration on unlock. */
  celebrationEnabled?: boolean;
}

function formatMoney(minor: number, currency: string) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: currency || "USD",
  }).format(minor / 100);
}

export function FreeShippingProgress({
  currentTotalMinor,
  thresholdMinor,
  currency,
  celebrationEnabled = true,
}: FreeShippingProgressProps) {
  const totalMinor = coerceMoneyMinor(currentTotalMinor);
  const threshold = coerceMoneyMinor(thresholdMinor);
  const thresholdOk = threshold > 0;

  const [showViewportCelebration, setShowViewportCelebration] =
    useState(false);
  const wasUnlockedRef = useRef(thresholdOk && totalMinor >= threshold);

  const closeCelebration = useCallback(() => {
    setShowViewportCelebration(false);
  }, []);

  useEffect(() => {
    if (!thresholdOk || !celebrationEnabled) return;
    const now = totalMinor >= threshold;
    if (now && !wasUnlockedRef.current) {
      setShowViewportCelebration(true);
    }
    wasUnlockedRef.current = now;
  }, [celebrationEnabled, threshold, thresholdOk, totalMinor]);

  useEffect(() => {
    if (!celebrationEnabled) {
      setShowViewportCelebration(false);
    }
  }, [celebrationEnabled]);

  if (!thresholdOk) {
    return null;
  }

  const rawPct = (Math.max(0, totalMinor) / threshold) * 100;
  const pct = Number.isFinite(rawPct)
    ? Math.min(100, Math.max(0, rawPct))
    : 0;
  const remaining = Math.max(0, threshold - totalMinor);
  const unlocked = totalMinor >= threshold;
  const fillPct = unlocked ? 100 : pct;

  return (
    <div className={styles.wrap} role="status" aria-live="polite">
      {celebrationEnabled && (
        <ShippingUnlockedCelebration
          open={showViewportCelebration}
          onClose={closeCelebration}
        />
      )}
      <p className={styles.message}>
        {unlocked
          ? "You've qualified for free shipping!"
          : `Add ${formatMoney(remaining, currency)} more for free shipping`}
      </p>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(fillPct)}
        aria-label="Progress toward free shipping minimum"
        data-fs-total={totalMinor}
        data-fs-threshold={threshold}
        data-fs-pct={fillPct.toFixed(2)}
        style={{
          display: "block",
          width: "100%",
          height: "10px",
          minHeight: "10px",
          maxHeight: "10px",
          border: "1px solid rgba(0,0,0,0.15)",
          borderRadius: "9999px",
          boxSizing: "border-box",
          background: `linear-gradient(to right, ${
            unlocked ? "#2e7d32" : "#1a1a1a"
          } 0%, ${unlocked ? "#2e7d32" : "#1a1a1a"} ${fillPct}%, #d4d4d4 ${fillPct}%, #d4d4d4 100%)`,
          transition: "background 0.2s ease-out",
        }}
      />
    </div>
  );
}
