/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // Produces a minimal, self-contained server bundle (node_modules trimmed to
  // only what's actually used) — this is what Dockerfile's runner stage copies.
  output: "standalone",

  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "**.googleusercontent.com" },
    ],
    formats: ["image/avif", "image/webp"],
    // Matches the actual sizes used across the app's grids/cards (see
    // components using `sizes=` — RestaurantCard, FoodCard, etc.) instead of
    // the default list, so Next.js doesn't generate unused image variants.
    deviceSizes: [360, 480, 640, 768, 1024, 1280, 1536],
    imageSizes: [56, 64, 96, 112, 128, 256],
  },

  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },

  compress: true,
  poweredByHeader: false,

  async headers() {
    return [
      {
        // Applies to every route — baseline security headers beyond what
        // Vercel/most hosts already set, so the same protections hold under
        // Docker/self-hosted deployments too.
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
        ],
      },
      {
        // Next.js's own hashed static assets are safe to cache forever — the
        // filename changes whenever the content does.
        source: "/_next/static/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
