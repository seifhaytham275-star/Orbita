"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

const CHAT_MODEL_LABEL = "Automatic · Server managed";

type ChatMessage = { role: "user" | "assistant"; content: string };

export default function ChatWorkspace({ organizationId, planCode }: { organizationId: string | null; planCode: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [configured, setConfigured] = useState(true);
  const threadRef = useRef<HTMLDivElement>(null);


  useEffect(() => {
    if (!organizationId || planCode !== "business") return;
    let active = true;
    fetch("/api/chat").then(async response => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر تحميل المحادثة.");
      if (active) {
        const saved = Array.isArray(data.messages) ? data.messages as ChatMessage[] : [];
        const lastReply = typeof data.lastReply === "string" ? data.lastReply : null;
        setMessages(lastReply && saved[saved.length - 1]?.role === "user"
          ? [...saved, { role: "assistant", content: lastReply }]
          : saved);
        setConfigured(Boolean(data.configured));
      }
    }).catch(e => active && setError(e instanceof Error ? e.message : "تعذر تحميل المحادثة."));
    return () => { active = false; };
  }, [organizationId, planCode]);

  useEffect(() => {
    threadRef.current?.scrollTo({ top: threadRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || busy || !organizationId) return;
    const next = [...messages, { role: "user" as const, content }];
    if (next.length > 24) {
      setError("وصلت للحد الأقصى لطول المحادثة. ابدأ محادثة جديدة لتكمل.");
      return;
    }
    setMessages(next);
    setDraft("");
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر إرسال الرسالة.");
      setMessages(current => [...current, { role: "assistant", content: data.reply }]);
    } catch (e) {
      // Keep the user's draft available for retry and remove the optimistic bubble
      // so a failed request is not presented as part of the saved conversation.
      setMessages(current => current.length && current[current.length - 1].role === "user" && current[current.length - 1].content === content
        ? current.slice(0, -1)
        : current);
      setDraft(content);
      setError(e instanceof Error ? e.message : "حدث خطأ أثناء إرسال الرسالة.");
    } finally {
      setBusy(false);
    }
  }

  if (planCode !== "business") return null;

  return <section id="orbita-chat" className="astro-enterprise orbita-chat-page orbita-chat-fluid orbita-chat-holiday" dir="rtl">
    <div className="orbita-chat-holiday-snow" aria-hidden="true"><span>❄</span><span>✦</span><span>❄</span><span>✧</span><span>❄</span><span>✦</span><span>❄</span></div>
    <style jsx>{`
      .orbita-chat-holiday{position:relative;isolation:isolate;overflow:hidden}
      .orbita-chat-holiday:before{content:"";position:absolute;inset:0 0 auto;height:4px;z-index:2;pointer-events:none;background:linear-gradient(90deg,#166534,#dc2626,#d4a72c,#166534,#dc2626);box-shadow:0 3px 22px rgba(212,167,44,.35)}
      .orbita-chat-holiday-snow{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0}
      .orbita-chat-holiday-snow span{position:absolute;top:-35px;color:#eaf8ff;text-shadow:0 0 12px rgba(210,240,255,.9);opacity:.75;font-size:17px;animation:orbitaChatSnow 13s linear infinite}
      .orbita-chat-holiday-snow span:nth-child(1){left:7%;animation-delay:-2s}.orbita-chat-holiday-snow span:nth-child(2){left:19%;animation-delay:-8s;font-size:12px}.orbita-chat-holiday-snow span:nth-child(3){left:34%;animation-delay:-5s}.orbita-chat-holiday-snow span:nth-child(4){left:49%;animation-delay:-11s;font-size:13px}.orbita-chat-holiday-snow span:nth-child(5){left:66%;animation-delay:-3s}.orbita-chat-holiday-snow span:nth-child(6){left:81%;animation-delay:-9s;font-size:12px}.orbita-chat-holiday-snow span:nth-child(7){left:94%;animation-delay:-6s}
      @keyframes orbitaChatSnow{from{transform:translateY(-30px) rotate(0);opacity:0}12%{opacity:.75}to{transform:translateY(105vh) rotate(220deg);opacity:0}}
      .orbita-chat-holiday :global(.astro-main){position:relative;z-index:1}
      @media(prefers-reduced-motion:reduce){.orbita-chat-holiday-snow span{animation:none;display:none}}
    `}</style>
    <div className="astro-main orbita-chat-main">
      <header className="astro-topline">
        <div><p className="eyebrow">GENERAL AI CONVERSATION</p><h2>Orbita Chat</h2><p>محادثة عامة مستقلة عن Astro ووكلاء إدارة الشركة.</p></div>
        <span className="astro-live">BUSINESS PLAN</span>
      </header>
      <div className="astro-work-grid">
        <section className="astro-conversation">
          <div className="astro-section-head orbita-chat-toolbar"><div><b>محادثة Orbita Chat</b><small>شرح، كتابة، تفكير، تخطيط وأسئلة عامة</small></div><span className="astro-inline-note">{CHAT_MODEL_LABEL}</span><span className="astro-active-pill">● متصل</span></div>
          <div className="astro-thread" ref={threadRef} aria-live="polite">
            {!messages.length && <article className="astro-bubble assistant"><small>ORBITA CHAT</small><p>أهلًا بك. اكتب سؤالك أو الموضوع الذي تريد مناقشته، وسأحافظ على سياق المحادثة.</p></article>}
            {messages.map((message, index) => <article key={index} className={"astro-bubble " + message.role}><small>{message.role === "user" ? "أنت" : "ORBITA CHAT"}</small><p>{message.content}</p></article>)}
            {busy && <p className="astro-wait">Orbita Chat يفكر...</p>}
          </div>
          <form className="astro-composer" onSubmit={submit}>
            <input value={draft} onChange={event => setDraft(event.target.value)} placeholder="اكتب رسالتك إلى Orbita Chat..." disabled={busy || !organizationId || !configured} maxLength={5000} />
            <button disabled={busy || !draft.trim() || !organizationId || !configured}>{busy ? "..." : "إرسال ↑"}</button>
          </form>
          {!configured && <p className="astro-inline-note">خدمة الذكاء الاصطناعي غير مهيأة على الخادم.</p>}
          {!organizationId && <p className="astro-inline-note">اربط حسابك بشركة نشطة لاستخدام Orbita Chat.</p>}
          {error && <p className="astro-feedback error">{error}</p>}
        </section>
      </div>
    </div>
  </section>;
}
