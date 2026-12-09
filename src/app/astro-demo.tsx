"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/icons";

const presets = [
  { label: "فحص المخزون", command: "راجع رصيد المخزون المنخفض واقترح ما يحتاج إلى إعادة طلب" },
  { label: "خطة محتوى", command: "جهز خطة محتوى لحملة نهاية الشهر" },
  { label: "تقرير الأداء", command: "اعرض ملخص أداء الشركة هذا الأسبوع" }
];

function routeCommand(command: string) {
  if (/مخزون|صنف|شراء|منتج/.test(command)) return { agent: "Orbita Stock", detail: "متابعة الأصناف والكميات وحركة المخزون." };
  if (/منشور|حملة|تسويق|محتوى|ريل|ستوري/.test(command)) return { agent: "Orbita Reach + Studio", detail: "إعداد مسودة تسويقية وخطة محتوى." };
  if (/تقرير|أرباح|تحليل|أداء|مؤشرات/.test(command)) return { agent: "Orbita Insight", detail: "تحليل بيانات الشركة وتجهيز ملخص الأداء." };
  if (/حجز|موعد|جدول/.test(command)) return { agent: "Orbita Pulse", detail: "تنظيم المواعيد والحجوزات." };
  if (/عميل|رسالة|شكوى|استفسار/.test(command)) return { agent: "Orbita Echo", detail: "تنظيم استفسارات العملاء وتجهيز الردود." };
  return { agent: "Orbita Ledger", detail: "الفواتير والحسابات والمصروفات." };
}

export default function AstroDemo() {
  const [command, setCommand] = useState("أنشئ فاتورة مبيعات لعميل بقيمة 12,500 جنيه");
  const [result, setResult] = useState<{ agent: string; detail: string } | null>(null);
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (command.trim()) setResult(routeCommand(command.trim()));
  }
  return <section className="astro-demo" aria-label="معاينة Astro التوضيحية">
    <div className="astro-demo-head">
      <span className="astro-demo-mark"><Icon name="spark" /></span>
      <div><small>MEET ASTRO</small><strong>المنسق الذكي للأعمال</strong></div>
      <span className="astro-ready"><i /> معاينة مباشرة</span>
    </div>
    <form onSubmit={submit} className="astro-demo-form">
      <label htmlFor="astro-demo-input">اكتب طلبًا لتشاهد كيف يختار Astro الوكيل المناسب</label>
      <div className="astro-demo-input-row">
        <input id="astro-demo-input" value={command} onChange={event => setCommand(event.target.value)} placeholder="مثال: اعرض تقرير المبيعات..." />
        <button type="submit">توجيه الطلب <Icon name="arrow" size={16} /></button>
      </div>
      <div className="astro-presets">{presets.map(item => <button type="button" key={item.label} onClick={() => { setCommand(item.command); setResult(routeCommand(item.command)); }}>{item.label}</button>)}</div>
    </form>
    <div className="astro-demo-result" aria-live="polite">
      {result ? <><div className="astro-result-row"><span>الوكيل المقترح</span><strong>{result.agent}</strong></div><p>{result.detail}</p><div className="astro-demo-note">هذه معاينة لتوجيه الطلب فقط. لا يتم الوصول إلى بيانات الشركة أو تنفيذ أي إجراء من الصفحة العامة.</div></> : <><strong>Astro ينسّق العمل بين الوكلاء الستة</strong><p>جرّب أحد الأمثلة أو اكتب طلبًا لترى مسار التوجيه المقترح.</p></>}
    </div>
    <div className="astro-demo-footer"><span>لتنفيذ المهام على بيانات شركتك</span><Link href="/login">سجّل الدخول إلى مساحة العمل</Link></div>
  </section>;
}
