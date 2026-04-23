export function parseGamiCelebrationFlag(raw: unknown): boolean {
  if (raw === undefined || raw === null) return true;
  if (typeof raw === "boolean") return raw;
  return String(raw).toLowerCase() === "true";
}
