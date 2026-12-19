export type LinkPreview = {
  imageUrl: string | null;
  title: string | null;
};

function decodeHtml(value: string) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function normalizeImageUrl(value: string | null, baseUrl: string) {
  if (!value) return null;
  try {
    return new URL(value, baseUrl).toString();
  } catch {
    return null;
  }
}

function toProxyUrl(imageUrl: string) {
  return `/api/image?url=${encodeURIComponent(imageUrl)}`;
}

function translateProxyUrl(url: string) {
  try {
    const parsed = new URL(url);
    if (!["http:", "https:"].includes(parsed.protocol) || parsed.port) return null;
    const host = parsed.hostname
      .split(".")
      .map((part) => part.replace(/-/g, "--"))
      .join("-");
    const proxy = new URL(`https://${host}.translate.goog${parsed.pathname}`);
    const translateParams = new URLSearchParams({
      _x_tr_sl: "auto",
      _x_tr_tl: "pt",
      _x_tr_hl: "pt-BR",
    });
    parsed.searchParams.forEach((value, key) => translateParams.set(key, value));
    proxy.search = translateParams.toString();
    return proxy.toString();
  } catch {
    return null;
  }
}

function extractMeta(html: string, property: string) {
  const escaped = property.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const patterns = [
    new RegExp(`<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']+)["']`, "i"),
    new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${escaped}["']`, "i"),
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) return decodeHtml(match[1]);
  }
  return null;
}

async function fetchHtml(url: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7",
      },
    });
    if (!response.ok) return null;
    return {
      html: (await response.text()).slice(0, 300_000),
      finalUrl: response.url || url,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

function parsePreview(html: string, finalUrl: string): LinkPreview {
  const rawImage =
    extractMeta(html, "og:image") ||
    extractMeta(html, "twitter:image") ||
    extractMeta(html, "twitter:image:src") ||
    extractMeta(html, "image");
  const title = extractMeta(html, "og:title") || extractMeta(html, "twitter:title");
  const imageUrl = normalizeImageUrl(rawImage, finalUrl);
  return { imageUrl: imageUrl ? toProxyUrl(imageUrl) : null, title };
}

export async function getLinkPreview(url: string): Promise<LinkPreview> {
  try {
    const parsed = new URL(url);
    if (!["http:", "https:"].includes(parsed.protocol)) return { imageUrl: null, title: null };

    const direct = await fetchHtml(url);
    if (direct) {
      const preview = parsePreview(direct.html, direct.finalUrl);
      if (preview.imageUrl) return preview;
    }

    const translatedUrl = translateProxyUrl(url);
    if (!translatedUrl || translatedUrl === url) return { imageUrl: null, title: null };

    const translated = await fetchHtml(translatedUrl);
    if (!translated) return { imageUrl: null, title: null };

    const preview = parsePreview(translated.html, translated.finalUrl);
    if (preview.imageUrl) return preview;

    const favicon = `${parsed.origin}/favicon.ico`;
    return { imageUrl: toProxyUrl(favicon), title: preview.title };
  } catch {
    return { imageUrl: null, title: null };
  }
}
