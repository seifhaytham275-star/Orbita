import Link from "next/link";
import type { ReactNode } from "react";

const links = [
  ["/privacy", "الخصوصية"],
  ["/terms", "الشروط"],
  ["/cookies", "ملفات تعريف الارتباط"],
  ["/refunds", "الاسترداد"],
  ["/accessibility", "إمكانية الوصول"],
  ["/licenses", "التراخيص"]
] as const;

export function LegalPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <main className="orbita-legal" dir="rtl">
      <header className="orbita-legal-header">
        <Link href="/" className="orbita-legal-brand"><span aria-hidden="true">O</span> ORBITA</Link>
        <Link href="/">العودة إلى الرئيسية</Link>
      </header>
      <article className="orbita-legal-content">
        <p className="orbita-legal-eyebrow">ORBITA · مركز الثقة والسياسات</p>
        <h1>{title}</h1>
        <p className="orbita-legal-intro">{intro}</p>
        <p className="orbita-legal-review">مسودة تشغيلية — يجب استكمال بيانات الجهة المالكة ومراجعتها قانونيًا قبل اعتمادها كسياسة نهائية.</p>
        <div className="orbita-legal-body">{children}</div>
        <nav className="orbita-legal-nav" aria-label="سياسات ومعلومات Orbita">
          {links.map(([href, label]) => <Link href={href} key={href}>{label}</Link>)}
        </nav>
      </article>
      <footer className="orbita-legal-footer">© {new Date().getFullYear()} Orbita. جميع الحقوق محفوظة.</footer>
    </main>
  );
}
