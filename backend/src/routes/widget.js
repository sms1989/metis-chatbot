const express = require('express');
const crypto = require('crypto');
const { getConfig } = require('./config');

const router = express.Router();

/**
 * GET /widget/chatbot.js
 * Serves the embeddable chatbot widget as a self-contained JavaScript file.
 * Uses ETags for efficient client-side caching — the script updates whenever
 * the chatbot configuration changes.
 * Usage: <script src="https://your-backend/widget/chatbot.js"></script>
 */
router.get('/chatbot.js', (req, res) => {
  const config = getConfig();
  const backendUrl = `${req.protocol}://${req.get('host')}`;

  const script = buildWidgetScript(config, backendUrl);

  // Generate an ETag based on script content so browsers revalidate efficiently
  const etag = `"${crypto.createHash('md5').update(script).digest('hex')}"`;
  res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache'); // revalidate every time, but use ETag
  res.setHeader('ETag', etag);

  if (req.headers['if-none-match'] === etag) {
    return res.status(304).end();
  }

  res.send(script);
});

/**
 * GET /widget/demo
 * A simple demo page that shows the widget in action.
 */
router.get('/demo', (req, res) => {
  const backendUrl = `${req.protocol}://${req.get('host')}`;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(`<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>نمایش ویجت Metis Chatbot</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
  }
  .hero {
    text-align: center;
    padding: 40px 24px;
    max-width: 560px;
  }
  .badge {
    display: inline-block;
    background: rgba(255,255,255,0.2);
    border: 1px solid rgba(255,255,255,0.3);
    border-radius: 20px;
    padding: 4px 14px;
    font-size: 13px;
    margin-bottom: 20px;
    backdrop-filter: blur(4px);
  }
  h1 { font-size: 2.4em; font-weight: 700; margin-bottom: 14px; line-height: 1.2; }
  p { font-size: 1.1em; opacity: 0.85; line-height: 1.6; margin-bottom: 28px; }
  .hint {
    background: rgba(255,255,255,0.15);
    border-radius: 12px;
    padding: 16px 20px;
    font-size: 14px;
    backdrop-filter: blur(4px);
    border: 1px solid rgba(255,255,255,0.25);
    line-height: 1.8;
  }
  .hint code {
    background: rgba(0,0,0,0.3);
    border-radius: 4px;
    padding: 2px 6px;
    font-family: monospace;
    font-size: 12px;
    direction: ltr;
    display: inline-block;
  }
</style>
</head>
<body>
<div class="hero">
  <div class="badge">🤖 Metis Chatbot Widget Demo</div>
  <h1>ویجت چت‌بات آماده است!</h1>
  <p>دکمه آبی رنگ را در گوشه پایین‌راست صفحه مشاهده کنید.<br>روی آن کلیک کنید تا چت باز شود.</p>
  <div class="hint">
    برای جاسازی در وب‌سایت خود، این کد را اضافه کنید:<br><br>
    <code>&lt;script src="${backendUrl}/widget/chatbot.js"&gt;&lt;/script&gt;</code>
  </div>
</div>
<script src="${backendUrl}/widget/chatbot.js"></script>
</body>
</html>`);
});

/**
 * GET /widget/embed
 * Returns a snippet of HTML that users can embed.
 */
router.get('/embed', (req, res) => {
  const backendUrl = `${req.protocol}://${req.get('host')}`;
  res.json({
    snippet: `<script src="${backendUrl}/widget/chatbot.js"></script>`,
  });
});

