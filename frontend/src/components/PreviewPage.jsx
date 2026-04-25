/* Preview page – live chat test with the configured bot */
import { useRef, useEffect } from 'react';
import { useChat } from '../hooks/useApi';

function PreviewPage({ config }) {
  const { messages, sending, send, reset } = useChat();
  const inputRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function handleSend() {
    const val = inputRef.current?.value?.trim();
    if (!val) return;
    inputRef.current.value = '';
    send(val);
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  const primaryColor = config?.primaryColor || '#4F46E5';
  const botName = config?.botName || 'Metis Assistant';
  const welcomeMsg = config?.welcomeMessage || 'سلام! چطور می‌توانم کمکتان کنم؟';
  const placeholder = config?.placeholder || 'پیام خود را بنویسید...';

  return (
    <div>
      <div className="page-header">
        <h2>پیش‌نمایش و تست</h2>
        <p>مستقیماً با ربات خود گفتگو کنید</p>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden', maxWidth: 480, margin: '0 auto' }}>
        {/* Chat header */}
        <div style={{ background: primaryColor, color: '#fff', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 38, height: 38, borderRadius: '50%',
            background: 'rgba(255,255,255,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20
          }}>🤖</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: 15 }}>{botName}</div>
            <div style={{ fontSize: 12, opacity: 0.8 }}>آنلاین</div>
          </div>
          <button
            onClick={reset}
            style={{
              background: 'rgba(255,255,255,0.15)', border: 'none', color: '#fff',
              padding: '6px 12px', borderRadius: 8, cursor: 'pointer', fontSize: 12
            }}
          >
            🔄 شروع مجدد
          </button>
        </div>

        {/* Messages */}
        <div style={{
          height: 380, overflowY: 'auto', padding: 16,
          display: 'flex', flexDirection: 'column', gap: 10,
          background: '#fafafa'
        }}>
          {/* Welcome message */}
          <div style={{
            padding: '10px 14px', background: '#fff', border: '1px solid #e5e7eb',
            borderRadius: 12, maxWidth: '80%', alignSelf: 'flex-end',
            fontSize: 14, lineHeight: 1.5, color: '#111', boxShadow: '0 1px 2px rgba(0,0,0,0.04)'
          }}>
            {welcomeMsg}
          </div>

          {messages.map((msg) => (
            <div
              key={msg.id}
              style={{
                padding: '10px 14px',
                background: msg.role === 'user' ? primaryColor
                  : msg.role === 'error' ? '#fee2e2'
                  : '#fff',
                color: msg.role === 'user' ? '#fff'
                  : msg.role === 'error' ? '#b91c1c'
                  : '#111',
                border: msg.role === 'bot' ? '1px solid #e5e7eb' : 'none',
                borderRadius: 12,
                maxWidth: '80%',
                alignSelf: msg.role === 'user' ? 'flex-start' : 'flex-end',
                fontSize: 14,
                lineHeight: 1.5,
                boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
              }}
            >
              {msg.text}
            </div>
          ))}

          {sending && (
            <div style={{
              padding: '10px 14px', background: '#fff', border: '1px solid #e5e7eb',
              borderRadius: 12, alignSelf: 'flex-end', color: '#9ca3af',
              fontSize: 14, boxShadow: '0 1px 2px rgba(0,0,0,0.04)'
            }}>
              در حال تایپ...
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div style={{ padding: 12, borderTop: '1px solid #e5e7eb', display: 'flex', gap: 8 }}>
          <textarea
            ref={inputRef}
            onKeyDown={handleKey}
            placeholder={placeholder}
            rows={1}
            style={{
              flex: 1, border: '1px solid #e5e7eb', borderRadius: 10,
              padding: '10px 14px', fontSize: 14, resize: 'none',
              fontFamily: 'inherit', direction: 'rtl', outline: 'none',
            }}
            onFocus={(e) => { e.target.style.borderColor = primaryColor; }}
            onBlur={(e) => { e.target.style.borderColor = '#e5e7eb'; }}
          />
          <button
            onClick={handleSend}
            disabled={sending}
            style={{
              background: primaryColor, border: 'none', color: '#fff',
              width: 44, height: 44, borderRadius: 10, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              opacity: sending ? 0.6 : 1, flexShrink: 0,
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"/>
              <polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          </button>
        </div>
      </div>

      {!config?.hasApiKey && (
        <div className="alert alert-error" style={{ marginTop: 20 }}>
          ⚠️ برای تست چت، ابتدا API Key را در بخش تنظیمات وارد کنید.
        </div>
      )}
    </div>
  );
}

export default PreviewPage;
