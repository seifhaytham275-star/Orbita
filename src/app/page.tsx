import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { CookiePreferencesLink } from "@/components/compliance-consent";

export const metadata: Metadata = {
  title: "مساحة عمل أوضح لإدارة شركتك",
  description: "أدر عمليات شركتك وفواتيرك ومخزونك ومواعيدك من مساحة عمل عربية واحدة مع Astro والوكلاء المتخصصين.",
  alternates: { canonical: "/" },
  openGraph: { url: "/" }
};

const capabilities = [
  { name: "Ledger", title: "الفواتير والحسابات", description: "تابع الفواتير والأرصدة والملخصات المالية الأساسية.", detail: "متابعة مالية أوضح", icon: "ledger" as const },
  { name: "Stock", title: "المخزون", description: "راجع المنتجات والكميات وسجل حركات المخزون.", detail: "تحكم في المنتجات", icon: "stock" as const },
  { name: "Pulse", title: "الحجوزات والمواعيد", description: "نظّم المواعيد والحجوزات في مساحة واحدة.", detail: "مواعيد مرتبة", icon: "pulse" as const },
  { name: "Echo", title: "خدمة العملاء", description: "جهّز مسودات ردود لخدمة العملاء وراجعها قبل الإرسال.", detail: "ردود قابلة للمراجعة", icon: "echo" as const },
  { name: "Reach", title: "التسويق والمحتوى", description: "ابدأ بمسودات وأفكار محتوى قابلة للتعديل.", detail: "محتوى منظم", icon: "reach" as const },
  { name: "Insight", title: "التقارير والتحليلات", description: "استخرج ملخصات تساعدك على فهم بيانات نشاطك.", detail: "صورة أوضح للأداء", icon: "insight" as const }
];

