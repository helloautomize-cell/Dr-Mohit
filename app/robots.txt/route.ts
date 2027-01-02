// robots.txt, same format as the other practice sites: a credit line, every
// search engine, AI assistant and link-preview crawler named and welcomed,
// and pointers to the sitemap and the LLM guides. Indexing stays gated on
// SITE_INDEXABLE until the hospital approves launch.

// Search + AI/LLM crawlers explicitly welcomed in production.
const BOTS = [
  "Googlebot",
  "Googlebot-Image",
  "Googlebot-Video",
  "Googlebot-News",
  "GoogleOther",
  "Google-CloudVertexBot",
  "Google-Extended",
  "Bingbot",
  "Slurp",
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

// /*?_rsc= : Next.js page-data payloads fetched when links prefetch; not pages, they only use up crawl.
const DISALLOW = ['/api/', '/thank-you/', '/*?_rsc='];

export const dynamic = 'force-static';

export function GET() {
  const indexable = process.env.SITE_INDEXABLE === 'true';
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.guptahospitalbathinda.com').replace(/\/$/, '');
  const lines: string[] = [
    '# Gupta Hospital, Bathinda: orthopaedics, eye care, mental health and de-addiction',
    '# Website powered by Automize Media Labs - https://www.automizemedialabs.com/',
    '',
    ...(indexable
      ? [
          'User-agent: *',
          'Allow: /',
          ...DISALLOW.map((p) => `Disallow: ${p}`),
          '',
          ...BOTS.flatMap((b) => [`User-agent: ${b}`, 'Allow: /', ...DISALLOW.map((p) => `Disallow: ${p}`), '']),
        ]
      : ['User-agent: *', 'Disallow: /', '']),
    `Sitemap: ${base}/sitemap.xml`,
    `# LLM guide: ${base}/llms.txt`,
    `# Full content (English and Punjabi): ${base}/llms-full.txt`,
    `# Markdown mirrors: ${base}/md/en/index.md and ${base}/md/pa/index.md`,
    '',
  ];
  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
