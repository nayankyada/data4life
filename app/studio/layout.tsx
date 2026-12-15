// Root layout for the embedded Studio. Kept separate from the site's [locale] root layout
// so the Studio doesn't load site CSS, analytics or the cookie banner.
export {metadata, viewport} from "next-sanity/studio";

export default function StudioLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body style={{margin: 0}}>{children}</body>
    </html>
  );
}
