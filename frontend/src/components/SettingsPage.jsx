/* Settings page – configure API key, bot settings, appearance */
import { useState, useEffect } from 'react';

function SettingsPage({ config, saving, error, success, onSave }) {
  const [form, setForm] = useState({
    apiKey: '',
    botId: '',
    botName: '',
    welcomeMessage: '',
    primaryColor: '#4F46E5',
    position: 'bottom-right',
    placeholder: '',
  });

  useEffect(() => {
    if (config) {
      setForm({
        apiKey: '',  // don't pre-fill masked key
        botId: config.botId || '',
        botName: config.botName || '',
        welcomeMessage: config.welcomeMessage || '',
        primaryColor: config.primaryColor || '#4F46E5',
        position: config.position || 'bottom-right',
        placeholder: config.placeholder || '',
      });
    }
  }, [config]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const updates = { ...form };
    // Only send apiKey if user typed something new
    if (!updates.apiKey) delete updates.apiKey;
    onSave(updates);
  }

  return (
    <div>
      <div className="page-header">
        <h2>تنظیمات</h2>
        <p>پیکربندی اتصال به MetisAI و ظاهر ویجت</p>
      </div>

      {success && (
        <div className="alert alert-success">✅ تنظیمات با موفقیت ذخیره شد.</div>
      )}
      {error && (
        <div className="alert alert-error">❌ {error}</div>
      )}

      <form onSubmit={handleSubmit}>
        {/* MetisAI connection */}
        <div className="card">
          <div className="card-title">
            <span>🔑</span> اتصال به MetisAI
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="apiKey">API Key</label>
              <input
                id="apiKey"
                name="apiKey"
                type="password"
                value={form.apiKey}
                onChange={handleChange}
                placeholder={config?.hasApiKey ? '••••••••••••••• (برای تغییر تایپ کنید)' : 'کلید API خود را وارد کنید'}
                autoComplete="off"
                dir="ltr"
              />
              <span className="input-hint">
                کلید API را از داشبورد{' '}
                <a href="https://app.metisai.ir" target="_blank" rel="noreferrer">MetisAI</a>{' '}
                دریافت کنید.
              </span>
            </div>
            <div className="form-group">
              <label htmlFor="botId">Bot ID</label>
              <input
                id="botId"
                name="botId"
                type="text"
                value={form.botId}
                onChange={handleChange}
                placeholder="شناسه ربات از MetisAI"
                dir="ltr"
              />
              <span className="input-hint">
                Bot ID ربات مورد نظر در پلتفرم MetisAI.
              </span>
            </div>
          </div>
        </div>

        {/* Bot settings */}
        <div className="card">
          <div className="card-title">
            <span>🤖</span> تنظیمات ربات
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="botName">نام ربات</label>
              <input
                id="botName"
                name="botName"
                type="text"
                value={form.botName}
                onChange={handleChange}
                placeholder="Metis Assistant"
              />
            </div>
            <div className="form-group">
              <label htmlFor="placeholder">متن راهنمای فیلد ورودی</label>
              <input
                id="placeholder"
                name="placeholder"
                type="text"
                value={form.placeholder}
                onChange={handleChange}
                placeholder="پیام خود را بنویسید..."
              />
            </div>
            <div className="form-group full">
              <label htmlFor="welcomeMessage">پیام خوش‌آمدگویی</label>
              <textarea
                id="welcomeMessage"
                name="welcomeMessage"
                value={form.welcomeMessage}
                onChange={handleChange}
                placeholder="سلام! چطور می‌توانم کمکتان کنم؟"
                rows={2}
                style={{ resize: 'vertical' }}
              />
            </div>
          </div>
        </div>

        {/* Appearance */}
        <div className="card">
          <div className="card-title">
            <span>🎨</span> ظاهر ویجت
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="primaryColor">رنگ اصلی</label>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input
                  id="primaryColor"
                  name="primaryColor"
                  type="color"
                  value={form.primaryColor}
                  onChange={handleChange}
                  style={{ width: 56, flex: 'none' }}
                />
                <input
                  name="primaryColor"
                  type="text"
                  value={form.primaryColor}
                  onChange={handleChange}
                  placeholder="#4F46E5"
                  dir="ltr"
                  style={{ flex: 1 }}
                />
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="position">موقعیت ویجت</label>
              <select id="position" name="position" value={form.position} onChange={handleChange}>
                <option value="bottom-right">پایین راست</option>
                <option value="bottom-left">پایین چپ</option>
              </select>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? '⏳ در حال ذخیره...' : '💾 ذخیره تنظیمات'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default SettingsPage;
