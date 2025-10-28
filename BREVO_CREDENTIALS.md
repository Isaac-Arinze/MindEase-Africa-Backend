# 🔐 Brevo SMTP Credentials

**⚠️ DELETE THIS FILE after copying to .env and Render!**

## 📧 Brevo SMTP Configuration

```env
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=99ef2e001@smtp-brevo.com
SMTP_PASSWORD=xsmtpsib-d92877fe9a87ba66df9cb0f2fb8245a177e3db38e5dfb58f32c84b6812da117f-LOzcPQ5ZozAibZBh
MAIL_FROM=skytecomputer@gmail.com
MAIL_FROM_NAME=MindEase Africa
EMAIL_ALLOW_FALLBACK=true
```

---

## 📋 Update Your Local .env

Replace your Gmail SMTP settings with these EXACT lines:

```env
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=99ef2e001@smtp-brevo.com
SMTP_PASSWORD=xsmtpsib-d92877fe9a87ba66df9cb0f2fb8245a177e3db38e5dfb58f32c84b6812da117f-LOzcPQ5ZozAibZBh
MAIL_FROM=skytecomputer@gmail.com
MAIL_FROM_NAME=MindEase Africa
EMAIL_ALLOW_FALLBACK=true
```

---

## 🚀 Update Render Environment Variables

Go to: Render Dashboard → mindease-africa-backend → Environment

**Update/Add these variables:**
```
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=99ef2e001@smtp-brevo.com
SMTP_PASSWORD=xsmtpsib-d92877fe9a87ba66df9cb0f2fb8245a177e3db38e5dfb58f32c84b6812da117f-LOzcPQ5ZozAibZBh
MAIL_FROM=skytecomputer@gmail.com
MAIL_FROM_NAME=MindEase Africa
EMAIL_ALLOW_FALLBACK=true
```

**Also add these if not already present:**
```
GOOGLE_CLIENT_ID=228783255239-1r20mt6fdufo8g8bn12nh0c3n4vr4o32.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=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
GOOGLE_CALLBACK_URL=https://mindease-africa-backend.onrender.com/api/v1/auth/google/callback
```

---

## ✅ Why Brevo is Better for Production

| Feature | Gmail | Brevo |
|---------|-------|-------|
| Rate Limits | 500/day | 300/day (free), unlimited (paid) |
| Reliability | Often blocked by cloud providers | Cloud-friendly |
| Setup | Requires App Password + 2FA | Simple API key |
| Tracking | No | Yes (opens, clicks) |
| Production Ready | ⚠️ Sometimes blocked | ✅ Designed for apps |

---

## 🔑 Get Your Brevo API Key

1. Go to: https://app.brevo.com/settings/keys/smtp
2. Copy your **SMTP Key** (looks like: `xsmtpsib-...`)
3. Replace `your_brevo_api_key` with this key

---

## 🗑️ After Setup

1. ✅ Get Brevo API key from dashboard
2. ✅ Update local `.env`
3. ✅ Update Render environment variables
4. ✅ Test registration
5. ❌ **DELETE THIS FILE**
