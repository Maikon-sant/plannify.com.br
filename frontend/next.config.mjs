/** @type {import('next').NextConfig} */
const backend =
  process.env.BACKEND_URL?.trim().replace(/\/$/, "") ||
  process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/$/, "") ||
  "http://127.0.0.1:8001";

const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${backend}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
