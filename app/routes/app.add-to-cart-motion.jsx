import { Page, BlockStack, Button, Layout, InlineGrid, Card, Box, Text, InlineStack } from '@shopify/polaris';
import { useLoaderData, useFetcher } from '@remix-run/react';
import { useState, useEffect } from 'react';
import { authenticate } from '../shopify.server';

import { SaveBar, useAppBridge } from '@shopify/app-bridge-react';

/* ---------------- Loader: fetch shop id + name ---------------- */
export const loader = async ({ request }) => {
  const { admin } = await authenticate.admin(request);

  const response = await admin.graphql(`
      query {
        shop {
          id
          name
          metafield(namespace: "custom", key: "motion_emoji") {
        id
        namespace
        key
        value
        type
      }
        }
      }
    `);

  const { data } = await response.json();

  return {
    shopId: data.shop.id,
    shopName: data.shop.name,
    metafield: data.shop.metafield
  };
};

/* ---------------- Action: write metafield on the shop ---------------- */
export const action = async ({ request }) => {
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();
  const shopId = formData.get("shopId");
  const selectedEmoji = formData.get("selectedEmoji");
  const response = await admin.graphql(`
      mutation {
        metafieldsSet(metafields: [
          {
            ownerId: "${shopId}",
            namespace: "custom",
            key: "motion_emoji",
            type: "single_line_text_field",
            value: "${selectedEmoji}"
          }
        ]) {
          userErrors {
            field
            message
          }
        }
      }
    `);

  const data = await response.json();
  console.log("metafieldsSet result:", JSON.stringify(data, null, 2));

  return null;
};

export default function Songs() {
  const { shopId, shopName, metafield } = useLoaderData();
  const fetcher = useFetcher();
  const shopify = useAppBridge();

  const [selectedEmoji, setSelectedEmoji] = useState(metafield?.value || null);

  const emojis = [
    { id: 'plane', symbol: '✈️', label: 'Airplane' },
    { id: 'rocket', symbol: '🚀', label: 'Rocket' },
    { id: 'globe', symbol: '🌍', label: 'Globe' },
    { id: 'diamond', symbol: '💎', label: 'Diamond' },
  ];

  const handleSelect = (id) => {
    setSelectedEmoji(id);
  };
  const handleSave = () => {
    console.log('Saving');
    fetcher.submit({ selectedEmoji: selectedEmoji, shopId }, { method: "post" });
  };

  const handleDiscard = () => {
    console.log('Discarding');
    shopify.saveBar.hide('my-save-bar');
  };


  useEffect(() => {
    if (fetcher.state === "idle" && fetcher.data !== undefined) {
      shopify.toast.show('Song saved');
    }
  }, [fetcher.state, shopify, fetcher.data]);

  useEffect(() => {
    if (fetcher.state === "idle") {
      shopify.saveBar.hide('my-save-bar');
    }
    if (selectedEmoji !== metafield?.value) {
      shopify.saveBar.show('my-save-bar');
    }
    if (selectedEmoji === metafield?.value) {
      shopify.saveBar.hide('my-save-bar');
    }
  }, [fetcher.state, shopify, selectedEmoji, metafield?.value, fetcher.data]);

  console.log('selectedEmoji', selectedEmoji)
  return <Page title="Sound Library">

    <SaveBar id="my-save-bar">
      <button variant="primary" loading={fetcher.state !== "idle" ? "" : false} onClick={handleSave}></button>
      <button onClick={handleDiscard} disabled={fetcher.state !== "idle"}></button>
    </SaveBar>
    <BlockStack gap="300">
      <Layout>
        <Layout.Section>
          <Box paddingBlock="400" textAlign="center">
            <Text variant="headingLg" as="h2">
              Pick your favorite ✨
            </Text>
            <Text as="p" tone="subdued">
              Choose an emoji that represents your store’s vibe
            </Text>
          </Box>

          <InlineGrid columns={{ xs: 1, sm: 2, md: 4 }} gap="400" align="center">
            {emojis.map((emoji) => {
              const isSelected = selectedEmoji === emoji.id;
              return (
                <Card
                  key={emoji.id}
                  sectioned
                  background={isSelected ? 'bg-surface-active' : 'bg-surface'}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.transform = 'scale(1.04)')
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.transform = 'scale(1)')
                  }
                  style={{
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease-in-out',
                    border:
                      isSelected
                        ? '2px solid var(--p-color-border-success)'
                        : '1px solid var(--p-color-border-subdued)',
                    boxShadow: isSelected
                      ? '0 4px 12px rgba(64, 153, 255, 0.3)'
                      : '0 2px 6px rgba(0,0,0,0.05)',
                  }}
                >
                  <Box paddingBlock="300">
                    <Text variant="heading2xl" as="h1">
                      {emoji.symbol}
                    </Text>
                    <Text as="p" fontWeight="medium">
                      {emoji.label}
                    </Text>
                  </Box>

                  <InlineStack align="center" blockAlign="center">
                    <Button
                      variant={isSelected ? 'primary' : 'secondary'}
                      onClick={() => handleSelect(emoji.id)}
                    >
                      {isSelected ? 'Selected' : 'Select'}
                    </Button>
                  </InlineStack>
                </Card>
              );
            })}
          </InlineGrid>
        </Layout.Section>
      </Layout>
    </BlockStack>
  </Page>;
}


// https://www.soundjay.com/buttons/button-17.mp3