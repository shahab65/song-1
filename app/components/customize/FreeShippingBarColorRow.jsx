import { TextField, InlineStack, BlockStack, Text, ColorPicker, hsbToHex } from "@shopify/polaris";

export function FreeShippingBarColorRow({ label, color, hexInput, onPickerChange, onHexChange }) {
    return (
        <BlockStack gap="300">
            <Text as="span" variant="bodyMd" fontWeight="semibold">
                {label}
            </Text>
            <InlineStack gap="400" blockAlign="center">
                <ColorPicker onChange={onPickerChange} color={color} />
                <BlockStack gap="200">
                    <div
                        style={{
                            width: 48,
                            height: 48,
                            borderRadius: 8,
                            backgroundColor: hsbToHex(color),
                            border: "1px solid #e5e5e5",
                        }}
                    />
                    <TextField
                        label="Hex"
                        labelHidden
                        value={hexInput}
                        onChange={onHexChange}
                        autoComplete="off"
                        prefix="#"
                        maxLength={7}
                    />
                </BlockStack>
            </InlineStack>
        </BlockStack>
    );
}
