import Link from "next/link";

export default function NotFound() {
  return (
    <main dir="rtl" style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "var(--bg)", color: "var(--text)" }}>
      <section style={{ width: "min(100%, 520px)", textAlign: "center", padding: 32, border: "1px solid var(--line)", borderRadius: 18, background: "var(--surface)" }}>
        <p style={{ color: "var(--accent)", fontWeight: 800, letterSpacing: 3 }}>ORBITA · 404</p>
        <h1 style={{ fontSize: 34, margin: "14px 0" }}>الصفحة غير موجودة</h1>
        <p style={{ color: "var(--muted)", lineHeight: 2 }}>الرابط الذي فتحته غير صحيح أو أن الصفحة لم تعد متاحة.</p>
        <Link href="/" style={{ display: "inline-flex", marginTop: 22, padding: "12px 20px", borderRadius: 10, background: "var(--accent)", color: "var(--on-accent)", textDecoration: "none", fontWeight: 800 }}>العودة إلى Orbita</Link>
      </section>
    </main>
  );
}
