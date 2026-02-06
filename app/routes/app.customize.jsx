import { Page } from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }) => {
  await authenticate.admin(request);
  return null;
};

export default function Customize() {
  return (
    <Page>
      <TitleBar title="Customize Cart Drawer" />
      <p>Cart drawer customization options coming soon.</p>
    </Page>
  );
}
