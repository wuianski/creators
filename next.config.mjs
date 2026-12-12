const mediaHostname = process.env.MEDIA_HOSTNAME;

/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  cacheLife: {
    cmsDev: { stale: 0, revalidate: 1, expire: 2 },
  },
  images: {
    remotePatterns: [
      ...(mediaHostname ? [{ protocol: "https", hostname: mediaHostname }] : []),
      { protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" },
    ],
  },
  // Nginx buffers proxied responses by default, which breaks streaming.
  async headers() {
    return [
      {
        source: "/:path*{/}?",
        headers: [{ key: "X-Accel-Buffering", value: "no" }],
      },
    ];
  },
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