function buildWidgetScript(config, backendUrl) {
  const {
    botName,
    welcomeMessage,
    primaryColor,
    position,
    placeholder,
  } = config;

  const isLeft = position === 'bottom-left';

  return `
(function() {
  'use strict';

  var BACKEND_URL = '${backendUrl}';
  var BOT_NAME = ${JSON.stringify(botName)};
  var WELCOME_MESSAGE = ${JSON.stringify(welcomeMessage)};
  var PRIMARY_COLOR = ${JSON.stringify(primaryColor)};
  var IS_LEFT = ${isLeft};
  var PLACEHOLDER = ${JSON.stringify(placeholder)};

  var sessionId = null;
  var isOpen = false;

  // ─── Styles ────────────────────────────────────────────────────────────────
  var css = \`
    #metis-chatbot-btn {
      position: fixed;
      \${IS_LEFT ? 'left: 24px' : 'right: 24px'};
      bottom: 24px;
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: \${PRIMARY_COLOR};
      border: none;
      cursor: pointer;
      box-shadow: 0 4px 16px rgba(0,0,0,0.25);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 99998;
      transition: transform 0.2s ease;
    }
    #metis-chatbot-btn:hover { transform: scale(1.08); }
    #metis-chatbot-btn svg { pointer-events: none; }

    #metis-chatbot-window {
      position: fixed;
      \${IS_LEFT ? 'left: 24px' : 'right: 24px'};
      bottom: 92px;
      width: 360px;
      max-width: calc(100vw - 48px);
      height: 520px;
      max-height: calc(100vh - 120px);
      background: #fff;
      border-radius: 16px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.18);
      display: flex;
      flex-direction: column;
      z-index: 99999;
      overflow: hidden;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      transition: opacity 0.2s ease, transform 0.2s ease;
      direction: rtl;
    }
    #metis-chatbot-window.hidden {
      opacity: 0;
      pointer-events: none;
      transform: translateY(12px);
    }

    #metis-chat-header {
      background: \${PRIMARY_COLOR};
      color: #fff;
      padding: 14px 16px;
      display: flex;
      align-items: center;
      gap: 10px;
      flex-shrink: 0;
    }
    #metis-chat-header .metis-avatar {
      width: 36px; height: 36px;
      border-radius: 50%;
      background: rgba(255,255,255,0.25);
      display: flex; align-items: center; justify-content: center;
      font-size: 18px;
    }
    #metis-chat-header .metis-title { font-weight: 600; font-size: 15px; flex: 1; }
    #metis-chat-close {
      background: none; border: none; color: #fff;
      cursor: pointer; padding: 4px; border-radius: 4px;
      display: flex; align-items: center;
    }
    #metis-chat-close:hover { background: rgba(255,255,255,0.15); }

    #metis-chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    #metis-chat-messages::-webkit-scrollbar { width: 4px; }
    #metis-chat-messages::-webkit-scrollbar-track { background: transparent; }
    #metis-chat-messages::-webkit-scrollbar-thumb { background: #ddd; border-radius: 2px; }

    .metis-msg {
      max-width: 80%;
      padding: 10px 14px;
      border-radius: 14px;
      font-size: 14px;
      line-height: 1.5;
      word-break: break-word;
    }
    .metis-msg.bot {
      background: #f3f4f6;
      color: #111;
      align-self: flex-end;
      border-bottom-right-radius: 4px;
    }
    .metis-msg.user {
      background: \${PRIMARY_COLOR};
      color: #fff;
      align-self: flex-start;
      border-bottom-left-radius: 4px;
    }
    .metis-msg.error {
      background: #fee2e2;
      color: #b91c1c;
      align-self: flex-end;
    }
    .metis-typing {
      display: flex; gap: 4px; align-items: center;
      padding: 10px 14px;
      background: #f3f4f6;
      border-radius: 14px;
      align-self: flex-end;
      width: fit-content;
    }
    .metis-typing span {
      width: 7px; height: 7px;
      background: #9ca3af;
      border-radius: 50%;
      animation: metis-bounce 1.2s infinite;
    }
    .metis-typing span:nth-child(2) { animation-delay: 0.2s; }
    .metis-typing span:nth-child(3) { animation-delay: 0.4s; }
    @keyframes metis-bounce {
      0%, 60%, 100% { transform: translateY(0); }
      30% { transform: translateY(-6px); }
    }

    #metis-chat-footer {
      border-top: 1px solid #e5e7eb;
      padding: 12px;
      display: flex;
      gap: 8px;
      flex-shrink: 0;
      background: #fff;
    }
    #metis-chat-input {
      flex: 1;
      border: 1px solid #e5e7eb;
      border-radius: 10px;
      padding: 10px 14px;
      font-size: 14px;
      outline: none;
      resize: none;
      height: 42px;
      line-height: 1.4;
      color: #111;
      font-family: inherit;
      direction: rtl;
    }
    #metis-chat-input:focus { border-color: \${PRIMARY_COLOR}; }
    #metis-chat-send {
      width: 42px; height: 42px;
      background: \${PRIMARY_COLOR};
      border: none;
      border-radius: 10px;
      cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
      transition: opacity 0.15s;
    }
    #metis-chat-send:disabled { opacity: 0.5; cursor: not-allowed; }
    #metis-chat-send:hover:not(:disabled) { opacity: 0.9; }
  \`;

  // ─── Inject styles ──────────────────────────────────────────────────────────
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  // ─── Build widget HTML ──────────────────────────────────────────────────────
  var btn = document.createElement('button');
  btn.id = 'metis-chatbot-btn';
  btn.setAttribute('aria-label', 'Open chat');
  btn.innerHTML = \`
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
    </svg>
  \`;

  var win = document.createElement('div');
  win.id = 'metis-chatbot-window';
  win.className = 'hidden';
  win.setAttribute('role', 'dialog');
  win.setAttribute('aria-label', BOT_NAME);
  win.innerHTML = \`
    <div id="metis-chat-header">
      <div class="metis-avatar">🤖</div>
      <span class="metis-title">\${BOT_NAME}</span>
      <button id="metis-chat-close" aria-label="Close chat">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    </div>
    <div id="metis-chat-messages" role="log" aria-live="polite"></div>
    <div id="metis-chat-footer">
      <textarea id="metis-chat-input" placeholder="\${PLACEHOLDER}" rows="1"></textarea>
      <button id="metis-chat-send" aria-label="Send">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
        </svg>
      </button>
    </div>
  \`;

  document.body.appendChild(btn);
  document.body.appendChild(win);

  // ─── DOM refs ───────────────────────────────────────────────────────────────
  var messages = document.getElementById('metis-chat-messages');
  var input = document.getElementById('metis-chat-input');
  var sendBtn = document.getElementById('metis-chat-send');
  var closeBtn = document.getElementById('metis-chat-close');

  // ─── Helpers ────────────────────────────────────────────────────────────────
  function addMessage(text, role) {
    var div = document.createElement('div');
    div.className = 'metis-msg ' + role;
    div.textContent = text;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
    return div;
  }

  function showTyping() {
    var div = document.createElement('div');
    div.className = 'metis-typing';
    div.id = 'metis-typing';
    div.innerHTML = '<span></span><span></span><span></span>';
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
  }

  function hideTyping() {
    var el = document.getElementById('metis-typing');
    if (el) el.remove();
  }

  // ─── Open / Close ───────────────────────────────────────────────────────────
  function openChat() {
    isOpen = true;
    win.classList.remove('hidden');
    btn.innerHTML = \`
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round">
        <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
      </svg>
    \`;
    if (messages.children.length === 0) {
      addMessage(WELCOME_MESSAGE, 'bot');
    }
    setTimeout(function() { input.focus(); }, 100);
  }

  function closeChat() {
    isOpen = false;
    win.classList.add('hidden');
    btn.innerHTML = \`
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
      </svg>
    \`;
  }

  btn.addEventListener('click', function() {
    isOpen ? closeChat() : openChat();
  });
  closeBtn.addEventListener('click', closeChat);

  // ─── Send message ───────────────────────────────────────────────────────────
  function sendMessage() {
    var text = input.value.trim();
    if (!text) return;

    input.value = '';
    input.style.height = 'auto';
    sendBtn.disabled = true;

    addMessage(text, 'user');
    showTyping();

    var body = JSON.stringify({ message: text, sessionId: sessionId });

    fetch(BACKEND_URL + '/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body,
    })
      .then(function(res) { return res.json(); })
      .then(function(data) {
        hideTyping();
        if (data.error) {
          addMessage(data.error, 'error');
        } else {
          sessionId = data.sessionId || sessionId;
          addMessage(data.reply, 'bot');
        }
      })
      .catch(function() {
        hideTyping();
        addMessage('خطا در اتصال به سرور. لطفاً دوباره تلاش کنید.', 'error');
      })
      .finally(function() {
        sendBtn.disabled = false;
        input.focus();
      });
  }

  sendBtn.addEventListener('click', sendMessage);

  input.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  // Auto-resize textarea
  input.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = Math.min(this.scrollHeight, 120) + 'px';
  });

  // Expose API for programmatic control
  window.MetisChatbot = {
    open: openChat,
    close: closeChat,
    toggle: function() { isOpen ? closeChat() : openChat(); },
  };
})();
`;
}

module.exports = router;
