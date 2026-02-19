/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "a.espncdn.com" },
      { protocol: "https", hostname: "i.turner.ncaa.com" },
      { protocol: "https", hostname: "www.ncaa.com" },
    ],
  },
};

module.exports = nextConfig;
