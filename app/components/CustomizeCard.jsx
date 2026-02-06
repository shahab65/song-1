import { Card, Text, BlockStack, Button } from "@shopify/polaris";
import { useNavigate } from "@remix-run/react";
import { PATHS } from "../constants/paths";

export function CustomizeCard() {
  const navigate = useNavigate();

  return (
    <Card>
      <BlockStack gap="300">
        <Text as="h2" variant="headingMd">
          Cart Drawer Customization
        </Text>
        <Text as="p" variant="bodyMd" tone="subdued">
          Personalize the look and feel of your cart drawer to match your store's branding.
        </Text>
        <Button onClick={() => navigate(PATHS.CUSTOMIZE)}>
          Customize Cart Drawer
        </Button>
      </BlockStack>
    </Card>
  );
}
