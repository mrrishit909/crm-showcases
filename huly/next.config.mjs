// Static export for GitHub Pages: published under /crm-showcases/huly/. For local preview run with SHOWCASE_BASE_PATH= (empty).
const base = process.env.SHOWCASE_BASE_PATH ?? '/crm-showcases/huly';
/** @type {import('next').NextConfig} */
export default {
  output: 'export',
  trailingSlash: true,
  basePath: base || undefined,
  assetPrefix: base || undefined,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ['@showcase/kit'],
  env: { NEXT_PUBLIC_BASE_PATH: base },
};
