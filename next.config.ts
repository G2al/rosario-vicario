import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Permette di aprire il server di sviluppo dal telefono sulla stessa rete Wi-Fi.
  allowedDevOrigins: ["192.168.1.16", "192.168.1.8"],
  // Le foto caricate dal pannello (prima + dopo dal telefono) superano il limite di 1 MB.
  experimental: {
    serverActions: { bodySizeLimit: "40mb" },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 85],
  },
};

export default nextConfig;
