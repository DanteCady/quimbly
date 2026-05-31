import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  serverExternalPackages: [
    "better-auth",
    "@better-auth/core",
    "@better-auth/kysely-adapter",
    "@better-auth/stripe",
    "@better-auth/passkey",
    "@better-auth/api-key",
    "kysely",
    "pg",
  ],
};

export default nextConfig;
