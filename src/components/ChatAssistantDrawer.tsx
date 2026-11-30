import { useEffect, useRef, useState, type FormEvent } from 'react';
import { RotateCcw, Send, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
}

interface ChatAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const STARTER_PROMPTS = [
  'Compare iPhone 16 Pro Max vs Apex 16 Titanium Pro',
  'Which rugged phone has the longest battery life?',
  'Recommend a compact phone under $700',
];

export function ChatAssistantDrawer({ isOpen, onClose }: ChatAssistantDrawerProps) {
  const { user, idToken, getFreshToken, signInWithGoogle } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [speedMode, setSpeedMode] = useState<'balanced' | 'fast'>('balanced');
  const [sending, setSending] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [failedPrompt, setFailedPrompt] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (user && idToken) {
      setLoadingHistory(true);
      fetch('/api/chat/history', {
        headers: { Authorization: `Bearer ${idToken}` },
      })
        .then((r) => (r.ok ? r.json() : { messages: [] }))
        .then((data) => {
          const loaded = (data.messages || []) as Array<{
            id: number;
            role: 'user' | 'model';
            content: string;
          }>;
          setMessages(
            loaded.map((m) => ({
              id: String(m.id),
              role: m.role,
              content: m.content,
            }))
          );
        })
        .catch(() => {})
        .finally(() => setLoadingHistory(false));
    }
  }, [isOpen, user, idToken]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending]);

  if (!isOpen) return null;

  async function sendMessage(text: string, isRetry = false) {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setError(null);
    setFailedPrompt(null);

    const historyBeforeSend =
      isRetry && messages.length > 0 && messages[messages.length - 1].role === 'user'
        ? messages.slice(0, -1)
        : messages;

    if (!isRetry) {
      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: trimmed,
      };
      setMessages([...messages, userMsg]);
      setInput('');
    }
    setSending(true);

    try {
      const token = await getFreshToken();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          message: trimmed,
          mode: speedMode,
          history: historyBeforeSend.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Unable to generate reply.');
        setFailedPrompt(trimmed);
        return;
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `model-${Date.now()}`,
          role: 'model',
          content: data.reply,
        },
      ]);
    } catch {
      setError('Network error while contacting the Hardware Specialist.');
      setFailedPrompt(trimmed);
    } finally {
      setSending(false);
    }
  }

  async function handleClear() {
    setMessages([]);
    setError(null);
    const token = await getFreshToken();
    if (token) {
      await fetch('/api/chat/history', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    sendMessage(input);
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]">
      <div
        className="w-full max-w-md bg-white h-full border-l border-[#E5E5E0] flex flex-col"
        role="dialog"
        aria-modal="true"
        aria-label="Phone Hardware Advisor"
      >
        <div className="px-6 py-4 border-b border-[#E5E5E0] flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-zinc-950">Phone Hardware Advisor</h2>
            <p className="text-xs text-zinc-500">
              Compare specs, iPhone eSIM compatibility &amp; live stock
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear conversation"
                title="Clear conversation"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#E5E5E0] text-zinc-600 hover:text-zinc-950"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close advisor"
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#E5E5E0] text-zinc-600 hover:text-zinc-950"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Response speed selector & account sync bar */}
        <div className="px-6 py-2.5 bg-[#F7F7F5] border-b border-[#E5E5E0] flex items-center justify-between gap-2 text-xs">
          <div className="inline-flex items-center gap-1 p-0.5 bg-[#E5E5E0]/60 rounded-md">
            <button
              type="button"
              onClick={() => setSpeedMode('balanced')}
              className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                speedMode === 'balanced'
                  ? 'bg-white text-zinc-950 shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              Detailed
            </button>
            <button
              type="button"
              onClick={() => setSpeedMode('fast')}
              className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                speedMode === 'fast'
                  ? 'bg-white text-zinc-950 shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-950'
              }`}
            >
              Fast
            </button>
          </div>

          {user ? (
            <span className="text-[11px] text-zinc-600 truncate max-w-[180px]">
              Saved to {user.email}
            </span>
          ) : (
            <button
              type="button"
              onClick={signInWithGoogle}
              className="text-[11px] font-medium text-[#1D4ED8] hover:underline underline-offset-4 whitespace-nowrap"
            >
              Sign in to save history
            </button>
          )}
        </div>

        {/* Scrollable Message Thread */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {loadingHistory ? (
            <p className="text-xs text-zinc-500">Loading saved conversation...</p>
          ) : messages.length === 0 ? (
            <div className="space-y-4 py-4">
              <p className="text-sm text-zinc-700 leading-relaxed">
                Ask me about any phone in our live catalog—from iPhone 16 Pro Max camera systems and eSIM setup to rugged battery endurance or gaming refresh rates.
              </p>
              <div className="space-y-2">
                <div className="text-xs font-medium text-zinc-500">Suggested questions</div>
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="w-full text-left px-3.5 py-2.5 rounded-lg border border-[#E5E5E0] bg-[#F7F7F5] hover:bg-white hover:border-zinc-400 text-xs font-medium text-zinc-800 transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] px-4 py-2.5 rounded-xl text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#18181B] text-white'
                      : 'bg-[#F7F7F5] border border-[#E5E5E0] text-zinc-900'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))
          )}

          {sending && (
            <div className="flex items-start">
              <div className="px-4 py-2.5 rounded-xl bg-[#F7F7F5] border border-[#E5E5E0] text-xs text-zinc-500">
                Checking catalog &amp; specs...
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-center justify-between gap-3">
              <span>{error}</span>
              {failedPrompt && (
                <button
                  type="button"
                  onClick={() => sendMessage(failedPrompt, true)}
                  disabled={sending}
                  className="px-2.5 py-1 rounded bg-white border border-red-300 text-red-800 font-medium hover:bg-red-100 transition-colors shrink-0"
                >
                  Retry
                </button>
              )}
            </div>
          )}
        </div>

        {/* Input Form */}
        <form
          onSubmit={handleSubmit}
          className="px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-[#E5E5E0] bg-white flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about phones, specs, or stock..."
            disabled={sending}
            className="flex-1 px-3.5 py-2.5 text-base sm:text-sm rounded-lg border border-[#E5E5E0] bg-[#F7F7F5] focus:bg-white focus:outline-none focus:border-[#1D4ED8]"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            aria-label="Send message"
            className="min-h-[42px] px-4 py-2.5 rounded-lg bg-[#18181B] text-white text-xs font-medium hover:bg-zinc-800 disabled:bg-zinc-300 transition-colors inline-flex items-center gap-1.5 shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
