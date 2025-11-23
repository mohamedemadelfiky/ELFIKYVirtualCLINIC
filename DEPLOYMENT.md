# دليل النشر على Cloudflare Pages

## المتطلبات الأساسية

### 1. حساب Cloudflare
- قم بإنشاء حساب مجاني على [Cloudflare](https://dash.cloudflare.com/sign-up)
- سجل الدخول إلى لوحة التحكم

### 2. الحصول على API Token
1. اذهب إلى [Cloudflare API Tokens](https://dash.cloudflare.com/profile/api-tokens)
2. اضغط على "Create Token"
3. استخدم قالب "Edit Cloudflare Workers"
4. أو أنشئ token مخصص بالصلاحيات التالية:
   - Account - Cloudflare Pages: Edit
   - Account - D1: Edit
   - Zone - Workers Scripts: Edit

### 3. إعداد البيئة المحلية
```bash
# تسجيل الدخول إلى Cloudflare
export CLOUDFLARE_API_TOKEN="your-api-token-here"
npx wrangler login

# أو استخدم wrangler whoami للتحقق
npx wrangler whoami
```

## خطوات النشر

### الخطوة 1: إنشاء قاعدة بيانات D1

```bash
# إنشاء قاعدة البيانات للإنتاج
npx wrangler d1 create webapp-production

# ستحصل على output مثل:
# ✅ Successfully created DB 'webapp-production'
# 
# [[d1_databases]]
# binding = "DB"
# database_name = "webapp-production"
# database_id = "xxxx-xxxx-xxxx-xxxx"

# انسخ database_id وضعه في wrangler.jsonc
```

### الخطوة 2: تحديث wrangler.jsonc

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "webapp",
  "compatibility_date": "2025-11-22",
  "pages_build_output_dir": "./dist",
  "compatibility_flags": ["nodejs_compat"],
  "d1_databases": [
    {
      "binding": "DB",
      "database_name": "webapp-production",
      "database_id": "ضع-database-id-هنا"  // استبدل هذا بالـ ID الحقيقي
    }
  ]
}
```

### الخطوة 3: تطبيق Migrations والبيانات

```bash
# تطبيق migrations على قاعدة البيانات الإنتاجية
npx wrangler d1 migrations apply webapp-production

# إضافة البيانات الأولية
npx wrangler d1 execute webapp-production --file=./seed.sql

# التحقق من البيانات
npx wrangler d1 execute webapp-production --command="SELECT COUNT(*) FROM symptoms"
npx wrangler d1 execute webapp-production --command="SELECT COUNT(*) FROM diagnoses"
```

### الخطوة 4: البناء والنشر

```bash
# بناء المشروع
npm run build

# إنشاء مشروع Cloudflare Pages
npx wrangler pages project create webapp \
  --production-branch main \
  --compatibility-date 2025-11-22

# النشر
npx wrangler pages deploy dist --project-name webapp

# أو استخدم الأمر المختصر
npm run deploy:prod
```

### الخطوة 5: التحقق من النشر

بعد النشر الناجح، ستحصل على:
- Production URL: `https://webapp.pages.dev`
- Branch URL: `https://main.webapp.pages.dev`

اختبر الروابط:
```bash
curl https://webapp.pages.dev
curl https://webapp.pages.dev/api/symptoms
curl https://webapp.pages.dev/api/questions
```

## إعداد Domain مخصص (اختياري)

### 1. إضافة Domain
```bash
npx wrangler pages domain add yourdomain.com --project-name webapp
```

### 2. تحديث DNS
أضف CNAME record في DNS:
- Name: `@` أو `www`
- Target: `webapp.pages.dev`

## إدارة المشروع

### عرض المشاريع
```bash
npx wrangler pages project list
```

### عرض Deployments
```bash
npx wrangler pages deployment list --project-name webapp
```

### حذف Deployment
```bash
npx wrangler pages deployment delete <deployment-id> --project-name webapp
```

## تحديث المشروع

عند إجراء تغييرات:

```bash
# 1. تعديل الملفات
# 2. البناء
npm run build

# 3. النشر
npx wrangler pages deploy dist --project-name webapp
```

## إدارة قاعدة البيانات

### عرض الجداول
```bash
npx wrangler d1 execute webapp-production \
  --command="SELECT name FROM sqlite_master WHERE type='table'"
```

### استعلامات مخصصة
```bash
# عدد الأعراض
npx wrangler d1 execute webapp-production \
  --command="SELECT COUNT(*) as total FROM symptoms"

# عدد التشخيصات
npx wrangler d1 execute webapp-production \
  --command="SELECT COUNT(*) as total FROM diagnoses"

# آخر 5 جلسات
npx wrangler d1 execute webapp-production \
  --command="SELECT * FROM patient_sessions ORDER BY created_at DESC LIMIT 5"
```

### تحديث البيانات
```bash
# إضافة عرض جديد
npx wrangler d1 execute webapp-production \
  --command="INSERT INTO symptoms (name_ar, name_en, category, severity) VALUES ('عرض جديد', 'New symptom', 'general', 1)"
```

## استكشاف الأخطاء

### خطأ: "Authentication error"
```bash
# تأكد من تسجيل الدخول
npx wrangler whoami

# إعادة تسجيل الدخول
npx wrangler logout
npx wrangler login
```

### خطأ: "Database not found"
```bash
# تحقق من وجود قاعدة البيانات
npx wrangler d1 list

# تحقق من database_id في wrangler.jsonc
```

### خطأ: "Build failed"
```bash
# نظف وأعد البناء
rm -rf dist .wrangler node_modules
npm install
npm run build
```

### خطأ: "Migration already applied"
```bash
# عرض الـ migrations المطبقة
npx wrangler d1 migrations list webapp-production

# لإعادة تطبيق migrations (خطر!)
# يفضل عمل backup أولاً
```

## الأمان

### متغيرات البيئة
لإضافة متغيرات سرية:

```bash
# إضافة secret
npx wrangler pages secret put API_KEY --project-name webapp

# عرض secrets
npx wrangler pages secret list --project-name webapp

# حذف secret
npx wrangler pages secret delete API_KEY --project-name webapp
```

### CORS
تم إعداد CORS في الكود للـ API routes:
```typescript
app.use('/api/*', cors())
```

## Monitoring

### عرض Logs
```bash
# في الوقت الفعلي
npx wrangler pages deployment tail --project-name webapp

# آخر logs
npx wrangler pages deployment list --project-name webapp
```

### Analytics
- اذهب إلى Cloudflare Dashboard
- اختر Pages > webapp
- تبويب Analytics لعرض الإحصائيات

## Backup

### Backup قاعدة البيانات
```bash
# تصدير البيانات
npx wrangler d1 execute webapp-production \
  --command=".dump" > backup-$(date +%Y%m%d).sql

# استيراد من backup
npx wrangler d1 execute webapp-production --file=backup-20241122.sql
```

### Backup الملفات
```bash
# إنشاء archive
tar -czf webapp-backup-$(date +%Y%m%d).tar.gz \
  --exclude=node_modules \
  --exclude=dist \
  --exclude=.wrangler \
  .
```

## الخطوات التالية

بعد النشر الناجح:

1. ✅ اختبر جميع الوظائف
2. ✅ تحقق من API endpoints
3. ✅ اختبر التشخيص بحالات مختلفة
4. ✅ شارك الرابط مع المستخدمين
5. ⚠️ راقب الأداء والأخطاء
6. 🔄 حدّث البيانات بانتظام

## الدعم الفني

للمساعدة:
- [Cloudflare Docs](https://developers.cloudflare.com/pages/)
- [Wrangler Docs](https://developers.cloudflare.com/workers/wrangler/)
- [D1 Docs](https://developers.cloudflare.com/d1/)
- [Hono Docs](https://hono.dev/)

---
**ملاحظة**: احتفظ بنسخة من API Token في مكان آمن
