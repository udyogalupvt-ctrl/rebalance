import { useEffect, useState, type FormEvent } from "react";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { logActivity } from "@/lib/activityLog";
import {
  applyAndCache,
  currentContact,
  toWhatsAppNumber,
  type SiteContact,
} from "@/lib/siteContact";
import { FormField, TextArea, TextInput } from "@/components/assessment/fields";

/** Phone, email, hours and address shown on the public website. */
export default function ContactDetails() {
  const [form, setForm] = useState<SiteContact>(currentContact);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Partial<SiteContact>>({});
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    getDoc(doc(db, "siteSettings", "contact"))
      .then((snap) => {
        if (snap.exists()) setForm({ ...currentContact(), ...(snap.data() as SiteContact) });
      })
      .catch(() => setMessage({ ok: false, text: "Could not load the saved details." }))
      .finally(() => setLoading(false));
  }, []);

  const set = (field: keyof SiteContact, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
    setMessage(null);
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const next: SiteContact = {
      phone: form.phone.trim(),
      email: form.email.trim(),
      hours: form.hours.trim(),
      address: form.address.trim(),
    };
    const digits = toWhatsAppNumber(next.phone).length;
    const found: Partial<SiteContact> = {};
    if (digits < 11 || digits > 15) found.phone = "Enter the full number, like +91 98765 43210.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email))
      found.email = "Enter a valid email address.";
    if (!next.hours) found.hours = "Enter your working hours.";
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      await setDoc(doc(db, "siteSettings", "contact"), { ...next, updatedAt: serverTimestamp() });
      applyAndCache(next);
      setForm(next);
      logActivity("Updated the website contact details", "content");
      setMessage({ ok: true, text: "Saved. The website now shows these details." });
    } catch {
      setMessage({ ok: false, text: "Could not save. Check your connection and try again." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-[620px] pb-16">
      <h1 className="font-fraunces text-[26px] font-medium text-text">Contact Details</h1>
      <p className="mb-7 mt-1.5 text-[14.5px] text-text-muted">
        These appear on the website: footer, contact page and every WhatsApp and call button.
      </p>

      <form
        onSubmit={save}
        noValidate
        className="flex flex-col gap-5 rounded-[20px] border border-border bg-surface p-5 sm:p-7"
      >
        <FormField label="Phone and WhatsApp number" htmlFor="phone" required error={errors.phone}>
          <TextInput
            id="phone"
            type="tel"
            value={form.phone}
            onChange={(e) => set("phone", e.target.value)}
          />
        </FormField>
        <FormField label="Email" htmlFor="email" required error={errors.email}>
          <TextInput
            id="email"
            type="email"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
          />
        </FormField>
        <FormField label="Working hours" htmlFor="hours" required error={errors.hours}>
          <TextInput id="hours" value={form.hours} onChange={(e) => set("hours", e.target.value)} />
        </FormField>
        <FormField
          label="Address (optional)"
          htmlFor="address"
          helper="Leave empty to show only online consultations."
        >
          <TextArea
            id="address"
            rows={3}
            value={form.address}
            onChange={(e) => set("address", e.target.value)}
          />
        </FormField>

        {message && (
          <p
            role="status"
            className={`text-[14px] font-medium ${message.ok ? "text-primary-contrast" : "text-accent-contrast"}`}
          >
            {message.text}
          </p>
        )}
        <button
          type="submit"
          disabled={saving || loading}
          className="press inline-flex h-12 items-center justify-center rounded-pill bg-accent-strong px-7 text-[14.5px] font-semibold text-on-accent disabled:opacity-60 sm:self-start"
        >
          {saving ? "Saving…" : "Save changes"}
        </button>
      </form>
    </div>
  );
}
