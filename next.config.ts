import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

// domínios que o Google Ads (conversão e remarketing) usa quando ligado pelo Tag Manager
const googleAds = [
  "https://www.google.com",
  "https://www.google.com.br",
  "https://www.googleadservices.com",
  "https://googleads.g.doubleclick.net",
  "https://ad.doubleclick.net",
  "https://pagead2.googlesyndication.com",
].join(" ");

// CSP estática (o site é 100% estático, então nada de nonce, que forçaria renderização dinâmica).
// 'unsafe-inline' é necessário para os scripts e estilos que o próprio Next injeta no HTML.
const csp = [
  "default-src 'self'",
  // googletagmanager e google-analytics: Google Tag Manager. Outra ferramenta ligada pelo GTM precisa entrar aqui.
  `script-src 'self' 'unsafe-inline' https://www.googletagmanager.com ${googleAds}${isProd ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.googletagmanager.com https://*.google-analytics.com " + googleAds,
  "font-src 'self'",
  "media-src 'self'",
  "connect-src 'self' https://*.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com " + googleAds,
  "frame-src https://www.google.com https://www.googletagmanager.com https://td.doubleclick.net",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isProd ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
];

const nextConfig: NextConfig = {
  // acesso ao dev server pela rede local (celular, outro computador)
  allowedDevOrigins: ["192.168.18.15"],
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 640, 768, 1024, 1280, 1536, 1920],
    // as fotos do site mudam raramente: o otimizador guarda cada variante por 30 dias
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        // fotos, logos e vídeos de public/: um dia no navegador, uma semana servindo versão velha enquanto revalida
        source: "/:folder(img|videos)/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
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
