import SongList from "./components/SongList";
import SongInput from "./components/SongInput";
import { Page, BlockStack, Button } from '@shopify/polaris';
import { useLoaderData, useFetcher } from '@remix-run/react';
import { useState } from 'react';
import { authenticate } from '../shopify.server';


/* ---------------- Loader: fetch shop id + name ---------------- */
export const loader = async ({ request }) => {
    const { admin } = await authenticate.admin(request);

    const response = await admin.graphql(`
      query {
        shop {
          id
          name
          metafield(namespace: "custom", key: "greeting") {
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
    const song = formData.get("song");
    const response = await admin.graphql(`
      mutation {
        metafieldsSet(metafields: [
          {
            ownerId: "${shopId}",
            namespace: "custom",
            key: "greeting",
            type: "single_line_text_field",
            value: "${song}"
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
    const [song, setSong] = useState(metafield.value);
    console.log('song', song)
    return <Page title="Sound Library">
        <BlockStack gap="300">
            <fetcher.Form
                data-save-bar
                method="post"
            >
                <input type="hidden" name="shopId" value={shopId} />
                <SongInput value={song} onChange={(value) => setSong(value)} name="song" />

                <Button submit loading={fetcher.state !== "idle"}>
                    Write metafield on store
                </Button>

            </fetcher.Form>

            <SongList onSelect={(value) => setSong(value)} />
        </BlockStack>
    </Page>;
}


// https://www.soundjay.com/buttons/button-17.mp3