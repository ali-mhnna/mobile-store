# متجر الهواتف — Mobile Store

تطبيق متجر إلكتروني كامل للهواتف المحمولة، عربي بالكامل وبتخطيط RTL: واجهة تسوّق للعميل، سلة وطلبات دفع عند الاستلام، ولوحة إدارة كاملة (إحصائيات، منتجات، علامات تجارية، طلبات، مستخدمون).

يتكوّن المشروع من تطبيقين مستقلين داخل مجلد واحد:

| المجلد | التقنية | الدور |
| --- | --- | --- |
| `backend/` | Laravel 12 + Sanctum 4 (PHP 8.2+) | REST API تحت `/api/v1` |
| `frontend/` | Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS 4 | واجهة المتجر ولوحة الإدارة |

---

## المحتويات

- [المزايا](#المزايا)
- [المعمارية](#المعمارية)
- [المتطلبات](#المتطلبات)
- [طريقة التشغيل](#طريقة-التشغيل)
- [إعدادات البيئة (.env)](#إعدادات-البيئة-env)
- [حسابات تجريبية](#حسابات-تجريبية)
- [أوامر مفيدة](#أوامر-مفيدة)
- [نهايات الـAPI](#نهايات-الـapi)
- [قيود معروفة](#قيود-معروفة)

---

## المزايا

**واجهة العميل**

- الصفحة الرئيسية (Hero، العلامات التجارية، منتجات مميزة، مزايا المتجر).
- تصفّح المنتجات: بحث، تصفية بالعلامة، ترتيب، ترقيم صفحات.
- صفحة منتج بالمواصفات (رام/تخزين/لون/شاشة/كاميرا/بطارية)، اختيار الكمية، منتجات مشابهة.
- سلة مشتريات محفوظة في قاعدة البيانات لكل مستخدم.
- إتمام الطلب بالدفع عند الاستلام (COD) وشاشة تأكيد.
- «طلباتي» مع Timeline لحالة الطلب وإمكانية الإلغاء.
- تسجيل حساب ودخول/خروج بجلسة كوكيز (Sanctum SPA).

**لوحة الإدارة** (`/admin`)

- إحصائيات عامة (مبيعات، طلبات، مستخدمون، مخزون).
- إدارة الطلبات: عرض، تفاصيل، تغيير الحالة.
- إدارة المنتجات: إضافة/تعديل/حذف مع رفع صورة ومواصفات.
- إدارة العلامات التجارية: إضافة/تعديل/حذف مع رفع شعار.
- إدارة المستخدمين: تغيير الأدوار وحذف الحسابات (مع قيود حماية).

---

## المعمارية

```
mobile store/
├── backend/                     # Laravel API
│   ├── app/
│   │   ├── Http/Controllers/Api/V1/        # متحكمات رقيقة (Controller → Service → Resource)
│   │   │   └── Admin/                      # متحكمات لوحة الإدارة
│   │   ├── Http/Requests/                  # التحقق من المدخلات لكل عملية
│   │   ├── Http/Resources/                 # شكل استجابة الـAPI
│   │   ├── Http/Middleware/                # ForceJsonResponse، EnsureUserIsAdmin
│   │   ├── Models/                         # User, Brand, Product, Cart, CartItem, Order, OrderItem
│   │   ├── Services/                       # كل منطق العمل + AdminStatsService
│   │   ├── Policies/                       # OrderPolicy (ملكية الطلب)
│   │   └── Enums/                          # UserRole, OrderStatus
│   ├── database/migrations/                 # الجداول
│   ├── database/seeders/DatabaseSeeder.php  # بيانات عرض: 3 علامات و9 منتجات
│   ├── routes/api.php                       # كل النهايات (prefix /api/v1)
│   ├── config/                              # cors, sanctum, session, filesystems …
│   └── tests/                               # اختبارات الميزات
│
└── frontend/                    # Next.js
    ├── src/app/(shop)/           # صفحات المتجر: الرئيسية، المنتجات، السلة، الدفع، الطلبات، الدخول
    ├── src/app/admin/            # صفحات لوحة الإدارة
    ├── src/services/api/         # عميل axios + دوال API لكل مجال
    ├── src/hooks/                # useApiQuery, useProducts, useCart, useOrders, useAdmin …
    ├── src/stores/               # zustand: auth.store, cart.store
    ├── src/components/           # shop / cart / checkout / orders / admin / auth / layout / ui
    ├── src/lib/                  # التنسيق، الأخطاء، تسميات الحالات، الثوابت
    └── next.config.ts            # rewrites للـAPI + remotePatterns للصور
```

### قرارات تقنية مهمة

- **الـAPI يُمرَّر عبر نفس أصل الواجهة.** `frontend/next.config.ts` يعيد توجيه `/api/v1/*` و`/sanctum/csrf-cookie` إلى Laravel (`API_PROXY_TARGET`)، لذلك تعمل كوكيز الجلسة سواء فُتح الموقع على `localhost` أو `127.0.0.1`. أي طلب جديد في الواجهة يجب أن يستخدم المسار النسبي `/api/v1` من `src/services/api/client.ts` وليس عنواناً مطلقاً.
- **المصادقة بكوكيز httpOnly وليست Bearer.** تسجيل الدخول يبدأ بـ`GET /sanctum/csrf-cookie` ثم يُرسل `X-XSRF-TOKEN`، و`auth.store` يحفظ بيانات المستخدم في الذاكرة فقط ويجلبها من `/auth/me`.
- **رفع الملفات مع `FormData`** يستخدم `POST` مع `_method=PUT` في تحديث المنتج/العلامة.
- **الصور:** `products.image` و`brands.logo` يخزّنان مساراً نسبياً، ويحوّله الـModel إلى رابط مطلق عبر `asset('storage/…')`.

---

## المتطلبات

- **PHP 8.2+** مع إضافات `pdo_mysql`, `mbstring`, `openssl`, `fileinfo`, `gd` أو `imagick` (المشروع يعمل على XAMPP).
- **Composer 2**.
- **MySQL 8** (قاعدة البيانات المستخدمة في التطوير: `mobile-store`).
- **Node.js 20+** و**npm**.
- Git.

---

## طريقة التشغيل

### 1) الباك إند (Laravel)

```bash
cd backend

# 1. الاعتماديات
composer install

# 2. ملف البيئة (لا يُرفع إلى Git)
cp .env.example .env
php artisan key:generate

# 3. عدّل بيانات قاعدة البيانات في .env (انظر القسم التالي)، ثم أنشئ القاعدة:
#    CREATE DATABASE `mobile-store` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# 4. الجداول + بيانات العرض
php artisan migrate:fresh --seed

# 5. رابط الصور المرفوعة (مرة واحدة)
php artisan storage:link

# 6. التشغيل
php artisan serve --host=127.0.0.1 --port=8000
```

الـAPI سيكون على `http://127.0.0.1:8000/api/v1`، وتوثيق Scramble على `/docs/api`.

### 2) الفرونت إند (Next.js)

```bash
cd frontend

npm install
cp .env.example .env.local

npm run dev -- --hostname 127.0.0.1 --port 3000
```

افتح `http://127.0.0.1:3000` (أو `http://localhost:3000`).

> شغّل الباك إند **قبل** الفرونت إند، لأن Next يمرّر طلبات `/api/v1` إليه.

### 3) الاختبارات والفحوصات

```bash
# الباك إند
cd backend && php artisan test

# الفرونت إند
cd frontend
npx tsc --noEmit
npx eslint src --max-warnings=0
npm run build      # لا تشغّله أثناء عمل next dev
```

---

## إعدادات البيئة (.env)

### `backend/.env`

الملف مستثنى من Git. القيم المهمة للمشروع (ما عدا الأسرار):

```dotenv
APP_ENV=local
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=mobile-store
DB_USERNAME=root
DB_PASSWORD=            # ضع كلمة مرور قاعدة البيانات عندك — لا ترفعها

SESSION_DRIVER=database
SESSION_LIFETIME=120
SESSION_DOMAIN=null

FRONTEND_URL=http://localhost:3000,http://127.0.0.1:3000
SANCTUM_STATEFUL_DOMAINS=127.0.0.1:3000,localhost:3000
```

- `APP_KEY` يُولَّد بـ`php artisan key:generate` (سري، لا يُرفع).
- `APP_URL` يُستخدم لبناء روابط الصور عبر `asset()`، فاجعله عنوان الباك إند الفعلي.
- `SANCTUM_STATEFUL_DOMAINS` و`FRONTEND_URL` يجب أن يطابقا أصل الواجهة، وإلا رجع 419/401 عند تسجيل الدخول.

### `frontend/.env.local`

```dotenv
NEXT_PUBLIC_API_URL=/api/v1
API_PROXY_TARGET=http://127.0.0.1:8000
```

---

## حسابات تجريبية

تأتي من `DatabaseSeeder` (`php artisan migrate:fresh --seed`):

| الدور | البريد | كلمة المرور |
| --- | --- | --- |
| أدمن | `admin@mobistore.test` | `password` |
| عميل | `customer@mobistore.test` | `password` |

> غيّرها أو احذفها قبل أي بيئة إنتاج.

---

## أوامر مفيدة

| الأمر | الوظيفة |
| --- | --- |
| `php artisan migrate:fresh --seed` | إعادة بناء الجداول مع بيانات العرض |
| `php artisan storage:link` | ربط `public/storage` بمجلد الرفع |
| `php artisan test` | تشغيل اختبارات الباك إند |
| `php artisan route:list` | عرض كل المسارات |
| `npm run dev` | تشغيل Next.js للتطوير |
| `npm run build && npm start` | بناء وتشغيل نسخة الإنتاج للواجهة |

---

## نهايات الـAPI

كل المسارات تحت `/api/v1`.

**عامة**

```
POST   /auth/register            (throttle:login)
POST   /auth/login               (throttle:login)
GET    /brands
GET    /products
GET    /products/{slug}
```

**تحتاج مصادقة (`auth:sanctum`)**

```
GET    /auth/me
POST   /auth/logout

GET    /cart
POST   /cart/items
PUT    /cart/items/{item}
DELETE /cart/items/{item}

GET    /orders
GET    /orders/{order}
POST   /orders
PATCH  /orders/{order}/cancel
```

**لوحة الإدارة (`auth:sanctum` + `admin`)**

```
GET    /admin/stats

GET    /admin/users
PUT    /admin/users/{user}/role
DELETE /admin/users/{user}

GET    /admin/brands
POST   /admin/brands
PUT    /admin/brands/{brand}
DELETE /admin/brands/{brand}

GET    /admin/products
POST   /admin/products
PUT    /admin/products/{product}
POST   /admin/products/{product}        # بديل PUT لرفع الملفات
DELETE /admin/products/{product}

GET    /admin/orders
GET    /admin/orders/{order}
PATCH  /admin/orders/{order}/status
```

حدود الطلبات: `api` = 60 طلب/دقيقة، و`login` = 5/دقيقة.

---

## قيود معروفة

- المشروع مُهيّأ للتطوير المحلي فقط: لا HTTPS ولا نطاقات حقيقية ولا إعداد إنتاج.
- `dangerouslyAllowLocalIP` في `next.config.ts` مطلوب لأن الصور تُخدم من `127.0.0.1`؛ يجب إزالته إذا انتقلت الصور إلى نطاق عام.
- لا تشغّل `npm run build` أثناء عمل `next dev` (يُفسد مجلد `.next`)؛ الحل حذف `.next` وإعادة تشغيل dev.
- رسائل أخطاء الـAPI إنجليزية بينما نصوص الواجهة عربية.
- المنتجات المزروعة في الـSeeder بلا صور (`image = ''`) وتُعرض برسم موحّد للجهاز.
