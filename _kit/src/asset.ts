/** Prefix a path from /public with the site's base path (the sites are published under /<repo>/<slug>/). */
export const asset = (p: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}${p.startsWith('/') ? p : `/${p}`}`;
