// The link a seller puts on their store profile. Only http and https addresses are accepted:
// anything else ("javascript:", "data:", "file:") could run code or leak data when someone clicks it.

const MAX_LENGTH = 300;

/** Returns the clean address (with https:// when the person left it out) or null when it is not a web address. */
export function normalizeWebsite(input: string): string | null {
  const text = input.trim();
  if (text === "" || text.length > MAX_LENGTH || /\s/.test(text)) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`;
  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (!url.hostname.includes(".") || url.username || url.password) return null;
  return url.toString().length <= MAX_LENGTH ? url.toString() : null;
}

/** The host to show as the link's text, without "www.". */
export function websiteLabel(href: string): string {
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return href;
  }
}