export default function Home() {
  return (
    <main className="orbita-landing" dir="rtl">
      <header className="landing-header">
        <Link className="landing-brand" href="/" aria-label="Orbita - الرئيسية"><span className="landing-brand-mark" aria-hidden="true">O</span><span>ORBITA</span></Link>
        <nav className="landing-nav" aria-label="التنقل الرئيسي">
          <a href="#capabilities">المميزات</a><Link href="/preview">جولة المنصة</Link><Link href="/pricing">الباقات</Link><Link href="/login">تسجيل الدخول</Link><Link className="landing-nav-cta" href="/signup">ابدأ الآن</Link>
        </nav>
      </header>
      <section className="landing-hero" aria-labelledby="landing-title">
        <div className="landing-hero-copy">
          <p className="landing-kicker"><span className="landing-kicker-dot" aria-hidden="true" /> مساحة عمل عربية لإدارة الأعمال</p>
          <h1 id="landing-title">إدارة شركتك، <span>من مكان واحد.</span></h1>
          <p className="landing-lead">اجمع متابعة العمليات والفواتير والمخزون والمواعيد في مساحة عمل واضحة. ويساعدك Astro على توجيه المهام إلى الوكيل المناسب مع إبقاء القرارات المهمة تحت مراجعتك.</p>
          <div className="landing-actions"><Link className="landing-button landing-button-primary" href="/signup">أنشئ مساحة عملك <span aria-hidden="true">←</span></Link><Link className="landing-button landing-button-secondary" href="/preview">استكشف جولة المنصة</Link></div>
          <p className="landing-footnote">ابدأ بالخطة المجانية، وراجع تفاصيل الحدود والمميزات قبل الاشتراك.</p>
        </div>
        <aside className="landing-overview" aria-label="ملخص مكونات مساحة العمل">
          <div className="landing-overview-head"><div><span className="landing-overview-label">ORBITA WORKSPACE</span><strong>مساحة عملك</strong></div><span className="landing-status"><i aria-hidden="true" /> منظمة في مكان واحد</span></div>
          <div className="landing-overview-main"><span className="landing-astro-mark"><Icon name="spark" size={22}/></span><div><strong>Astro</strong><p>مساعدك لتوجيه المهام داخل Orbita</p></div></div>
          <div className="landing-overview-list">{capabilities.slice(0,4).map(item => <div className="landing-overview-row" key={item.name}><span className="landing-mini-icon"><Icon name={item.icon} size={17}/></span><span>{item.title}</span><span className="landing-row-check" aria-label="قسم متاح">✓</span></div>)}</div>
          <div className="landing-overview-note">تختلف الأدوات المتاحة حسب الباقة وصلاحيات مساحة العمل.</div>
        </aside>
      </section>
      <section className="landing-proof" aria-label="مبادئ Orbita"><div><strong>واجهة عربية</strong><span>مصممة لاتجاه RTL</span></div><div><strong>أقسام مترابطة</strong><span>عمليات ومتابعة في مكان واحد</span></div><div><strong>مراجعة بشرية</strong><span>الموافقات قبل الإجراءات الحساسة</span></div></section>
      <section className="landing-section" id="capabilities" aria-labelledby="capabilities-title">
        <div className="landing-section-heading"><div><p className="landing-kicker">مساحات العمل</p><h2 id="capabilities-title">الأدوات التي تحتاجها، <span>بترتيب واضح.</span></h2></div><p>ستة وكلاء متخصصين، لكل منهم دور محدد داخل مساحة عملك.</p></div>
        <div className="landing-capability-grid">{capabilities.map((item,index) => <article className="landing-capability-card" key={item.name}><div className="landing-capability-top"><span className="landing-capability-icon"><Icon name={item.icon} size={21}/></span><span className="landing-card-index">0{index+1}</span></div><p className="landing-agent-name">{item.name}</p><h3>{item.title}</h3><p className="landing-card-description">{item.description}</p><span className="landing-card-detail">{item.detail}</span></article>)}</div>
      </section>
      <section className="landing-workflow" aria-labelledby="workflow-title"><div><p className="landing-kicker">طريقة العمل</p><h2 id="workflow-title">ابدأ بخطوات بسيطة.</h2><p>أنشئ حسابك، أضف مساحة شركتك، ثم استخدم الأقسام المتاحة حسب باقتك وصلاحياتك.</p></div><ol className="landing-steps"><li><span>01</span><div><strong>أنشئ حسابك</strong><p>ابدأ ببيانات حسابك ومساحة شركتك.</p></div></li><li><span>02</span><div><strong>نظّم عملك</strong><p>استخدم العمليات والوكلاء المتاحين لنشاطك.</p></div></li><li><span>03</span><div><strong>راجع وتابع</strong><p>تابع المهام وراجع الإجراءات التي تتطلب موافقتك.</p></div></li></ol></section>
      <section className="landing-final-cta"><div><p className="landing-kicker">ابدأ مع Orbita</p><h2>خلّي متابعة شغلك أبسط.</h2><p>تعرّف على الباقات أو أنشئ مساحة عملك للبدء.</p></div><div className="landing-actions"><Link className="landing-button landing-button-primary" href="/signup">إنشاء حساب</Link><Link className="landing-button landing-button-secondary" href="/pricing">عرض الباقات والأسعار</Link></div></section>
      <footer className="landing-footer"><Link className="landing-brand" href="/" aria-label="Orbita - الرئيسية"><span className="landing-brand-mark" aria-hidden="true">O</span><span>ORBITA</span></Link><span>مساحة عمل عربية لإدارة الأعمال</span><nav aria-label="روابط قانونية"><Link href="/privacy">الخصوصية</Link><Link href="/terms">الشروط</Link><Link href="/cookies">ملفات تعريف الارتباط</Link><Link href="/refunds">الإلغاء والاسترداد</Link><Link href="/accessibility">إمكانية الوصول</Link><Link href="/licenses">التراخيص</Link></nav><div><Link href="/preview">جولة المنصة</Link><Link href="/pricing">الباقات</Link><Link href="/login">تسجيل الدخول</Link></div><CookiePreferencesLink /></footer>
    </main>
  );
}
