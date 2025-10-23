import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    domains: [
      "www.nasa.gov",
      "apod.nasa.gov",
      "upload.wikimedia.org",
      "images.unsplash.com", // ✅ allow Unsplash
    ],
  },
};

export default nextConfig;


module.exports = nextConfig;
