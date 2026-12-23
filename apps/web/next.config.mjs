/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@lgbtq/shared", "@lgbtq/rag"],
  webpack(config) {
    config.resolve.extensionAlias = {
      ...config.resolve.extensionAlias,
      ".js": [".ts", ".tsx", ".js"]
    };

    return config;
  }
};

export default nextConfig;
