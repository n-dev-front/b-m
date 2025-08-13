// next.config.mjs
const nextConfig = {
  images: {
    deviceSizes: [360, 414, 640, 768, 1024, 1280, 1536], // под твои брейкпоинты
    imageSizes: [16, 24, 32, 48, 64, 96, 128],           // иконки/аватарки
    remotePatterns: [
      { protocol: 'https', hostname: 'bazarmap.s3.eu-central-1.amazonaws.com' },
      { protocol: 'https', hostname: 'picsum.photos' },
      { protocol: 'https', hostname: 'i.pinimg.com' },
      { protocol: 'https', hostname: 'www.instagram.com' },
      { protocol: 'https', hostname: 'instagram.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'media.sssinstagram.com' },
      { protocol: 'https', hostname: '*.fbcdn.net' },
    ],
  },
};
export default nextConfig;
