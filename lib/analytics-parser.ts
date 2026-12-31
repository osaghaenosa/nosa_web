import type { DeviceType } from "@/lib/storage";

export interface ParsedDeviceInfo {
  device: string;
  deviceType: DeviceType;
  browser: string;
  os: string;
}

export function parseUserAgent(ua: string): ParsedDeviceInfo {
  const s = ua || "";
  const lower = s.toLowerCase();

  const isBot =
    /bot|crawl|spider|slurp|googlebot|bingbot|yandex|duckduckbot|facebookexternalhit|twitterbot|whatsapp|curl|wget|headless/i.test(
      s
    );

  // OS detection
  let os = "Unknown OS";
  if (/iphone/i.test(s)) os = "iOS (iPhone)";
  else if (/ipad/i.test(s)) os = "iPadOS";
  else if (/android/i.test(s)) {
    const match = s.match(/Android\s([\d.]+)/i);
    os = match ? `Android ${match[1]}` : "Android";
  } else if (/windows nt 10\.0/i.test(s)) os = "Windows 10/11";
  else if (/windows/i.test(s)) os = "Windows";
  else if (/mac os x/i.test(s)) os = "macOS";
  else if (/cros/i.test(s)) os = "ChromeOS";
  else if (/linux/i.test(s)) os = "Linux";

  // Browser detection
  let browser = "Unknown Browser";
  if (/edg\//i.test(s)) browser = "Microsoft Edge";
  else if (/opr\//i.test(s) || /opera/i.test(s)) browser = "Opera";
  else if (/samsungbrowser/i.test(s)) browser = "Samsung Internet";
  else if (/chrome|crios/i.test(s) && !/edg/i.test(s)) browser = "Chrome";
  else if (/firefox|fxios/i.test(s)) browser = "Firefox";
  else if (/safari/i.test(s) && !/chrome|crios/i.test(s)) browser = "Safari";

  // Device Type & Label
  let deviceType: DeviceType = "Desktop";
  let device = `${os} · ${browser}`;

  if (isBot) {
    deviceType = "Bot";
    device = `Automated / Bot (${browser !== "Unknown Browser" ? browser : "Crawler"})`;
  } else if (/ipad|tablet|playbook|silk/i.test(s) || (/android/i.test(s) && !/mobile/i.test(s))) {
    deviceType = "Tablet";
    device = /ipad/i.test(s) ? `Apple iPad (${browser})` : `Android Tablet (${browser})`;
  } else if (/mobile|iphone|ipod|blackberry|iemobile|opera mini|android.*mobile/i.test(lower)) {
    deviceType = "Mobile";
    if (/iphone/i.test(s)) device = `Apple iPhone (${browser})`;
    else if (/android/i.test(s)) {
      const modelMatch = s.match(/;\s*([^;)]+)\sBuild\//i);
      device = modelMatch
        ? `${modelMatch[1].trim()} (${browser})`
        : `Android Phone (${browser})`;
    } else {
      device = `Mobile Device (${browser})`;
    }
  } else {
    deviceType = "Desktop";
    if (/mac os x/i.test(s)) device = `Mac Desktop (${browser})`;
    else if (/windows/i.test(s)) device = `Windows PC (${browser})`;
    else if (/linux/i.test(s)) device = `Linux Desktop (${browser})`;
  }

  return { device, deviceType, browser, os };
}

export function extractClientIp(headers: Headers): string {
  const candidates = [
    headers.get("cf-connecting-ip"),
    headers.get("x-real-ip"),
    headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
    headers.get("x-client-ip"),
  ];
  for (const ip of candidates) {
    if (ip) return ip;
  }
  return "127.0.0.1";
}

export function extractGeo(headers: Headers, ip: string): {
  country: string;
  city?: string;
  region?: string;
} {
  const countryHeader =
    headers.get("x-vercel-ip-country") ||
    headers.get("cf-ipcountry") ||
    headers.get("x-country-code") ||
    headers.get("x-geo-country");

  const city = headers.get("x-vercel-ip-city") || undefined;
  const region = headers.get("x-vercel-ip-country-region") || undefined;

  if (countryHeader && countryHeader !== "XX") {
    return { country: countryHeader, city, region };
  }

  if (
    ip === "127.0.0.1" ||
    ip === "::1" ||
    ip === "::ffff:127.0.0.1" ||
    ip.startsWith("192.168.") ||
    ip.startsWith("10.")
  ) {
    return { country: "Localhost (DEV)", city: "Local", region: undefined };
  }

  return { country: "Unknown", city, region };
}
