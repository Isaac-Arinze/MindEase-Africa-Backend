# 🔐 Credentials Reference

**⚠️ IMPORTANT: Delete this file after copying to .env and Render!**

## 📧 Gmail SMTP
```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=skytecomputer@gmail.com
SMTP_PASSWORD=nrmjfriwchckwlfc
MAIL_FROM=skytecomputer@gmail.com
MAIL_FROM_NAME=MindEase Africa
EMAIL_ALLOW_FALLBACK=true
```

## 🔑 Google OAuth
```
GOOGLE_CLIENT_ID=228783255239-1r20mt6fdufo8g8bn12nh0c3n4vr4o32.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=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
GOOGLE_CALLBACK_URL=http://localhost:3000/api/v1/auth/google/callback
```

## 🔒 JWT Secrets (Keep these in .env)
```
JWT_SECRET=flexwarecon01234567890flexwarecon0987654321flexwareconw6789012345567890flexwareconr098765fpg01234567890flexwareconr0987654321econ678901
JWT_EXPIRATION=60000000
REFRESH_TOKEN_SECRET=flexwarecon01234567890flexwarecon0987654321flexwareconw6789012345567890flexwareconr098765fpg01234567890flexwareconr0987654321econ678901
REFRESH_TOKEN_EXPIRATION=86400000
```

---

## 📋 Add to Render Dashboard

Go to: Render Dashboard → Your Service → Environment

Add all variables above, **PLUS** update these URLs:
```
FRONTEND_URL=https://your-frontend.vercel.app
GOOGLE_CALLBACK_URL=https://your-api.onrender.com/api/v1/auth/google/callback
```

Replace with your actual production URLs:
- Frontend: Your deployed frontend URL (Vercel/Netlify/etc)
- Callback: Your Render API URL

---

## 🗑️ After Setup

1. ✅ Copy these to your `.env` file
2. ✅ Add to Render environment variables
3. ✅ Test locally and in production
4. ❌ **DELETE THIS FILE** - never commit it!
