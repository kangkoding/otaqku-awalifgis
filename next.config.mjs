/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: [
      "puppeteer",
      "puppeteer-core",
      "chartjs-node-canvas",
      "canvas",
    ],
  },
};

export default nextConfig;
