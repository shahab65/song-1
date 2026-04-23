import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./ShippingUnlockedCelebration.module.css";

const AUTO_DISMISS_MS = 10_000;

/** Yellow / celebratory tones — animated swarm */
const SWARM_EMOJI = ["😊", "🙂", "😄", "⭐", "✨", "💛", "👍", "🌟", "💫", "🎉"];

const FLOAT_PRESETS: {
  lx: string;
  dx: number;
  dy: number;
  delay: string;
  dur: string;
}[] = [
  { lx: "6%", dx: 6, dy: -108, delay: "0s", dur: "2.35s" },
  { lx: "18%", dx: 44, dy: -168, delay: "0.06s", dur: "2.6s" },
  { lx: "32%", dx: 96, dy: -128, delay: "0.12s", dur: "2.2s" },
  { lx: "10%", dx: 18, dy: -198, delay: "0.04s", dur: "2.75s" },
  { lx: "48%", dx: 78, dy: -188, delay: "0.1s", dur: "2.5s" },
  { lx: "62%", dx: 128, dy: -152, delay: "0.14s", dur: "2.4s" },
  { lx: "4%", dx: -4, dy: -142, delay: "0.02s", dur: "2.55s" },
  { lx: "40%", dx: 62, dy: -118, delay: "0.08s", dur: "2.3s" },
  { lx: "72%", dx: 118, dy: -178, delay: "0.11s", dur: "2.65s" },
  { lx: "24%", dx: 36, dy: -172, delay: "0.09s", dur: "2.45s" },
];

export interface ShippingUnlockedCelebrationProps {
  open: boolean;
  onClose: () => void;
}

export function ShippingUnlockedCelebration({
  open,
  onClose,
}: ShippingUnlockedCelebrationProps) {
  const [mounted, setMounted] = useState(false);
  const [liked, setLiked] = useState(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (open) setLiked(false);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => {
      onCloseRef.current();
    }, AUTO_DISMISS_MS);
    return () => window.clearTimeout(id);
  }, [open]);

  if (!mounted || typeof document === "undefined" || !open) {
    return null;
  }

  return createPortal(
    <div className={styles.layer}>
      <div className={styles.swarm} aria-hidden={true}>
        {SWARM_EMOJI.map((char, i) => {
          const cfg = FLOAT_PRESETS[i % FLOAT_PRESETS.length];
          const floatStyle = {
            left: cfg.lx,
            "--dx": `${cfg.dx}px`,
            "--dy": `${cfg.dy}px`,
            "--delay": cfg.delay,
            "--dur": cfg.dur,
          } as CSSProperties;
          return (
            <span key={i} className={styles.moji} style={floatStyle}>
              {char}
            </span>
          );
        })}
      </div>

      <div
        className={styles.card}
        role="region"
        aria-labelledby="shipping-unlocked-title"
      >
        <button
          type="button"
          className={styles.closeX}
          onClick={onClose}
          aria-label="Close celebration"
        >
          ×
        </button>
        <p id="shipping-unlocked-title" className={styles.headline}>
          Free shipping unlocked
        </p>
        <p className={styles.sub}>Your cart hits the mark — nice work.</p>
        <button
          type="button"
          className={`${styles.likeBtn} ${liked ? styles.likeBtnActive : ""}`}
          aria-pressed={liked}
          onClick={() => setLiked((v) => !v)}
        >
          <span className={styles.likeHeart} aria-hidden={true}>
            ♥
          </span>
          Like
        </button>
      </div>
    </div>,
    document.body,
  );
}
