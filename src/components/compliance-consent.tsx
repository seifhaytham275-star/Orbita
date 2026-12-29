"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Consent = { necessary: true; analytics: boolean; marketing: boolean; savedAt: string; version: 1 };
const STORAGE_KEY = "orbita-cookie-consent-v1";

export function ComplianceConsent() {
  const [consent, setConsent] = useState<Consent | null>(null);
  const [visible, setVisible] = useState(false);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Consent;
        if (parsed.version === 1 && parsed.necessary === true) {
          setConsent(parsed);
          setAnalytics(Boolean(parsed.analytics));
          setMarketing(Boolean(parsed.marketing));
        } else {
          setVisible(true);
        }
      } else {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
    const openPreferences = () => {
      setVisible(true);
      setPreferencesOpen(true);
    };
    window.addEventListener("orbita:open-cookie-preferences", openPreferences);
    return () => window.removeEventListener("orbita:open-cookie-preferences", openPreferences);
  }, []);

  function save(next: Pick<Consent, "analytics" | "marketing">) {
    const value: Consent = { necessary: true, analytics: next.analytics, marketing: next.marketing, savedAt: new Date().toISOString(), version: 1 };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
      setConsent(value);
      setVisible(false);
      setPreferencesOpen(false);
    } catch {
      // Do not claim a persistent choice when browser storage is unavailable.
      setVisible(true);
    }
  }

  if (!visible && !preferencesOpen) return null;

  return (
    <section className="orbita-consent" role="region" aria-label="إعدادات ملفات تعريف الارتباط" aria-live="polite">
      <div className="orbita-consent-copy">
        <strong>خصوصيتك مهمة</strong>
        <p>نستخدم التخزين الضروري لتشغيل الموقع. لا يتم تفعيل التحليلات أو التسويق الاختياري من خلال هذه الواجهة إلا بعد اختيارك.</p>
        <Link href="/cookies">اقرأ سياسة ملفات تعريف الارتباط</Link>
      </div>
      {preferencesOpen ? (
        <div className="orbita-consent-preferences" role="group" aria-label="تفضيلات ملفات تعريف الارتباط">
          <label><input type="checkbox" checked readOnly disabled /> ضرورية (دائمًا مفعّلة)</label>
          <label><input type="checkbox" checked={analytics} onChange={(event) => setAnalytics(event.target.checked)} /> تحليلات اختيارية</label>
          <label><input type="checkbox" checked={marketing} onChange={(event) => setMarketing(event.target.checked)} /> تسويق اختياري</label>
          <div className="orbita-consent-actions">
            <button type="button" onClick={() => save({ analytics, marketing })}>حفظ اختياراتي</button>
            <button type="button" className="orbita-consent-secondary" onClick={() => { setPreferencesOpen(false); if (!consent) setVisible(true); else setVisible(false); }}>رجوع</button>
          </div>
        </div>
      ) : (
        <div className="orbita-consent-actions">
          <button type="button" onClick={() => save({ analytics: false, marketing: false })}>رفض الاختياري</button>
          <button type="button" className="orbita-consent-secondary" onClick={() => setPreferencesOpen(true)}>تخصيص</button>
          <button type="button" onClick={() => save({ analytics: true, marketing: true })}>قبول الكل</button>
        </div>
      )}
    </section>
  );
}

export function CookiePreferencesLink() {
  return <button type="button" className="orbita-cookie-settings-link" onClick={() => window.dispatchEvent(new Event("orbita:open-cookie-preferences"))}>إعدادات ملفات تعريف الارتباط</button>;
}
