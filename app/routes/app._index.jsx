import {
  Page,
  Layout,
  Text,
  Card,
  BlockStack,
  Banner,
  Spinner,
  InlineStack,
  Icon,
} from "@shopify/polaris";
import { CheckCircleIcon } from "@shopify/polaris-icons";
import { TitleBar, useAppBridge } from "@shopify/app-bridge-react";
import { authenticate } from "../shopify.server";
import { useCartDrawerStatus } from '../hooks';

export const loader = async ({ request }) => {
  await authenticate.admin(request);
  return null;
};

export default function Index() {
  const app = useAppBridge();
  const { status } = useCartDrawerStatus(app);

  const handleActivateEmbed = () => {
    app.open({ url: "shopify://admin/themes/current/editor?context=apps" });
  };

  return (
    <Page>
      <TitleBar title="App Settings" />
      <Layout>
        <Layout.Section>
          <Card>
            <BlockStack gap="400">
              <Text variant="headingMd" as="h2">App Embed Status</Text>

              {status.loading ? (
                <InlineStack gap="200" blockAlign="center">
                  <Spinner size="small" />
                  <Text as="span" tone="subdued">Checking app embed status...</Text>
                </InlineStack>
              ) : status.active ? (
                <Banner tone="success" title="App embed is active"
                >
                  <InlineStack gap="200" blockAlign="center">
                    <Text as="span">App embed is active and working correctly.</Text>
                  </InlineStack>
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
        </Layout.Section>
      </Layout>
    </Page>
  );
}
