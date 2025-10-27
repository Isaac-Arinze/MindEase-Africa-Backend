# Email Service Setup Guide

## 🔧 Fixes Applied

### 1. **Connection Timeouts Fixed**
- Added `connectionTimeout: 10s` - Fail fast if SMTP server is unreachable
- Added `greetingTimeout: 5s` - Quick greeting timeout
- Added `socketTimeout: 15s` - Socket operation timeout

**Before**: 121 seconds timeout ⏱️  
**After**: Maximum 15 seconds ⚡

### 2. **Development Mode Support**
If SMTP credentials are not configured, the service now:
- ✅ Logs emails to console (dev mode)
- ✅ Returns success without blocking requests
- ✅ Allows testing without email server
- ❌ Fails gracefully in production

### 3. **Proper Dependency Injection**
Fixed `AuthService` to inject `EmailService` instead of creating new instances.
- Better performance (reuses connections)
- Proper connection pooling
- No multiple SMTP connections

## 🚀 Quick Setup

### Option 1: Development Mode (No Email)
Leave these empty in your `.env`:
```env
SMTP_USER=
SMTP_PASSWORD=
```
**Result**: OTP codes logged to console, registration works normally.

### Option 2: Production Mode (Real Emails)

1. **Get Free Brevo Account**
   - Sign up: https://www.brevo.com
   - Get SMTP credentials: https://app.brevo.com/settings/keys/smtp

2. **Update `.env`**
```env
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_brevo_email@example.com
SMTP_PASSWORD=your_brevo_smtp_key
MAIL_FROM=noreply@mindease.africa
MAIL_FROM_NAME=MindEase Africa
```

3. **Restart Server**
```bash
npm run start:dev
```

## 📧 Alternative Email Providers

### Gmail (App Password Required)
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your.email@gmail.com
SMTP_PASSWORD=your_app_password
```

### SendGrid
```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=apikey
SMTP_PASSWORD=your_sendgrid_api_key
```

### Mailgun
```env
SMTP_HOST=smtp.mailgun.org
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=postmaster@your-domain.mailgun.org
SMTP_PASSWORD=your_mailgun_password
```

## 🧪 Testing

1. **Test Email Service**
```bash
npm run test:email
```

2. **Check Logs**
Look for:
- ✅ `SMTP connection verified successfully` - Good!
- ⚠️ `Email sending may not work` - Check credentials
- 📧 `[DEV MODE] Email would be sent to...` - Dev mode active

## 🐛 Troubleshooting

### Still Getting Timeouts?
1. **Check firewall**: Ensure port 587 is open
2. **Verify credentials**: Double-check SMTP_USER and SMTP_PASSWORD
3. **Try different port**: Some networks block 587, try 465 with SMTP_SECURE=true
4. **Check Brevo status**: https://status.brevo.com

### OTP Not Received?
1. Check spam/junk folder
2. Verify email address is correct
3. Check console logs for OTP code (development mode)
4. Check Brevo dashboard for email logs

### Connection Refused?
```
Error: connect ECONNREFUSED
```
**Solution**: Your network is blocking SMTP. Use dev mode or VPN.

## 📝 Changes Made

1. **`src/common/services/email.service.ts`**
   - Added timeout configurations
   - Added `isConfigured()` check
   - Added development mode fallback
   - Better error handling

2. **`src/auth/auth.service.ts`**
   - Injected `EmailService` in constructor
   - Removed 7 instances of `new EmailService()`
   - Improved performance with connection pooling

3. **`.env.example`**
   - Added helpful comments
   - Added Brevo signup link
   - Documented dev mode behavior

## ✅ Benefits

- ⚡ **Faster**: 10-15s timeout instead of 121s
- 🛡️ **Safer**: Proper dependency injection
- 🔧 **Flexible**: Works without SMTP in development
- 📊 **Better Logs**: Clear error messages
- 🔄 **Production Ready**: Graceful failure handling
