import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // The Prisma adapter uses the Node "pg" driver; keep it out of the bundle.
  serverExternalPackages: ["pg"],
  turbopack: {
    rules: {
      // Tailwind CSS v4
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
