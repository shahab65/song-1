import { useState, useCallback, useEffect } from "react";
import {
    Card,
    TextField,
    Button,
    InlineStack,
    BlockStack,
    Text,
    hsbToHex,
    hexToRgb,
    rgbToHsb,
} from "@shopify/polaris";
import { FreeShippingBarColorRow } from "./FreeShippingBarColorRow";
import { normalizeHex } from "../../utils/hexColor";
import {
    DEFAULT_FS_TRACK,
    DEFAULT_FS_FILL,
    DEFAULT_FS_UNLOCKED,
} from "../../lib/freeShippingCustomizeDefaults";

function hexToHsbColor(hex) {
    return rgbToHsb(hexToRgb(hex));
}

function normalizedThresholdMajorFromInput(thresholdInput) {
    const n = parseFloat(String(thresholdInput).replace(/,/g, ""));
    return Number.isFinite(n) && n > 0 ? String(n) : "0";
}

function buildDraft({
    freeShippingThreshold,
    freeShippingCelebrationEnabled,
    fsTrackColor,
    fsFillColor,
    fsUnlockedColor,
}) {
    return {
        normalizedThresholdMajor: normalizedThresholdMajorFromInput(freeShippingThreshold),
        celebrationEnabled: freeShippingCelebrationEnabled,
        trackHex: hsbToHex(fsTrackColor).toLowerCase(),
        fillHex: hsbToHex(fsFillColor).toLowerCase(),
        unlockedHex: hsbToHex(fsUnlockedColor).toLowerCase(),
    };
}

/** Build saved baseline from Remix `useLoaderData()` shop fields (threshold in minor units). */
export function baselineFromLoader(loaderData) {
    const minor = Number(loaderData.freeShippingThreshold ?? 0);
    const thresholdDisplay = minor > 0 ? String(minor / 100) : "0";
    return {
        normalizedThresholdMajor: normalizedThresholdMajorFromInput(thresholdDisplay),
        celebrationEnabled: Boolean(loaderData.freeShippingCelebrationEnabled),
        trackHex: String(loaderData.freeShippingProgressTrackColor || DEFAULT_FS_TRACK).toLowerCase(),
        fillHex: String(loaderData.freeShippingProgressFillColor || DEFAULT_FS_FILL).toLowerCase(),
        unlockedHex: String(loaderData.freeShippingProgressUnlockedColor || DEFAULT_FS_UNLOCKED).toLowerCase(),
    };
}

/** Build baseline after a successful `metafieldsSet` (action JSON). */
export function baselineFromActionResult(data) {
    const nextThresholdMinor = Number(data.freeShippingThreshold ?? 0);
    const nextThresholdMajor = nextThresholdMinor > 0 ? String(nextThresholdMinor / 100) : "0";
    return {
        normalizedThresholdMajor: normalizedThresholdMajorFromInput(nextThresholdMajor),
        celebrationEnabled: Boolean(data.freeShippingCelebrationEnabled),
        trackHex: String(data.freeShippingProgressTrackColor ?? DEFAULT_FS_TRACK).toLowerCase(),
        fillHex: String(data.freeShippingProgressFillColor ?? DEFAULT_FS_FILL).toLowerCase(),
        unlockedHex: String(data.freeShippingProgressUnlockedColor ?? DEFAULT_FS_UNLOCKED).toLowerCase(),
    };
}

function draftsEqual(a, b) {
    return (
        a.normalizedThresholdMajor === b.normalizedThresholdMajor &&
        a.celebrationEnabled === b.celebrationEnabled &&
        a.trackHex === b.trackHex &&
        a.fillHex === b.fillHex &&
        a.unlockedHex === b.unlockedHex
    );
}

export function freeShippingSectionDirty(draft, baseline) {
    return !draftsEqual(draft, baseline);
}

/**
 * Free shipping threshold (major units), celebration toggle, and progress bar colors.
 * Syncs from `baseline` when it changes (e.g. after save) or when `resetToken` increments (discard).
 */
