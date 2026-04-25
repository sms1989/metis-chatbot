# Metis Chatbot Widget 🤖

یک ویجت چت‌بات قابل جاسازی در وب‌سایت که به پلتفرم [MetisAI](https://app.metisai.ir) متصل می‌شود.

## ویژگی‌ها

- 🔌 **اتصال به MetisAI** – ارتباط مستقیم با API پلتفرم MetisAI
- 🎛️ **پنل مدیریت** – رابط کاربری ساده برای پیکربندی ربات
- 💬 **ویجت جاسازی‌پذیر** – یک خط کد برای افزودن به هر وب‌سایت
- 🎨 **قابل سفارشی‌سازی** – رنگ، نام، پیام خوش‌آمد و موقعیت
- 📱 **ریسپانسیو** – سازگار با موبایل و دسکتاپ
- 🌐 **پشتیبانی از فارسی** – پنل و ویجت به صورت RTL طراحی شده

## ساختار پروژه

```
metis-chatbot/
├── backend/           # Express.js API server
│   ├── src/
│   │   ├── index.js          # Entry point
│   │   ├── routes/
│   │   │   ├── chat.js       # POST /api/chat
│   │   │   ├── config.js     # GET/POST /api/config
│   │   │   └── widget.js     # GET /widget/chatbot.js
│   │   └── services/
│   │       └── metisai.js    # MetisAI API integration
│   └── Dockerfile
├── frontend/          # React admin panel (Vite)
│   ├── src/
│   │   ├── components/
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── SettingsPage.jsx
│   │   │   └── PreviewPage.jsx
│   │   └── hooks/useApi.js
│   └── Dockerfile
├── docker-compose.yml
└── .env.example
```

## راه‌اندازی سریع

### ۱. Docker Compose (توصیه‌شده)

```bash
cp .env.example .env
# مقادیر METISAI_API_KEY و METISAI_BOT_ID را در .env وارد کنید
docker compose up -d
```

پنل مدیریت: http://localhost:5173  
بک‌اند: http://localhost:3001

### ۲. اجرای دستی

**بک‌اند:**
```bash
cd backend
cp .env.example .env
# .env را ویرایش کنید
npm install
npm start
```

**فرانت‌اند:**
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## پیکربندی

### متغیرهای محیطی بک‌اند

| متغیر | توضیح | پیش‌فرض |
|-------|-------|---------|
| `PORT` | پورت سرور | `3001` |
| `METISAI_API_KEY` | کلید API از MetisAI | – |
| `METISAI_BOT_ID` | شناسه ربات در MetisAI | – |
| `METISAI_API_URL` | آدرس پایه API متیس | `https://app.metisai.ir/api/v1` |
| `FRONTEND_URL` | آدرس پنل مدیریت (برای CORS) | `http://localhost:5173` |

> همچنین می‌توانید تنظیمات را از طریق پنل مدیریت وارد کنید.

## جاسازی ویجت در وب‌سایت

پس از راه‌اندازی بک‌اند، کافی است این خط را قبل از `</body>` در وب‌سایتتان اضافه کنید:

```html
<script src="http://your-backend-url/widget/chatbot.js"></script>
```

آدرس دقیق کد جاسازی را در پنل مدیریت > داشبورد می‌توانید ببینید و کپی کنید.

### کنترل برنامه‌نویسی

```javascript
// باز کردن ویجت
MetisChatbot.open();

// بستن ویجت
MetisChatbot.close();

// تغییر وضعیت
MetisChatbot.toggle();
```

## API

### `POST /api/chat`
ارسال پیام و دریافت پاسخ از MetisAI.

```json
// Request
{ "message": "سلام", "sessionId": "optional-session-id" }

// Response
{ "reply": "سلام! چطور می‌توانم کمکتان کنم؟", "sessionId": "..." }
```

### `GET /api/config`
دریافت تنظیمات عمومی ربات (بدون API key).

### `POST /api/config`
بروزرسانی تنظیمات ربات.

```json
{
  "apiKey": "...",
  "botId": "...",
  "botName": "دستیار من",
  "welcomeMessage": "سلام!",
  "primaryColor": "#4F46E5",
  "position": "bottom-right",
  "placeholder": "پیام خود را بنویسید..."
}
```

### `GET /widget/chatbot.js`
اسکریپت ویجت چت‌بات.

## تست

```bash
cd backend
npm test
```

## لایسنس

MIT
