import {SanityLive} from "@/sanity/lib/live";
import {draftMode} from "next/headers";
import DisableDraft from "@/components/common/disableDraft";
import CustomVisualEditing from "@/components/common/CustomVisualEditing";
import {Analytics} from "@/components/common/analytics";
import {Cookiebot} from "@/components/common/cookiebot";

export default async function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const {isEnabled: isDraftMode} = await draftMode();

  return (
    <main>
      {children}
      <SanityLive />
      <Analytics />
      <Cookiebot />
      {isDraftMode ? (
        <>
          <CustomVisualEditing />
          <DisableDraft />
        </>
      ) : null}
    </main>
  );
}
