import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/" }
};

export default function Home() {
  return (
    <main style={{ width: "100%", minHeight: "100dvh", margin: 0, padding: 0, background: "#070B12", color: "#F8FAFC" }}>
      <section
        dir="rtl"
        aria-labelledby="orbita-home-title"
        style={{
          padding: "28px clamp(18px, 5vw, 64px)",
          background: "linear-gradient(120deg, #0E1522 0%, #101D2B 100%)",
          borderBottom: "1px solid #1E293B",
          fontFamily: "Arial, sans-serif"
        }}
      >
        <div style={{ maxWidth: 1180, margin: "0 auto" }}>
          <p style={{ color: "#2DD4BF", fontSize: 12, fontWeight: 700, letterSpacing: "0.12em", margin: "0 0 10px" }}>
            ORBITA · BUSINESS WORKSPACE
          </p>
          <h1 id="orbita-home-title" style={{ fontSize: "clamp(25px, 4vw, 38px)", lineHeight: 1.35, margin: "0 0 10px", fontWeight: 800 }}>
            Orbita — مساحة عمل ذكية لإدارة أعمالك
          </h1>
          <p style={{ color: "#CBD5E1", fontSize: 15, lineHeight: 1.9, maxWidth: 850, margin: "0 0 16px" }}>
            Orbita منصة عربية تجمع أدوات متابعة العمليات، وتنظيم المهام، ومساعد الأعمال الذكي Astro في مساحة واحدة.
            تساعدك على متابعة نشاطك والوصول إلى الوكلاء المتخصصين ومراجعة الإجراءات التي تحتاج إلى موافقتك.
          </p>
          <nav aria-label="روابط Orbita" style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <a href="/preview" style={{ color: "#2DD4BF", border: "1px solid #2DD4BF66", borderRadius: 9, padding: "8px 13px", textDecoration: "none", fontSize: 14 }}>استكشف المنصة</a>
            <a href="/pricing" style={{ color: "#E2E8F0", border: "1px solid #334155", borderRadius: 9, padding: "8px 13px", textDecoration: "none", fontSize: 14 }}>الباقات والأسعار</a>
            <a href="/login" style={{ color: "#E2E8F0", border: "1px solid #334155", borderRadius: 9, padding: "8px 13px", textDecoration: "none", fontSize: 14 }}>تسجيل الدخول</a>
            <a href="/signup" style={{ color: "#07111B", background: "#2DD4BF", borderRadius: 9, padding: "8px 13px", textDecoration: "none", fontSize: 14, fontWeight: 700 }}>إنشاء حساب</a>
          </nav>
        </div>
      </section>
      <iframe
        src="/orbita-layout.html"
        title="ORBITA — مساحة عمل الأعمال الذكية"
        style={{ display: "block", width: "100%", height: "100dvh", minHeight: "100dvh", border: 0 }}
        allow="clipboard-read; clipboard-write"
      />
      <section
        id="orbita-features"
        dir="rtl"
        aria-labelledby="orbita-features-title"
        style={{ padding: "44px clamp(18px, 5vw, 64px)", background: "#0E1522", borderTop: "1px solid #1E293B", fontFamily: "Arial, sans-serif" }}
      >
        <div style={{ maxWidth: 1180, margin: "0 auto", lineHeight: 1.9 }}>
          <h2 id="orbita-features-title" style={{ color: "#F8FAFC", fontSize: 24, fontWeight: 800, margin: "0 0 12px" }}>
            ماذا يمكنك أن تدير باستخدام Orbita؟
          </h2>
          <p style={{ color: "#CBD5E1", fontSize: 15, margin: "0 0 14px" }}>
            صُممت Orbita لتجميع المهام اليومية في واجهة واضحة بدل التنقل بين أدوات متعددة. يمكنك متابعة مساحة شركتك،
            وتنظيم العمليات، ومراجعة الطلبات التي تنتظر الموافقة، واستخدام Astro لتوجيه المهمة إلى مساحة العمل المناسبة.
            كما تتيح المنصة الوصول إلى إعدادات الحساب ومعلومات الباقة من لوحة التحكم.
          </p>
          <h2 style={{ color: "#F8FAFC", fontSize: 21, fontWeight: 800, margin: "20px 0 10px" }}>
            مساحة عمل عربية من البداية إلى المتابعة
          </h2>
          <p style={{ color: "#CBD5E1", fontSize: 15, margin: "0 0 14px" }}>
            تبدأ الرحلة بإنشاء حساب ومساحة عمل، ثم متابعة الأقسام المتاحة حسب إعدادات الحساب والباقة. تساعدك واجهة
            Orbita على إبقاء معلومات العمل الأساسية والمهام في مكان واحد، مع توضيح الخطوات التي تتطلب مراجعتك قبل
            تنفيذها. راجع <a href="/preview" style={{ color: "#2DD4BF" }}>جولة المعاينة</a> للتعرف على الواجهة،
            أو اقرأ <a href="/pricing" style={{ color: "#2DD4BF" }}>تفاصيل الباقات</a> قبل إنشاء حساب.
          </p>
          <p style={{ color: "#94A3B8", fontSize: 13, margin: 0 }}>
            للعودة إلى حسابك الحالي، استخدم <a href="/login" style={{ color: "#2DD4BF" }}>صفحة تسجيل الدخول</a>.
            وللمستخدم الجديد، تتوفر <a href="/signup" style={{ color: "#2DD4BF" }}>صفحة إنشاء حساب</a>.
          </p>
        </div>
      </section>
    </main>
  );
}
