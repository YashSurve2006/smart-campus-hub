import { useEffect, useRef, useState } from 'react';
import { Bot, History, MessageSquare, Send, X } from 'lucide-react';
import api from '../../services/api';
import { useAuthStore } from '../../store/authStore';

const QUICK = [
  { label: 'Today timetable', message: 'Show today timetable' },
  { label: 'Latest notices', message: 'Latest notices' },
  { label: 'Upcoming events', message: 'Upcoming events' },
  { label: 'Attendance summary', message: 'Attendance summary' },
];

export function AIAssistant() {
  const [panel, setPanel] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [sessions, setSessions] = useState([{ id: '1', title: 'Current session', messages: [] }]);
  const [activeId, setActiveId] = useState('1');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [caps, setCaps] = useState(null);
  const endRef = useRef(null);
  const user = useAuthStore((s) => s.user);

  const active = sessions.find((s) => s.id === activeId) || sessions[0];

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/assistant/capabilities');
        setCaps(data);
      } catch {
        /* */
      }
    })();
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [active?.messages, loading]);

  function pushMessage(role, text, cards, provider) {
    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeId
          ? { ...s, messages: [...s.messages, { role, text, cards, provider, at: Date.now() }] }
          : s
      )
    );
  }

  async function send(prefill) {
    const t = (prefill || input).trim();
    if (!t || loading) return;
    setInput('');
    pushMessage('user', t);
    setLoading(true);
    try {
      const { data } = await api.post('/assistant/chat', { message: t });
      pushMessage('assistant', data.reply, data.cards, data.provider);
    } catch {
      pushMessage('assistant', 'Request failed. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }

  function newChat() {
    const id = `${Date.now()}`;
    setSessions((s) => [{ id, title: `Session ${s.length + 1}`, messages: [] }, ...s]);
    setActiveId(id);
  }

  const providerLabel = caps?.providers?.openai
    ? 'OpenAI Connected'
    : caps?.providers?.ollama
      ? 'Ollama Connected'
      : 'Live Campus Context';

  return (
    <>
      {panel && (
        <aside className="fixed bottom-0 right-0 top-0 z-[90] flex w-full max-w-lg flex-col border-l border-[#E2E8F0] bg-white text-[#172B45] shadow-modal sm:top-16">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#172B45] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#356B9A]">
                <Bot className="h-4 w-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold">Campus Assistant</p>
                <p className="text-[11px] text-slate-300">{providerLabel}</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                title="Toggle sessions"
                onClick={() => setShowHistory((v) => !v)}
                className="rounded-md p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <History className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Close assistant"
                onClick={() => setPanel(false)}
                className="rounded-md p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex min-h-0 flex-1">
            {showHistory && (
              <div className="w-40 shrink-0 space-y-1 border-r border-[#E2E8F0] bg-[#F8FAFC] p-2.5 text-xs">
                <button
                  type="button"
                  onClick={newChat}
                  className="w-full rounded-md bg-[#172B45] py-1.5 font-medium text-white hover:bg-[#223B5B]"
                >
                  + New session
                </button>
                {sessions.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveId(s.id)}
                    className={`w-full truncate rounded-md px-2.5 py-1.5 text-left ${
                      s.id === activeId
                        ? 'bg-[#EFF4F9] font-semibold text-[#172B45]'
                        : 'text-[#64748B] hover:bg-white hover:text-[#172B45]'
                    }`}
                  >
                    {s.title}
                  </button>
                ))}
              </div>
            )}

            <div className="flex min-w-0 flex-1 flex-col">
              <div className="scrollbar-thin flex flex-1 flex-col gap-3 overflow-y-auto p-4">
                {!active.messages.length && (
                  <div className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs text-[#64748B]">
                    Query your live timetable, notices, events, and attendance summary directly from your institutional records.
                  </div>
                )}

                {active.messages.map((msg, i) => (
                  <div
                    key={`${msg.at}-${i}`}
                    className={`rounded-lg px-3.5 py-2.5 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'ml-8 border border-[#C5D9EB] bg-[#EFF4F9] text-[#172B45]'
                        : 'mr-4 border border-[#E2E8F0] bg-[#F8FAFC] text-[#172B45]'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>

                    {msg.cards?.length > 0 && (
                      <div className="mt-2.5 grid gap-2">
                        {msg.cards.map((c, cardIndex) => (
                          <div
                            key={`${c.title || c.type || 'card'}-${cardIndex}`}
                            className="rounded-md border border-[#E2E8F0] bg-white p-2.5 text-xs"
                          >
                            <p className="font-semibold text-[#356B9A]">
                              {c.title || String(c.type || 'Info').replace(/[-_]/g, ' ').toUpperCase()}
                            </p>
                            {c.items?.length > 0 ? (
                              <ul className="mt-1.5 space-y-1 text-xs text-[#475569]">
                                {c.items.map((it, j) => {
                                  const line = it?.line ?? it?.title ?? it?.name ?? JSON.stringify(it);
                                  const sub = it?.sub ?? it?.subtitle ?? it?.detail ?? it?.description;
                                  return (
                                    <li key={j}>
                                      <span className="font-medium text-[#172B45]">{line}</span>
                                      {sub && <span className="text-[#64748B]"> · {sub}</span>}
                                    </li>
                                  );
                                })}
                              </ul>
                            ) : c.summary ? (
                              <ul className="mt-1.5 space-y-1 text-xs">
                                {Object.entries(c.summary).map(([key, value]) => (
                                  <li key={key}>
                                    <span className="font-medium text-[#172B45]">
                                      {`${key.replace(/([A-Z])/g, ' $1')}:`}
                                    </span>{' '}
                                    <span className="font-mono text-[#64748B]">{String(value)}</span>
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <p className="mt-1 text-xs text-[#64748B]">No additional details available.</p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {msg.provider && (
                      <p className="mt-1.5 font-mono text-[10px] uppercase tracking-wide text-[#64748B]">
                        Source: {msg.provider}
                      </p>
                    )}
                  </div>
                ))}

                {loading && <p className="text-xs text-[#64748B]">Retrieving campus records…</p>}
                <div ref={endRef} />
              </div>

              <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] p-3">
                <div className="mb-2.5 flex flex-wrap gap-1.5">
                  {QUICK.map((q) => (
                    <button
                      key={q.label}
                      type="button"
                      onClick={() => send(q.message)}
                      className="rounded border border-[#CBD5E1] bg-white px-2.5 py-1 text-[11px] font-medium text-[#172B45] transition-colors hover:bg-[#EFF4F9] hover:border-[#356B9A]"
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && send()}
                    placeholder="Ask about timetable, notices, events, or attendance…"
                    className="ent-input flex-1 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => send()}
                    disabled={loading}
                    aria-label="Send message"
                    className="inline-flex items-center justify-center rounded-md bg-[#172B45] px-3.5 py-2 text-white transition-colors hover:bg-[#223B5B] disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-2 font-mono text-[10px] text-[#64748B]">
                  Signed in as {user?.firstName} ({user?.role})
                </p>
              </div>
            </div>
          </div>
        </aside>
      )}

      {!panel && (
        <button
          type="button"
          onClick={() => setPanel(true)}
          className="fixed bottom-5 right-5 z-[80] inline-flex items-center gap-2 rounded-md border border-[#223B5B] bg-[#172B45] px-4 py-2.5 text-sm font-medium text-white shadow-elevated transition-colors hover:bg-[#223B5B]"
          aria-label="Open Campus Assistant"
        >
          <MessageSquare className="h-4 w-4" />
          <span className="hidden sm:inline">Campus Assistant</span>
        </button>
      )}
    </>
  );
}
