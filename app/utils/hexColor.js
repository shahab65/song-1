/** Normalize a hex color string to `#rrggbb` or return null if invalid. */
export function normalizeHex(value) {
    if (typeof value !== "string") return null;
    const raw = value.replace("#", "").trim();
    if (/^[0-9a-fA-F]{3}$/.test(raw)) {
        return `#${raw[0]}${raw[0]}${raw[1]}${raw[1]}${raw[2]}${raw[2]}`.toLowerCase();
    }
    if (/^[0-9a-fA-F]{6}$/.test(raw)) {
        return `#${raw}`.toLowerCase();
    }
    return null;
}