export function CustomizeFreeShippingSection({ baseline, resetToken, onDraftChange }) {
    const [freeShippingThreshold, setFreeShippingThreshold] = useState(
        () => (baseline.normalizedThresholdMajor === "0" ? "0" : baseline.normalizedThresholdMajor),
    );
    const [freeShippingCelebrationEnabled, setFreeShippingCelebrationEnabled] = useState(
        baseline.celebrationEnabled,
    );

    const [fsTrackColor, setFsTrackColor] = useState(() =>
        hexToHsbColor(normalizeHex(baseline.trackHex) || DEFAULT_FS_TRACK),
    );
    const [fsTrackHexInput, setFsTrackHexInput] = useState(() =>
        (normalizeHex(baseline.trackHex) || DEFAULT_FS_TRACK).replace("#", ""),
    );

    const [fsFillColor, setFsFillColor] = useState(() =>
        hexToHsbColor(normalizeHex(baseline.fillHex) || DEFAULT_FS_FILL),
    );
    const [fsFillHexInput, setFsFillHexInput] = useState(() =>
        (normalizeHex(baseline.fillHex) || DEFAULT_FS_FILL).replace("#", ""),
    );

    const [fsUnlockedColor, setFsUnlockedColor] = useState(() =>
        hexToHsbColor(normalizeHex(baseline.unlockedHex) || DEFAULT_FS_UNLOCKED),
    );
    const [fsUnlockedHexInput, setFsUnlockedHexInput] = useState(() =>
        (normalizeHex(baseline.unlockedHex) || DEFAULT_FS_UNLOCKED).replace("#", ""),
    );

    const syncFromBaseline = useCallback((b) => {
        const hexTrack = normalizeHex(b.trackHex) || DEFAULT_FS_TRACK;
        const hexFill = normalizeHex(b.fillHex) || DEFAULT_FS_FILL;
        const hexUnlocked = normalizeHex(b.unlockedHex) || DEFAULT_FS_UNLOCKED;
        setFreeShippingThreshold(b.normalizedThresholdMajor === "0" ? "0" : b.normalizedThresholdMajor);
        setFreeShippingCelebrationEnabled(b.celebrationEnabled);
        setFsTrackColor(hexToHsbColor(hexTrack));
        setFsTrackHexInput(hexTrack.replace("#", ""));
        setFsFillColor(hexToHsbColor(hexFill));
        setFsFillHexInput(hexFill.replace("#", ""));
        setFsUnlockedColor(hexToHsbColor(hexUnlocked));
        setFsUnlockedHexInput(hexUnlocked.replace("#", ""));
    }, []);

    useEffect(() => {
        syncFromBaseline(baseline);
    }, [baseline, resetToken, syncFromBaseline]);

    const emitDraft = useCallback(() => {
        onDraftChange(
            buildDraft({
                freeShippingThreshold,
                freeShippingCelebrationEnabled,
                fsTrackColor,
                fsFillColor,
                fsUnlockedColor,
            }),
        );
    }, [
        freeShippingThreshold,
        freeShippingCelebrationEnabled,
        fsTrackColor,
        fsFillColor,
        fsUnlockedColor,
        onDraftChange,
    ]);

    useEffect(() => {
        emitDraft();
    }, [emitDraft]);

    const handleFsTrackPickerChange = useCallback((newColor) => {
        setFsTrackColor(newColor);
        setFsTrackHexInput(hsbToHex(newColor).replace("#", ""));
    }, []);
    const handleFsTrackHexChange = useCallback((value) => {
        const raw = value.replace("#", "");
        setFsTrackHexInput(raw);
        let expanded = raw;
        if (/^[0-9a-fA-F]{3}$/.test(raw)) {
            expanded = raw[0] + raw[0] + raw[1] + raw[1] + raw[2] + raw[2];
        }
        if (/^[0-9a-fA-F]{6}$/.test(expanded)) {
            const rgb = hexToRgb(`#${expanded}`);
            setFsTrackColor(rgbToHsb(rgb));
        }
    }, []);

    const handleFsFillPickerChange = useCallback((newColor) => {
        setFsFillColor(newColor);
        setFsFillHexInput(hsbToHex(newColor).replace("#", ""));
    }, []);
    const handleFsFillHexChange = useCallback((value) => {
        const raw = value.replace("#", "");
        setFsFillHexInput(raw);
        let expanded = raw;
        if (/^[0-9a-fA-F]{3}$/.test(raw)) {
            expanded = raw[0] + raw[0] + raw[1] + raw[1] + raw[2] + raw[2];
        }
        if (/^[0-9a-fA-F]{6}$/.test(expanded)) {
            const rgb = hexToRgb(`#${expanded}`);
            setFsFillColor(rgbToHsb(rgb));
        }
    }, []);

    const handleFsUnlockedPickerChange = useCallback((newColor) => {
        setFsUnlockedColor(newColor);
        setFsUnlockedHexInput(hsbToHex(newColor).replace("#", ""));
    }, []);
    const handleFsUnlockedHexChange = useCallback((value) => {
        const raw = value.replace("#", "");
        setFsUnlockedHexInput(raw);
        let expanded = raw;
        if (/^[0-9a-fA-F]{3}$/.test(raw)) {
            expanded = raw[0] + raw[0] + raw[1] + raw[1] + raw[2] + raw[2];
        }
        if (/^[0-9a-fA-F]{6}$/.test(expanded)) {
            const rgb = hexToRgb(`#${expanded}`);
            setFsUnlockedColor(rgbToHsb(rgb));
        }
    }, []);

    return (
        <>
            <Card>
                <TextField
                    label="Free shipping minimum (cart subtotal)"
                    type="number"
                    min={0}
                    step="0.01"
                    value={freeShippingThreshold}
                    onChange={setFreeShippingThreshold}
                    autoComplete="off"
                    helpText="In your store currency (e.g. 50 = £50.00). Use 0 to hide the progress bar on the storefront."
                />
            </Card>
            <Card>
                <BlockStack gap="500">
                    <Text as="h2" variant="headingSm">
                        Free shipping progress bar
                    </Text>
                    <Text as="p" variant="bodySm" tone="subdued">
                        Track is the unfilled portion; fill shows progress toward the minimum; unlocked replaces both
                        once the cart qualifies.
                    </Text>
                    <FreeShippingBarColorRow
                        label="Track (empty portion)"
                        color={fsTrackColor}
                        hexInput={fsTrackHexInput}
                        onPickerChange={handleFsTrackPickerChange}
                        onHexChange={handleFsTrackHexChange}
                    />
                    <FreeShippingBarColorRow
                        label="Fill (in progress)"
                        color={fsFillColor}
                        hexInput={fsFillHexInput}
                        onPickerChange={handleFsFillPickerChange}
                        onHexChange={handleFsFillHexChange}
                    />
                    <FreeShippingBarColorRow
                        label="Unlocked (qualified)"
                        color={fsUnlockedColor}
                        hexInput={fsUnlockedHexInput}
                        onPickerChange={handleFsUnlockedPickerChange}
                        onHexChange={handleFsUnlockedHexChange}
                    />
                </BlockStack>
            </Card>
            <Card>
                <BlockStack gap="300">
                    <InlineStack align="space-between" blockAlign="center" gap="400" wrap={false}>
                        <BlockStack gap="100">
                            <Text as="span" variant="bodyMd" fontWeight="semibold">
                                Free shipping celebration
                            </Text>
                            <Text as="span" variant="bodySm" tone="subdued">
                                When on, shoppers see the animated celebration when their cart qualifies for free shipping.
                                Storefront reads this from the theme after a full page load (or your fbDebug + localhost dev
                                flow).
                            </Text>
                        </BlockStack>
                        <Button
                            pressed={freeShippingCelebrationEnabled}
                            variant={freeShippingCelebrationEnabled ? "primary" : "secondary"}
                            onClick={() => setFreeShippingCelebrationEnabled((v) => !v)}
                            accessibilityLabel={
                                freeShippingCelebrationEnabled
                                    ? "Turn off free shipping celebration"
                                    : "Turn on free shipping celebration"
                            }
                        >
                            {freeShippingCelebrationEnabled ? "On" : "Off"}
                        </Button>
                    </InlineStack>
                </BlockStack>
            </Card>
        </>
    );
}
