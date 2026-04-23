import { useState, useCallback, useEffect } from "react";
import { Page, Layout, Card, TextField, Button, InlineStack, BlockStack, Thumbnail, ResourceList, ResourceItem, Text, ColorPicker, hsbToHex, hexToRgb, rgbToHsb } from "@shopify/polaris";
import { useLoaderData, useFetcher } from "@remix-run/react";
import { TitleBar, SaveBar, useAppBridge } from "@shopify/app-bridge-react";
import { authenticate } from "../shopify.server";
import { CartDrawer } from "../../cart-drawer-ui/src/components/CartDrawer/CartDrawer";

export const loader = async ({ request }) => {
    const { admin } = await authenticate.admin(request);
    const response = await admin.graphql(
        `#graphql
      query CustomizeCartDrawer {
        shop {
          id
          checkoutButtonColor: metafield(namespace: "custom", key: "checkout_button_color") {
            value
          }
          cartDrawerTitle: metafield(namespace: "custom", key: "cart_drawer_title") {
            value
          }
          freeShippingThreshold: metafield(namespace: "custom", key: "free_shipping_threshold") {
            value
          }
          freeShippingCelebration: metafield(namespace: "custom", key: "free_shipping_celebration_enabled") {
            value
          }
        }
      }
    `
    );
    const { data } = await response.json();
    const thresholdRaw = data.shop.freeShippingThreshold?.value;
    const thresholdParsed =
        typeof thresholdRaw === "string" ? parseInt(thresholdRaw, 10) : Number(thresholdRaw);
    const freeShippingThreshold =
        Number.isFinite(thresholdParsed) && thresholdParsed > 0 ? thresholdParsed : 0;
    const celebRaw = data.shop.freeShippingCelebration?.value;
    const freeShippingCelebrationEnabled =
        celebRaw === "false" || celebRaw === false ? false : true;
    return {
        shopId: data.shop.id,
        checkoutButtonColor: data.shop.checkoutButtonColor?.value || "#000000",
        cartDrawerTitle: data.shop.cartDrawerTitle?.value || "Cart",
        freeShippingThreshold,
        freeShippingCelebrationEnabled,
    };
};

export const action = async ({ request }) => {
    const { admin } = await authenticate.admin(request);
    const formData = await request.formData();
    const shopId = formData.get("shopId");
    const checkoutButtonColor = formData.get("checkoutButtonColor");
    const cartDrawerTitle = formData.get("cartDrawerTitle");
    const freeShippingThresholdRaw = formData.get("freeShippingThreshold");
    const freeShippingCelebrationRaw = formData.get("freeShippingCelebrationEnabled");

    if (
        typeof shopId !== "string" ||
        typeof checkoutButtonColor !== "string" ||
        typeof cartDrawerTitle !== "string" ||
        typeof freeShippingThresholdRaw !== "string" ||
        typeof freeShippingCelebrationRaw !== "string"
    ) {
        return { ok: false };
    }

    // Input is in major currency units (e.g. "50" = £50.00). Store as minor units (5000).
    const majorInput = parseFloat(freeShippingThresholdRaw.replace(/,/g, ""));
    const freeShippingThresholdNum = Number.isFinite(majorInput) && majorInput > 0
        ? Math.max(0, Math.round(majorInput * 100))
        : 0;
    const freeShippingCelebrationEnabled = freeShippingCelebrationRaw === "true";

    const response = await admin.graphql(
        `#graphql
      mutation SetCartDrawerSettings($metafields: [MetafieldsSetInput!]!) {
        metafieldsSet(metafields: $metafields) {
          userErrors {
            field
            message
          }
        }
      }
    `,
        {
            variables: {
                metafields: [
                    {
                        ownerId: shopId,
                        namespace: "custom",
                        key: "checkout_button_color",
                        type: "single_line_text_field",
                        value: checkoutButtonColor,
                    },
                    {
                        ownerId: shopId,
                        namespace: "custom",
                        key: "cart_drawer_title",
                        type: "single_line_text_field",
                        value: cartDrawerTitle.trim() || "Cart",
                    },
                    {
                        ownerId: shopId,
                        namespace: "custom",
                        key: "free_shipping_threshold",
                        type: "number_integer",
                        value: String(freeShippingThresholdNum),
                    },
                    {
                        ownerId: shopId,
                        namespace: "custom",
                        key: "free_shipping_celebration_enabled",
                        type: "boolean",
                        value: freeShippingCelebrationEnabled ? "true" : "false",
                    },
                ],
            },
        }
    );
    const { data } = await response.json();
    const hasErrors = data?.metafieldsSet?.userErrors?.length > 0;
    const savedTitle = cartDrawerTitle.trim() || "Cart";
    return {
        ok: !hasErrors,
        checkoutButtonColor,
        cartDrawerTitle: savedTitle,
        freeShippingThreshold: freeShippingThresholdNum,
        freeShippingCelebrationEnabled,
    };
};

