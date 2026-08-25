import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Tauri requires static export — frontendDist points to ../out
  output: "export",
  // Trailing slash ensures correct asset resolution in Tauri WebView
  trailingSlash: true,
  // Next.js Image Optimization is not available in static export
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
