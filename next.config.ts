import type { NextConfig } from "next";

// Mesma configuração do frontend-csds (modelo dos professores) +
// output "standalone", que gera um servidor enxuto para a imagem Docker.
const nextConfig: NextConfig = {
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