function selectedProductsToCart(products) {
    const items = products.map((p) => ({
        id: p.variantId,
        variant_id: p.variantId,
        key: String(p.variantId),
        title: p.title,
        product_title: p.title,
        variant_title: p.variantTitle === "Default Title" ? null : p.variantTitle,
        price: p.price,
        original_price: p.price,
        presentment_price: p.price / 100,
        discounted_price: p.price,
        line_price: p.price,
        original_line_price: p.price,
        final_price: p.price,
        final_line_price: p.price,
        quantity: 1,
        image: p.image,
        featured_image: { url: p.image, alt: p.title, width: 200, height: 200, aspect_ratio: 1 },
        url: `/products/${p.handle}`,
        handle: p.handle,
        vendor: "",
        sku: null,
        grams: 0,
        taxable: true,
        product_id: p.productId,
        product_has_only_default_variant: false,
        gift_card: false,
        requires_shipping: true,
        product_type: "",
        product_description: null,
        variant_options: [],
        options_with_values: [],
        properties: {},
        discounts: [],
        line_level_discount_allocations: [],
        line_level_total_discount: 0,
        total_discount: 0,
        quantity_rule: { min: 1, max: null, increment: 1 },
        has_components: false,
    }));

    const totalPrice = items.reduce((sum, item) => sum + item.price, 0);

    return {
        token: "preview",
        note: "",
        attributes: {},
        original_total_price: totalPrice,
        total_price: totalPrice,
        total_discount: 0,
        total_weight: 0,
        item_count: items.length,
        items,
        requires_shipping: true,
        currency: "USD",
        items_subtotal_price: totalPrice,
        cart_level_discount_applications: [],
        discount_codes: [],
    };
}

function parseGid(gid) {
    return Number(gid.split("/").pop());
}

