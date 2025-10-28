# OTP Storage Changed: Hashed → Plain Text

## ⚠️ Security Note
OTPs are now stored as **plain text numeric values** in the database instead of SHA-256 hashes. This makes debugging easier but reduces security if the database is compromised.

---

## ✅ Changes Made

### 1. **OTP Service** (`src/common/services/otp.service.ts`)
- ✅ Removed `hashedOtp` from `OtpResult` interface
- ✅ `generateOtpWithExpiry()` now returns only `{ otp, expiryDate }`
- ✅ `verifyOtp()` now compares plain text instead of hashing

**Before:**
```typescript
const { otp, hashedOtp, expiryDate } = otpService.generateOtpWithExpiry(10);
// Stored hashedOtp in DB
verifyOtp(inputOtp, hashedOtp); // Hashed and compared
```

**After:**
```typescript
const { otp, expiryDate } = otpService.generateOtpWithExpiry(10);
// Store otp directly in DB
verifyOtp(inputOtp, storedOtp); // Direct string comparison
```

### 2. **User Entity** (`src/users/entities/user.entity.ts`)
- ✅ Changed `verificationOtp` column: `length: 64` → `length: 10`
- ✅ Changed `resetOtp` column: `length: 64` → `length: 10`

**Before:** VARCHAR(64) for SHA-256 hash
**After:** VARCHAR(10) for plain 6-digit OTP (allows up to 10 digits)

### 3. **Auth Service** (`src/auth/auth.service.ts`)
- ✅ Updated all OTP generation calls (4 places):
  - `register()`
  - `createWithVerification()`
  - `resendVerificationOtp()`
  - `forgotPasswordWithOtp()`
- ✅ Now stores plain `otp` instead of `hashedOtp`

### 4. **Database Migration** 
- ✅ Created: `1730132400000-ChangeOtpToPlainText.ts`
- ✅ Changes column types from VARCHAR(64) → VARCHAR(10)
- ✅ Clears existing hashed OTPs (they won't work with new system)

---

## 🚀 How to Apply Changes

### Local Development:

1. **Run the migration:**
```bash
npm run migration:run
```

2. **Restart your server:**
```bash
npm run start:dev
```

3. **Test OTP generation:**
   - Register a new user
   - Check database: OTP should be plain 6-digit number like `123456`
   - Verify OTP: Should work with direct string comparison

### Production (Render):

Render will automatically run migrations on deployment when you push these changes.

**Or manually:**
```bash
npm run migration:run
```

---

## 🔍 Database Changes

### Before Migration:
```sql
verificationOtp VARCHAR(64)  -- e.g., "a7f9c3e2d4b5..." (hash)
resetOtp VARCHAR(64)         -- e.g., "9b2f1a8e6c4d..." (hash)
```

### After Migration:
```sql
verificationOtp VARCHAR(10)  -- e.g., "123456" (plain text)
resetOtp VARCHAR(10)         -- e.g., "789012" (plain text)
```

---

## ✅ Testing

### 1. **Check OTP in Database**
```sql
SELECT email, "verificationOtp", "verificationOtpExpiry" 
FROM public.users 
WHERE "verificationOtp" IS NOT NULL;
```

You should see:
```
email                    | verificationOtp | verificationOtpExpiry
------------------------|-----------------|----------------------
user@example.com         | 123456          | 2025-10-28 17:30:00
```

### 2. **Check Server Logs**
```
🔑 OTP for user@example.com: 123456
✅ OTP verification email sent
```

### 3. **Test Verification**
- Input: `123456`
- Database: `123456`
- Comparison: Direct string match
- Result: ✅ Success

---

## 📊 OTP Flow Now

```
1. User registers
   ↓
2. Generate OTP: "123456"
   ↓
3. Store in DB: "123456" (plain text)
   ↓
4. Send email: "Your code is 123456"
   ↓
5. User enters: "123456"
   ↓
6. Compare: input === stored (direct match)
   ↓
7. ✅ Verified!
```

---

## 🔒 Security Implications

### Before (Hashed):
- ✅ Database breach → OTPs still secure (hashed)
- ❌ Can't see OTP in database for support

### After (Plain Text):
- ❌ Database breach → Active OTPs visible
- ✅ Can see OTP in database for user support
- ✅ Easier debugging

**Mitigation:**
- OTPs expire in 10 minutes (short-lived)
- Implement rate limiting on verification attempts
- Monitor for unusual verification patterns
- Use `@Exclude()` decorator (OTPs not exposed in API responses)

---

## 🐛 Troubleshooting

### Migration Fails?
```bash
# Check current migrations
npm run migration:show

# Revert if needed
npm run migration:revert

# Try again
npm run migration:run
```

### OTPs Not Working?
1. Check column length: Should be 10, not 64
2. Check OTP format: Should be "123456", not hash
3. Clear old OTPs: `UPDATE users SET "verificationOtp" = NULL`

### Can't Login After Migration?
- Existing OTPs were cleared during migration
- Users need to request new OTPs
- New registrations will work immediately

---

## ✅ Summary

| Aspect | Before | After |
|--------|--------|-------|
| Storage | SHA-256 hash (64 chars) | Plain text (6 digits) |
| DB Column | VARCHAR(64) | VARCHAR(10) |
| Verification | Hash comparison | Direct string match |
| Visibility | Hidden (hash) | Visible in DB |
| Security | High | Medium |
| Debugging | Difficult | Easy |

**Changes Applied:** ✅ Complete
**Migration Ready:** ✅ Yes
**Backwards Compatible:** ❌ No (existing OTPs cleared)
