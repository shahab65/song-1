import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./FreeShippingProgress.module.css";
import { ShippingUnlockedCelebration } from "./ShippingUnlockedCelebration";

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
  const thresholdOk =
    Number.isFinite(thresholdMinor) && thresholdMinor > 0;

  const [showViewportCelebration, setShowViewportCelebration] =
    useState(false);
  const wasUnlockedRef = useRef(
    thresholdOk && currentTotalMinor >= thresholdMinor,
  );

  const closeCelebration = useCallback(() => {
    setShowViewportCelebration(false);
  }, []);

  useEffect(() => {
    if (!thresholdOk || !celebrationEnabled) return;
    const now = currentTotalMinor >= thresholdMinor;
    if (now && !wasUnlockedRef.current) {
      setShowViewportCelebration(true);
    }
    wasUnlockedRef.current = now;
  }, [
    celebrationEnabled,
    currentTotalMinor,
    thresholdMinor,
    thresholdOk,
  ]);

  useEffect(() => {
    if (!celebrationEnabled) {
      setShowViewportCelebration(false);
    }
  }, [celebrationEnabled]);

  if (!thresholdOk) {
    return null;
  }

  const pct = Math.round(
    Math.min(100, (Math.max(0, currentTotalMinor) / thresholdMinor) * 100),
  );
  const remaining = Math.max(0, thresholdMinor - currentTotalMinor);
  const unlocked = currentTotalMinor >= thresholdMinor;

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
        className={styles.track}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={unlocked ? 100 : pct}
        aria-label="Progress toward free shipping minimum"
      >
        <div
          className={`${styles.fill} ${unlocked ? styles.fillComplete : ""}`}
          style={{ width: `${unlocked ? 100 : pct}%` }}
        />
      </div>
    </div>
  );
}
