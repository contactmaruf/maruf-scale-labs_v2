export function extractGtmId(raw: string): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';

  const exact = trimmed.match(/^GTM-[A-Z0-9]{4,14}$/i);
  if (exact) return exact[0].toUpperCase();

  const fromUrl = trimmed.match(/googletagmanager\.com\/(?:gtm\.js|ns\.html)\?[^"'\s]*?\bid=(GTM-[A-Z0-9]{4,14})/i);
  if (fromUrl?.[1]) return fromUrl[1].toUpperCase();

  const generic = trimmed.match(/\b(GTM-[A-Z0-9]{4,14})\b/i);
  return generic?.[1] ? generic[1].toUpperCase() : '';
}

export function extractGa4Id(raw: string): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';

  const exact = trimmed.match(/^G-[A-Z0-9]{4,16}$/i);
  if (exact) return exact[0].toUpperCase();

  const fromGtagUrl = trimmed.match(/googletagmanager\.com\/gtag\/js\?[^"'\s]*?\bid=(G-[A-Z0-9]{4,16})/i);
  if (fromGtagUrl?.[1]) return fromGtagUrl[1].toUpperCase();

  const fromGtagConfig = trimmed.match(/gtag\(\s*['"]config['"]\s*,\s*['"](G-[A-Z0-9]{4,16})['"]/i);
  if (fromGtagConfig?.[1]) return fromGtagConfig[1].toUpperCase();

  const generic = trimmed.match(/\b(G-[A-Z0-9]{4,16})\b/i);
  return generic?.[1] ? generic[1].toUpperCase() : '';
}

export function extractMetaPixelId(raw: string): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';

  const exact = trimmed.match(/^\d{6,20}$/);
  if (exact) return exact[0];

  const fromFbq = trimmed.match(/fbq\(\s*['"]init['"]\s*,\s*['"]?(\d{6,20})['"]?\s*\)/i);
  if (fromFbq?.[1]) return fromFbq[1];

  const fromNoScript = trimmed.match(/facebook\.com\/tr\?[^"'\s]*?\bid=(\d{6,20})/i);
  if (fromNoScript?.[1]) return fromNoScript[1];

  const fallback = trimmed.match(/\b(\d{10,20})\b/);
  return fallback?.[1] ? fallback[1] : '';
}

export function extractMetaVerificationToken(raw: string): string {
  if (typeof raw !== 'string') return '';
  const withoutComments = raw.replace(/<!--[\s\S]*?-->/g, '').trim();
  if (!withoutComments) return '';

  if (/<meta\b/i.test(withoutComments)) {
    const contentMatch = withoutComments.match(
      /<meta\b[^>]*?\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i
    );
    const extracted = contentMatch?.[1] ?? contentMatch?.[2] ?? contentMatch?.[3] ?? '';
    return extracted.trim().replace(/[<>"'`\r\n]/g, '').slice(0, 160);
  }

  // Reject incomplete/broken HTML markup without a valid <meta content="..."> attribute
  if (/[<>]/.test(withoutComments)) {
    return '';
  }

  return withoutComments.replace(/["'`\r\n]/g, '').slice(0, 160);
}

export function isValidGtmId(id: string): boolean {
  return /^GTM-[A-Z0-9]{4,14}$/i.test(id.trim());
}

export function isValidGa4Id(id: string): boolean {
  return /^G-[A-Z0-9]{4,16}$/i.test(id.trim());
}

export function isValidMetaPixelId(id: string): boolean {
  return /^\d{6,20}$/.test(id.trim());
}
