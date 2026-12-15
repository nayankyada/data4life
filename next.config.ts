import type {NextConfig} from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  // proxy.ts handles trailing slashes itself, so an old URL like /en/about-us/
  // is a single 301 to its new page instead of a 308 followed by a 301.
  skipTrailingSlashRedirect: true,
};

// Picks up ./i18n/request.ts
const withNextIntl = createNextIntlPlugin();

export default withNextIntl(nextConfig);
