/* Dashboard page – overview & widget embed snippet */
import { useState } from 'react';

const API_BASE = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

function DashboardPage({ config }) {
  const [copied, setCopied] = useState(false);
  const snippet = `<script src="${API_BASE}/widget/chatbot.js"></script>`;

  function copySnippet() {
    navigator.clipboard.writeText(snippet).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  const configured = config?.hasApiKey && config?.botId;

  return (
    <div>
      <div className="page-header">
        <h2>داشبورد</h2>
        <p>خلاصه وضعیت ربات چت شما</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: configured ? '#dcfce7' : '#fee2e2' }}>
            {configured ? '✅' : '⚙️'}
          </div>
          <div className="stat-label">وضعیت پیکربندی</div>
          <div style={{ marginTop: 4 }}>
            <span className={`badge ${configured ? 'badge-green' : 'badge-red'}`}>
              {configured ? 'پیکربندی شده' : 'ناقص'}
            </span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#dbeafe' }}>🤖</div>
          <div className="stat-label">نام ربات</div>
          <div style={{ fontSize: 16, fontWeight: 600, marginTop: 4 }}>{config?.botName || '—'}</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef9c3' }}>🎨</div>
          <div className="stat-label">رنگ اصلی</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
            <div style={{
              width: 20, height: 20, borderRadius: 6,
              background: config?.primaryColor || '#4F46E5',
              border: '2px solid rgba(0,0,0,0.1)'
            }} />
            <span style={{ fontSize: 14 }}>{config?.primaryColor || '#4F46E5'}</span>
          </div>
        </div>
      </div>

      {!configured && (
        <div className="alert alert-error">
          ⚠️ برای استفاده از ربات، ابتدا API Key و Bot ID را در بخش تنظیمات وارد کنید.
        </div>
      )}

      <div className="card">
        <div className="card-title">
          <span>{'</>'}</span> کد جاسازی ویجت
        </div>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
          این کد را درست قبل از تگ {`</body>`} در وب‌سایت خود قرار دهید:
        </p>
        <div className="snippet-box">
          <button className="copy-btn" onClick={copySnippet}>
            {copied ? '✓ کپی شد' : 'کپی'}
          </button>
          <span className="html-tag">&lt;script </span>
          <span className="attr">src</span>=
          <span className="attr-val">&quot;{API_BASE}/widget/chatbot.js&quot;</span>
          <span className="html-tag">&gt;&lt;/script&gt;</span>
        </div>
      </div>

      <div className="card">
        <div className="card-title">💡 راهنمای سریع</div>
        <ol style={{ paddingRight: 20, lineHeight: 2, fontSize: 14, color: 'var(--text-muted)' }}>
          <li>به بخش <strong>تنظیمات</strong> بروید و API Key و Bot ID خود را از MetisAI وارد کنید.</li>
          <li>نام ربات، پیام خوش‌آمد و رنگ‌بندی را تنظیم کنید.</li>
          <li>در بخش <strong>پیش‌نمایش</strong> ظاهر ویجت را تست کنید.</li>
          <li>کد جاسازی را در وب‌سایت خود اضافه کنید.</li>
        </ol>
      </div>
    </div>
  );
}

export default DashboardPage;
