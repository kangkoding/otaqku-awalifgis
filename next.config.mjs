/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // puppeteer and chartjs-node-canvas have native deps and must NOT be
    // bundled by Next.js — keep them external on the server.
    serverComponentsExternalPackages: [
      "puppeteer",
      "puppeteer-core",
      "chartjs-node-canvas",
      "canvas",
    ],
  },
};

export default nextConfig;
