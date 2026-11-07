import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Keep the optimizer's width matrix small. Product Blob images bypass it.
    deviceSizes: [360, 640, 960, 1280, 1600],
    imageSizes: [44, 80, 112, 320],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "placehold.co",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
  },
};

export default nextConfig;
