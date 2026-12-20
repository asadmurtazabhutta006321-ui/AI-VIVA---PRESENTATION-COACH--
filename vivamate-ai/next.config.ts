import path from "path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  serverExternalPackages: ["mammoth", "unpdf"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
