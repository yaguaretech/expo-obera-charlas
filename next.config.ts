import type { NextConfig } from "next";

// Exportación estática: la demo se puede subir a cualquier hosting sin servidor.
// En GitHub Pages el sitio vive en una subcarpeta (/<repo>/): el workflow pasa BASE_PATH.
const basePath = process.env.BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
