import withSerwistInit from "@serwist/next";

// PWA: service worker hanya dibuat saat build produksi. Di mode dev
// Serwist dimatikan supaya cache tidak menyembunyikan perubahan hot reload.
const withSerwist = withSerwistInit({
    swSrc: "app/sw.ts",
    swDest: "public/sw.js",
    disable: process.env.NODE_ENV === "development",
});

const supabaseHostname = (() => {
    try {
        return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").hostname || null;
    } catch {
        return null;
    }
})();

// Header keamanan dasar untuk semua respons. CSP sengaja belum dipasang:
// Next.js menyuntikkan skrip inline dan aplikasi memakai Supabase serta
// Google OAuth, jadi CSP ketat butuh nonce lewat middleware tersendiri.
const securityHeaders = [
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
    { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
    { key: "X-DNS-Prefetch-Control", value: "on" },
];

const nextConfig = {
    distDir: process.env.NEXT_DIST_DIR || ".next",
    poweredByHeader: false,
    async headers() {
        return [{ source: "/(.*)", headers: securityHeaders }];
    },
    eslint: {
        ignoreDuringBuilds: true,
    },
    experimental: {
        optimizePackageImports: [
            "framer-motion",
            "lucide-react",
            "recharts",
            "embla-carousel-react",
            "lenis",
            "@radix-ui/react-avatar",
            "@radix-ui/react-checkbox",
            "@radix-ui/react-dialog",
            "@radix-ui/react-dropdown-menu",
            "@radix-ui/react-label",
            "@radix-ui/react-popover",
            "@radix-ui/react-select",
            "@radix-ui/react-toast",
            "react-hook-form",
            "zod",
            "clsx",
            "class-variance-authority",
            "tailwind-merge",
        ],
    },
    images: {
        formats: ["image/avif", "image/webp"],
        minimumCacheTTL: 604800,
        remotePatterns: [
            {
                protocol: "https",
                hostname: "images.pexels.com",
            },
            ...(supabaseHostname
                ? [{ protocol: "https", hostname: supabaseHostname }]
                : []),
        ],
    },
};

export default withSerwist(nextConfig);
