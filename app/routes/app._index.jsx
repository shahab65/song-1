import { Page, Layout } from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";
import { authenticate } from "../shopify.server";
import { AppEmbedStatus } from "../components/AppEmbedStatus";
import { CustomizeCard } from "../components/CustomizeCard";

export const loader = async ({ request }) => {
  await authenticate.admin(request);
  return null;
};

export default function Index() {
  return (
    <Page>
      <TitleBar title="App Settings" />
      <Layout>
        <Layout.Section>
          <AppEmbedStatus />
        </Layout.Section>
        <Layout.Section>
          <CustomizeCard />
        </Layout.Section>
      </Layout>
    </Page>
  );
}
