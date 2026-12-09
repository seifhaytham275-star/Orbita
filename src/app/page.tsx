import Link from "next/link";
import { Icon, type IconName } from "@/components/icons";
import AstroDemo from "./astro-demo";

const agents: { name: string; description: string; detail: string; icon: IconName }[] = [
  { name: "Orbita Ledger", description: "الفواتير والحسابات", detail: "مسودات الفواتير ومتابعة المصروفات والأرصدة.", icon: "ledger" },
  { name: "Orbita Echo", description: "خدمة العملاء والطلبات", detail: "تنظيم بيانات العملاء وتجهيز ردود خدمة العملاء.", icon: "echo" },
  { name: "Orbita Pulse", description: "الحجوزات والتذكيرات", detail: "متابعة المواعيد والحجوزات القادمة.", icon: "pulse" },
  { name: "Orbita Stock", description: "المخزون والمشتريات", detail: "متابعة الكميات والأصناف وحركة المخزون.", icon: "stock" },
  { name: "Orbita Reach", description: "المحتوى والتسويق", detail: "إعداد مسودات المحتوى والحملات التسويقية.", icon: "reach" },
  { name: "Orbita Insight", description: "التقارير والتحليلات", detail: "ملخصات تشغيلية ومؤشرات أداء الشركة.", icon: "insight" }
];

const highlights = [
  { value: "6", label: "وكلاء متخصصون" },
  { value: "30 يومًا", label: "تجربة مجانية عند الإطلاق" },
  { value: "0 جنيه", label: "لا تحتاج بطاقة بنكية" },
  { value: "2", label: "موبايل ولابتوب بنفس الحساب" }
];

const steps = [
  { title: "أنشئ مساحة عمل شركتك", text: "سجّل شركتك وحدد مجال نشاطها، ثم ابدأ في إضافة بيانات العمل الأساسية." },
  { title: "وجّه Astro بطلبك", text: "اكتب بالعربية، وسيقترح Astro الوكيل المناسب. الإجراءات الحساسة تحتاج موافقة المستخدم المخوّل." },
  { title: "تابع العمل من مكان واحد", text: "تابع العملاء والمخزون والفواتير والمواعيد والتقارير من مساحة عمل واحدة." }
];

export default function Home() {
  return <main className="shell orbita-home">
    <header className="topbar">
      <Link href="/" className="brand"><span className="brand-mark">O</span><span>ORBITA</span></Link>
      <nav className="home-nav" aria-label="التنقل الرئيسي">
        <Link href="/preview">جولة المعاينة</Link><Link href="/pricing">الباقات</Link><Link href="/login">تسجيل الدخول</Link><Link href="/signup">إنشاء حساب</Link>
      </nav>
    </header>

    <div className="hero-grid orbita-hero-grid">
      <section className="hero">
        <p className="eyebrow">BUSINESS WORKSPACE</p>
        <h1>أدِر شغلك من مساحة واحدة <span>بذكاء.</span></h1>
        <p className="intro">منصة عربية تجمع عمليات شركتك في مكان واحد، مع ستة وكلاء متخصصين ينسّق بينهم Astro لمساعدتك في تنظيم الحسابات والعملاء والحجوزات والمخزون والتسويق والتقارير.</p>
        <div className="actions"><Link className="primary" href="/signup">ابدأ مجانًا لمدة شهر <Icon name="arrow" size={16} /></Link><Link className="secondary" href="/preview"><Icon name="insight" size={16} /> شاهد جولة تعريفية</Link></div>
        <p className="device-note">حساب واحد للموبايل واللابتوب. لا بطاقة بنكية ولا خصم تلقائي خلال التجربة المجانية.</p>
      </section>
      <AstroDemo />
    </div>

    <section className="stat-strip" aria-label="مميزات سريعة">{highlights.map(item => <div key={item.label}><strong>{item.value}</strong><span>{item.label}</span></div>)}</section>

    <section id="agents" className="section">
      <div className="section-heading"><div><p className="eyebrow">THE ORBITA SUITE</p><h2>ستة وكلاء. مساحة واحدة.</h2><p className="section-subtitle">كل وكيل متخصص في جزء من عمليات الشركة، وAstro يساعدك في اختيار نقطة البداية.</p></div><span className="count">06 SPECIALISTS</span></div>
      <div className="agent-grid">{agents.map((agent, index) => <article className="agent-card" key={agent.name}><div className="agent-top"><span className="agent-icon"><Icon name={agent.icon} /></span><span className="agent-index">0{index + 1}</span></div><h3>{agent.name}</h3><p>{agent.description}</p><small className="agent-detail">{agent.detail}</small></article>)}</div>
    </section>

    <section className="section"><div className="section-heading"><div><p className="eyebrow">HOW IT WORKS</p><h2>ابدأ في ثلاث خطوات.</h2></div></div><div className="steps-grid">{steps.map((step, index) => <article className="step-card" key={step.title}><span className="step-num">0{index + 1}</span><h3>{step.title}</h3><p>{step.text}</p></article>)}</div></section>

    <section className="pricing-teaser"><div><p className="eyebrow">START WITH ORBITA</p><h2>نظّم شغلك، ووسّع فريقك وقت ما تحتاج.</h2><p>قارن بين الباقات واختر الأدوات وعدد المستخدمين المناسبين لطبيعة عملك.</p></div><div className="teaser-actions"><Link className="primary" href="/signup">إنشاء حساب مجاني</Link><Link className="secondary" href="/pricing">استعراض الباقات</Link></div></section>
    <footer>© {new Date().getFullYear()} Orbita · <Link href="/preview">جولة المعاينة</Link> · <Link href="/pricing">الباقات والأسعار</Link></footer>
  </main>;
}
