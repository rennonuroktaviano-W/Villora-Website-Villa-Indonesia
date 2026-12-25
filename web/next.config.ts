import type { NextConfig } from "next";

const config: NextConfig = {
  turbopack: { root: __dirname },
  images: { loader: "custom", loaderFile: "./src/lib/photo-loader.ts" },
};

export default config;
