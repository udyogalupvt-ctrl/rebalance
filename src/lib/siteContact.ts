import { brand } from "@/data/content";

/**
 * The practice's contact details, editable from the admin panel.
 *
 * `brand` holds the defaults. When the practice saves its own values they are
 * stored in siteSettings/contact and written over `brand` before the page is
 * drawn, so every phone link, footer and button picks them up. The last known
 * values are cached so a returning visitor never sees the old number first.
 */
export interface SiteContact {
  phone: string;
  email: string;
  hours: string;
  address: string;
}

const CACHE_KEY = "gr_site_contact";
const FIELDS = ["phone", "email", "hours", "address"] as const;

/** Digits only, with India's 91 added to a bare 10-digit number. */
export function toWhatsAppNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "").replace(/^0+/, "");
  return digits.length === 10 ? `91${digits}` : digits;
}

export function currentContact(): SiteContact {
  return { phone: brand.phone, email: brand.email, hours: brand.hours, address: brand.address };
}

/** Writes the details over `brand`. Returns true when something changed. */
function apply(next: Partial<SiteContact>): boolean {
  const before = JSON.stringify(currentContact());
  if (next.phone && toWhatsAppNumber(next.phone).length >= 11) {
    const raw = toWhatsAppNumber(next.phone);
    brand.phone = next.phone;
    brand.whatsapp = brand.whatsapp.replace(`wa.me/${brand.phoneRaw}`, `wa.me/${raw}`);
    brand.phoneRaw = raw;
  }
  if (next.email) brand.email = next.email;
  if (next.hours) brand.hours = next.hours;
  if (typeof next.address === "string") brand.address = next.address;
  return JSON.stringify(currentContact()) !== before;
}

export function applyAndCache(next: Partial<SiteContact>): boolean {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(next));
  } catch {
    /* private mode */
  }
  return apply(next);
}

export function applyCachedContact() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) apply(JSON.parse(raw) as Partial<SiteContact>);
  } catch {
    /* no cache */
  }
}

/**
 * Reads the saved details. A plain request rather than the Firestore SDK,
 * which would add its full weight to every marketing page for four strings.
 */
export async function loadSiteContact(): Promise<boolean> {
  const env = import.meta.env;
  const project = env["VITE_FIREBASE_PROJECT_ID"];
  const key = env["VITE_FIREBASE_API_KEY"];
  if (!project || !key) return false;
  const root = `projects/${project}/databases/(default)/documents`;
  try {
    const res = await fetch(`https://firestore.googleapis.com/v1/${root}:batchGet?key=${key}`, {
      method: "POST",
      body: JSON.stringify({ documents: [`${root}/siteSettings/contact`] }),
    });
    if (!res.ok) return false;
    const [row] = (await res.json()) as {
      found?: { fields?: Record<string, { stringValue?: string }> };
    }[];
    const fields = row?.found?.fields;
    if (!fields) return false;
    const next: Partial<SiteContact> = {};
    for (const field of FIELDS) {
      const value = fields[field]?.stringValue;
      if (typeof value === "string") next[field] = value;
    }
    return applyAndCache(next);
  } catch {
    return false; // offline: the defaults stand
  }
}
