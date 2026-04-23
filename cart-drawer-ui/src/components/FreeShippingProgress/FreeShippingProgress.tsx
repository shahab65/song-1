import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./FreeShippingProgress.module.css";
import { ShippingUnlockedCelebration } from "./ShippingUnlockedCelebration";
import { coerceMoneyMinor } from "../../utils/coerceMoneyMinor";
import {
  DEFAULT_FREE_SHIPPING_FILL_COLOR,
  DEFAULT_FREE_SHIPPING_TRACK_COLOR,
  DEFAULT_FREE_SHIPPING_UNLOCKED_COLOR,
} from "../../utils/parseGamiFreeShippingBarColors";

export interface FreeShippingProgressProps {
  /** Cart `total_price` (smallest currency unit). */
  currentTotalMinor: number;
  /** Minimum cart total in the same unit; omit or ≤0 to hide. */
  thresholdMinor: number;
  currency: string;
  /** When false, do not show the viewport celebration on unlock. */
  celebrationEnabled?: boolean;
  /** Empty / remainder of the bar (hex). */
  trackColor?: string;
  /** Filled portion before threshold (hex). */
  fillColor?: string;
  /** Full bar once threshold reached (hex). */
  unlockedColor?: string;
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
  trackColor = DEFAULT_FREE_SHIPPING_TRACK_COLOR,
  fillColor = DEFAULT_FREE_SHIPPING_FILL_COLOR,
  unlockedColor = DEFAULT_FREE_SHIPPING_UNLOCKED_COLOR,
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
            unlocked ? unlockedColor : fillColor
          } 0%, ${unlocked ? unlockedColor : fillColor} ${fillPct}%, ${trackColor} ${fillPct}%, ${trackColor} 100%)`,
          transition: "background 0.2s ease-out",
        }}
      />
    </div>
  );
}
