export default function sitemap() {
  const base = "https://getpitchpack.xyz";
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/terms`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${base}/privacy`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${base}/refund-policy`, changeFrequency: "monthly", priority: 0.3 },
  ];
}
