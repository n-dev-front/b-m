/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['bazarmap.s3.eu-central-1.amazonaws.com', 'picsum.photos'],
    remotePatterns: [
      { protocol: 'https', hostname: 'bazarmap.s3.eu-central-1.amazonaws.com' },
      { protocol: 'https', hostname: 'picsum.photos' },
    ],
  },
};
export default nextConfig;
