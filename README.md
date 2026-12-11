# APEX Storefront — منصة المتجر للعملاء

الموقع الرسمي لمتجر **APEX** (اللغة العربية RTL والعملة بالجنيه المصري EGP).

## النشر السريع على Cloudflare Pages
1. اربط هذا المستودع في Cloudflare Pages.
2. **Build command:** `npm run build`
3. **Build output directory:** `dist`
4. أضف المتغيرات العامة من `.env.example` في إعدادات Environment Variables داخل Cloudflare Pages:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_API_BASE_URL` (رابط Cloudflare Workers الخلفي)
   - `VITE_STORE_DEFAULT_LOCALE=ar`

## التشغيل المحلي للاختبار
```bash
npm install
npm run dev
```