function normalizeHex(value) {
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

function hexToHsbColor(hex) {
    return rgbToHsb(hexToRgb(hex));
}

export default function Customize() {
    const {
        shopId,
        checkoutButtonColor,
        cartDrawerTitle,
        freeShippingThreshold: initialFreeShippingThreshold,
        freeShippingCelebrationEnabled: initialFreeShippingCelebrationEnabled,
    } = useLoaderData();
    const fetcher = useFetcher();
    const shopify = useAppBridge();
    const initialHex = normalizeHex(checkoutButtonColor) || "#000000";
    const initialTitle = cartDrawerTitle?.trim() || "Cart";

    const [title, setTitle] = useState(initialTitle);
    const [selectedProducts, setSelectedProducts] = useState([]);
    const [savedTitle, setSavedTitle] = useState(initialTitle);
    const [savedHex, setSavedHex] = useState(initialHex);
    const [color, setColor] = useState(() => hexToHsbColor(initialHex));
    const [hexInput, setHexInput] = useState(initialHex.replace("#", ""));
    // Merchant-facing value is in major currency units; stored metafield is minor.
    const initialThresholdMajor = initialFreeShippingThreshold
        ? String(initialFreeShippingThreshold / 100)
        : "0";
    const [freeShippingThreshold, setFreeShippingThreshold] = useState(
        initialThresholdMajor,
    );
    const [savedFreeShippingThreshold, setSavedFreeShippingThreshold] = useState(
        initialThresholdMajor,
    );
    const [freeShippingCelebrationEnabled, setFreeShippingCelebrationEnabled] = useState(
        Boolean(initialFreeShippingCelebrationEnabled),
    );
    const [savedFreeShippingCelebrationEnabled, setSavedFreeShippingCelebrationEnabled] = useState(
        Boolean(initialFreeShippingCelebrationEnabled),
    );

    const handleColorPickerChange = useCallback((newColor) => {
        setColor(newColor);
        setHexInput(hsbToHex(newColor).replace("#", ""));
    }, []);

    const handleHexChange = useCallback((value) => {
        const raw = value.replace("#", "");
        setHexInput(raw);
        let expanded = raw;
        if (/^[0-9a-fA-F]{3}$/.test(raw)) {
            expanded = raw[0] + raw[0] + raw[1] + raw[1] + raw[2] + raw[2];
        }
        if (/^[0-9a-fA-F]{6}$/.test(expanded)) {
            const rgb = hexToRgb(`#${expanded}`);
            setColor(rgbToHsb(rgb));
        }
    }, []);

    const currentHex = hsbToHex(color).toLowerCase();
    const normalizedTitle = title.trim() || "Cart";
    const normalizedThresholdMajor = (() => {
        const n = parseFloat(String(freeShippingThreshold).replace(/,/g, ""));
        return Number.isFinite(n) && n > 0 ? String(n) : "0";
    })();
    const normalizedThresholdStr = normalizedThresholdMajor;
    const hasChanges =
        currentHex !== savedHex ||
        normalizedTitle !== savedTitle ||
        normalizedThresholdStr !== savedFreeShippingThreshold ||
        freeShippingCelebrationEnabled !== savedFreeShippingCelebrationEnabled;

    const handleSave = useCallback(() => {
        fetcher.submit(
            {
                shopId,
                checkoutButtonColor: currentHex,
                cartDrawerTitle: normalizedTitle,
                freeShippingThreshold: normalizedThresholdStr,
                freeShippingCelebrationEnabled: freeShippingCelebrationEnabled ? "true" : "false",
            },
            { method: "post" }
        );
    }, [
        fetcher,
        shopId,
        currentHex,
        normalizedTitle,
        normalizedThresholdStr,
        freeShippingCelebrationEnabled,
    ]);

    const handleDiscard = useCallback(() => {
        const resetColor = hexToHsbColor(savedHex);
        setColor(resetColor);
        setHexInput(savedHex.replace("#", ""));
        setTitle(savedTitle);
        setFreeShippingThreshold(savedFreeShippingThreshold);
        setFreeShippingCelebrationEnabled(savedFreeShippingCelebrationEnabled);
        shopify.saveBar.hide("customize-save-bar");
    }, [
        savedHex,
        savedTitle,
        savedFreeShippingThreshold,
        savedFreeShippingCelebrationEnabled,
        shopify,
    ]);

    useEffect(() => {
        if (fetcher.state === "idle" && fetcher.data?.ok) {
            setSavedHex(fetcher.data.checkoutButtonColor.toLowerCase());
            setSavedTitle(fetcher.data.cartDrawerTitle);
            setTitle(fetcher.data.cartDrawerTitle);
            const nextThresholdMinor = Number(fetcher.data.freeShippingThreshold ?? 0);
            const nextThresholdMajor = nextThresholdMinor > 0
                ? String(nextThresholdMinor / 100)
                : "0";
            setSavedFreeShippingThreshold(nextThresholdMajor);
            setFreeShippingThreshold(nextThresholdMajor);
            const nextCeleb = Boolean(fetcher.data.freeShippingCelebrationEnabled);
            setSavedFreeShippingCelebrationEnabled(nextCeleb);
            setFreeShippingCelebrationEnabled(nextCeleb);
            shopify.toast.show("Cart drawer settings saved");
        }
    }, [fetcher.state, fetcher.data, shopify]);

    useEffect(() => {
        if (fetcher.state !== "idle") return;
        if (hasChanges) {
            shopify.saveBar.show("customize-save-bar");
            return;
        }
        shopify.saveBar.hide("customize-save-bar");
    }, [fetcher.state, hasChanges, shopify]);
    const handlePickProducts = useCallback(async () => {
        const selected = await shopify.resourcePicker({ type: "product", multiple: true });
        if (!selected) return;

        const products = selected.flatMap((product) =>
            product.variants.map((variant) => ({
                productId: parseGid(product.id),
                variantId: parseGid(variant.id),
                title: product.title,
                variantTitle: variant.title,
                handle: product.handle,
                price: Math.round(parseFloat(variant.price) * 100),
                image: variant.image?.originalSrc || product.images?.[0]?.originalSrc || "",
            }))
        );

        setSelectedProducts(products);
    }, [shopify]);

    const handleRemoveProduct = useCallback((variantId) => {
        setSelectedProducts((prev) => prev.filter((p) => p.variantId !== variantId));
    }, []);

    const cart = selectedProducts.length > 0 ? selectedProductsToCart(selectedProducts) : null;

    return (
        <Page fullWidth>
            <TitleBar title="Customize Cart Drawer" />
            <SaveBar id="customize-save-bar">
                <button
                    variant="primary"
                    loading={fetcher.state !== "idle" ? "" : false}
                    onClick={handleSave}
                />
                <button
                    onClick={handleDiscard}
                    disabled={fetcher.state !== "idle"}
                />
            </SaveBar>
            <Layout>
                <Layout.Section>
                    <Card>
                        <TextField
                            label="Cart Drawer Title"
                            value={title}
                            onChange={setTitle}
                            autoComplete="off"
                        />
                    </Card>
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
                        <BlockStack gap="300">
                            <InlineStack align="space-between" blockAlign="center" gap="400" wrap={false}>
                                <BlockStack gap="100">
                                    <Text as="span" variant="bodyMd" fontWeight="semibold">
                                        Free shipping celebration
                                    </Text>
                                    <Text as="span" variant="bodySm" tone="subdued">
                                        When on, shoppers see the animated celebration when their cart qualifies for free shipping. Storefront reads this from the theme after a full page load (or your fbDebug + localhost dev flow).
                                    </Text>
                                </BlockStack>
                                <Button
                                    pressed={freeShippingCelebrationEnabled}
                                    variant={freeShippingCelebrationEnabled ? "primary" : "secondary"}
                                    onClick={() =>
                                        setFreeShippingCelebrationEnabled((v) => !v)
                                    }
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
                    <Card>
                        <BlockStack gap="300">
                            <Text as="h2" variant="headingSm">Accent Color</Text>
                            <InlineStack gap="400" blockAlign="center">
                                <ColorPicker onChange={handleColorPickerChange} color={color} />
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
                                        onChange={handleHexChange}
                                        autoComplete="off"
                                        prefix="#"
                                        maxLength={7}
                                    />
                                </BlockStack>
                            </InlineStack>
                        </BlockStack>
                    </Card>
                    <Card>
                        <InlineStack align="space-between" blockAlign="center">
                            <Text as="h2" variant="headingSm">Preview Products</Text>
                            <Button onClick={handlePickProducts}>Select products</Button>
                        </InlineStack>
                        {selectedProducts.length > 0 && (
                            <ResourceList
                                items={selectedProducts}
                                renderItem={(product) => (
                                    <ResourceItem
                                        id={String(product.variantId)}
                                        media={<Thumbnail source={product.image || ""} alt={product.title} size="small" />}
                                        shortcutActions={[{ content: "Remove", onAction: () => handleRemoveProduct(product.variantId) }]}
                                    >
                                        <Text as="span" variant="bodyMd" fontWeight="semibold">{product.title}</Text>
                                        {product.variantTitle !== "Default Title" && (
                                            <Text as="p" variant="bodySm" tone="subdued">{product.variantTitle}</Text>
                                        )}
                                    </ResourceItem>
                                )}
                            />
                        )}
                    </Card>
                </Layout.Section>
                <Layout.Section variant="oneThird">
                    <CartDrawer
                        isOpen={true}
                        onClose={() => { }}
                        cart={cart}
                        error={null}
                        refetch={async () => { }}
                        title={title}
                        showOverlay={false}
                        preview
                        checkoutButtonColor={hsbToHex(color)}
                        freeShippingThresholdMinor={
                            parseInt(normalizedThresholdStr, 10) > 0
                                ? parseInt(normalizedThresholdStr, 10)
                                : undefined
                        }
                        freeShippingCelebrationEnabled={freeShippingCelebrationEnabled}
                    />
                </Layout.Section>
            </Layout>
        </Page>
    );
}
