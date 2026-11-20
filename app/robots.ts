import type { MetadataRoute } from 'next';

// Indexing is gated on SITE_INDEXABLE. When live, search engines, AI
// assistants and link-preview crawlers are all explicitly welcome.
const AI_BOTS = [
  "Googlebot",
  "Googlebot-Image",
  "Googlebot-Video",
  "Google-Extended",
  "Bingbot",
  "Applebot",
  "Applebot-Extended",
  "DuckDuckBot",
  "DuckAssistBot",
  "YandexBot",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "anthropic-ai",
  "PerplexityBot",
  "Perplexity-User",
  "Meta-ExternalAgent",
  "Meta-ExternalFetcher",
  "Amazonbot",
  "MistralAI-User",
  "cohere-ai",
  "YouBot",
  "CCBot",
  "DiffBot",
  "Bytespider",
  "facebookexternalhit",
  "WhatsApp",
  "LinkedInBot",
  "Twitterbot",
];

export default function robots(): MetadataRoute.Robots {
  const indexable = process.env.SITE_INDEXABLE === 'true';
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://guptahospitalbathinda.com';
  if (!indexable) {
    return { rules: { userAgent: '*', disallow: '/' } };
  }
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/api/'] },
      { userAgent: AI_BOTS, allow: '/', disallow: ['/api/'] },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
