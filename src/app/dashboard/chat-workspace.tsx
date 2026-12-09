"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

const CHAT_MODELS = [
  { id: "anthropic/claude-sonnet-4", label: "Claude Sonnet 4" },
  { id: "openai/gpt-4.1", label: "GPT-4.1" },
  { id: "google/gemini-2.5-flash", label: "Gemini 2.5 Flash" },
  { id: "deepseek/deepseek-chat-v3-0324", label: "DeepSeek V3" }
] as const;

type ChatMessage = { role: "user" | "assistant"; content: string };

export default function ChatWorkspace({ organizationId, planCode }: { organizationId: string | null; planCode: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [configured, setConfigured] = useState(true);
  const [model, setModel] = useState<string>(CHAT_MODELS[0].id);
  const threadRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem("orbita-chat-model");
    if (saved && CHAT_MODELS.some(item => item.id === saved)) setModel(saved);
  }, []);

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
        body: JSON.stringify({ messages: next, model })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "تعذر إرسال الرسالة.");
      setMessages(current => [...current, { role: "assistant", content: data.reply }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "حدث خطأ أثناء إرسال الرسالة.");
    } finally {
      setBusy(false);
    }
  }

  if (planCode !== "business") return null;

  return <section id="orbita-chat" className="astro-enterprise orbita-chat-page orbita-chat-fluid" dir="rtl">
    <div className="astro-main orbita-chat-main">
      <header className="astro-topline">
        <div><p className="eyebrow">GENERAL AI CONVERSATION</p><h2>Orbita Chat</h2><p>محادثة عامة مستقلة عن Astro ووكلاء إدارة الشركة.</p></div>
        <span className="astro-live">BUSINESS PLAN</span>
      </header>
      <div className="astro-work-grid">
        <section className="astro-conversation">
          <div className="astro-section-head orbita-chat-toolbar"><div><b>محادثة Orbita Chat</b><small>شرح، كتابة، تفكير، تخطيط وأسئلة عامة</small></div><label className="orbita-model-picker"><span>الموديل</span><select value={model} onChange={event => { setModel(event.target.value); window.localStorage.setItem("orbita-chat-model", event.target.value); }} aria-label="اختيار موديل الذكاء الاصطناعي">{CHAT_MODELS.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label><span className="astro-active-pill">● متصل</span></div>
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
