export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // API routes, share-link proposals (payload in URL hash) and the
      // post-checkout page are not indexable content.
      disallow: ["/api/", "/proposal", "/checkout/"],
    },
    sitemap: "https://getpitchpack.xyz/sitemap.xml",
  };
}
