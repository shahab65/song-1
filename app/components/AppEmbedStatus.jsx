import {
  Text,
  Card,
  BlockStack,
  Banner,
  Spinner,
  InlineStack,
} from "@shopify/polaris";
import { useAppBridge } from "@shopify/app-bridge-react";
import { useCartDrawerStatus } from "../hooks";

export function AppEmbedStatus() {
  const app = useAppBridge();
  const { status } = useCartDrawerStatus(app);

  const handleActivateEmbed = () => {
    const shop = app.config.shop.replace(".myshopify.com", "");
    const apiKey = app.config.apiKey;
    const embedId = encodeURIComponent(`${apiKey}/cart-drawer`);
    const url = `https://admin.shopify.com/store/${shop}/themes/current/editor?context=apps&activateAppId=${embedId}`;
    window.open(url, "_blank");
  };

  return (
    <Card>
      <BlockStack gap="400">
        <Text variant="headingMd" as="h2">App Embed Status</Text>

        {status.loading ? (
          <InlineStack gap="200" blockAlign="center">
            <Spinner size="small" />
            <Text as="span" tone="subdued">Checking app embed status...</Text>
          </InlineStack>
        ) : status.active ? (
          <Banner tone="success" title="App embed is active">
            <Text as="span">App embed is active and working correctly.</Text>
          </Banner>
        ) : (
          <Banner
            title="App embed not activated"
            tone="warning"
            action={{
              content: "Activate in theme editor",
              onAction: handleActivateEmbed,
            }}
          >
            <Text as="p">
              To use this app's features on your storefront, you need to enable the app embed in your theme settings.
            </Text>
          </Banner>
        )}
      </BlockStack>
    </Card>
  );
}
