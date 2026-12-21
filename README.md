# Readora Admin — لوحة تحكم الأدمن (React + Vite)

لوحة تحكم ويب لمشروع **Readora** (استعارة الكتب) بنفس الهوية البصرية لتطبيق الموبايل (أزرق، حواف دائرية، خط Inter).

## الصفحات
| الصفحة | المسار | الوظيفة |
|---|---|---|
| Sign in | `/login` | تسجيل دخول الأدمن (بدون إنشاء حساب، بدون ذكر Laravel) |
| Dashboard | `/` | أرقام سريعة + آخر الأوردرات + اختصارات |
| Edit account | `/profile` | تعديل الاسم/الإيميل وتغيير كلمة المرور (من صورة الأدمن أعلى اليمين) |
| Books | `/books` | قائمة + بحث (اسم/كمية/كاتب/سعر/ID) + فلتر تصنيف + صورة الغلاف عند hover على الاسم أو الـ ID |
| Create / Edit book | `/books/create` · `/books/:id/edit` | فورم بقيود (الكمية أرقام فقط، السعر رقم بخانتين عشريتين، التقييم 0–5، التصنيف من الباك، الصورة اختيارية) |
| حذف كتاب | — | نافذة تأكيد قبل الحذف |
| Categories | `/categories` | إضافة / تعديل / حذف تصنيف (نافذة منبثقة + تأكيد حذف) |
| Orders | `/orders` | قائمة الأوردرات + فلاتر |
| Edit order | `/orders/:id/edit` | تعديل حالة الدفع وحالة الطلب. **حالة الطلب لا ترجع للخلف** (preparation → sent → recipient) |

## 1) أين أضع الكود؟
1. فك الضغط في مجلد جديد مستقل، مثلاً `readora-admin/` (بجانب مشروع الباك، وليس داخله).
2. ضع صور Figma داخل `public/images/`:
   - `logo.svg` ← شعار Readora (يوجد شعار مؤقت، استبدله بالأصلي)
   - `login-cover.jpg` ← صورة المكتبة التي تظهر بجانب فورم الدخول (إن لم تُوجد يظهر تدرج أزرق)

## 2) كيف أشغّله؟
المطلوب: **Node.js 18 أو أحدث**.
```bash
npm install
npm run dev
```
افتح `http://localhost:5173`.

الإعداد الافتراضي في `.env` هو `VITE_USE_MOCK=true` أي **وضع تجريبي ببيانات وهمية بدون باك**:
الدخول: `admin@readora.app` / `12345678` (البيانات تُصفّر عند إعادة تحميل الصفحة).

للإنتاج: `npm run build` ينتج مجلد `dist/` (ارفعه على أي استضافة ستاتيك).
قبل البناء اضبط `VITE_API_URL` على الرابط الكامل للباك، مثل `https://api.readora.app/api`.

## 3) كيف أربطه بالباك الحقيقي؟
1. في `.env`: غيّر `VITE_USE_MOCK=false`، وضع عنوان الباك في `VITE_PROXY_TARGET` (مثل `http://127.0.0.1:8000`).
   في التطوير الطلبات تذهب إلى `/api` وVite يحوّلها للباك (لا مشاكل CORS).
2. عدّل مسارات الـ API إن اختلفت في **`src/config/endpoints.js`** (ملف واحد).
3. إن اختلفت أسماء الحقول عدّلها في **`src/services/mappers.js`** (ملف واحد).
4. إن اختلفت قيم الحالات عدّلها في **`src/constants/orders.js`**.

### شكل الباك المتوقع (الافتراضي)
| الوظيفة | الطلب |
|---|---|
| دخول | `POST /admin/login` `{email,password}` ← `{token, user:{id,name,email}}` |
| خروج | `POST /admin/logout` |
| الأدمن الحالي | `GET /admin/me` |
| تعديل الحساب | `PUT /admin/profile` `{name,email}` |
| تغيير كلمة المرور | `PUT /admin/password` `{current_password,password,password_confirmation}` |
| الكتب | `GET /admin/books?page&per_page&search&search_by&category_id` · `GET/DELETE /admin/books/{id}` · `POST /admin/books` (multipart) · `POST /admin/books/{id}` مع `_method=PUT` (multipart) |
| حقول الكتاب | `name, author, description, quantity, price, evaluation, category_id, image?` (+ `remove_image=1` عند حذف الصورة) |
| التصنيفات | `GET /admin/categories` (مصفوفة، ويمكن إضافة `books_count`) · `POST` · `PUT /{id}` · `DELETE /{id}` بحقل `name` |
| الأوردرات | `GET /admin/orders?page&per_page&search&order_status&payment_status` · `GET /admin/orders/{id}` · `PUT /admin/orders/{id}` `{payment_status, order_status}` |
| حقول الأوردر | `id, user (اسم أو كائن فيه name), order_status, payment_status, total_amount, address, payment_method` |

- الترقيم (pagination) بصيغة Laravel المعتادة (`data` + `meta` أو `total/current_page/per_page/last_page`).
- أخطاء التحقق `422` بصيغة `{ message, errors: { field: [..] } }` تظهر تحت الحقل المناسب تلقائياً.
- `401` يعيد الأدمن إلى صفحة الدخول تلقائياً.
- المصادقة بـ `Authorization: Bearer <token>`. إن كان الباك يعتمد كوكيز/سيشن عدّل ذلك في `src/services/http.js` فقط.

> مهم: منع رجوع حالة الطلب للخلف مطبّق في الواجهة، لكن يجب أن **يتحقق منه الباك أيضاً**. وحسب وصف المشروع على الباك أن يخصم كميات الكتب تلقائياً عند تحويل الطلب إلى "sent".

## بنية المشروع
```
src/
├─ config/        env.js (متغيرات البيئة) · endpoints.js (مسارات الباك)
├─ constants/     routes · orders (الحالات) · books (القيود) · app
├─ utils/         format · validators · inputFilters · storage
├─ services/      http.js (fetch الوحيد) · mappers.js · api/ (الباك الحقيقي) · mock/ (بيانات وهمية) · index.js
├─ context/       AuthContext · ToastContext
├─ hooks/         useRequest · useListParams · useDocumentTitle
├─ routes/        AppRoutes · guards (حماية الصفحات)
├─ components/
│   ├─ ui/        Button, TextInput, Select, Modal, DataTable, Pagination ... (قابلة لإعادة الاستخدام)
│   ├─ layout/    Sidebar, Topbar, UserMenu, PageHeader, AppLayout
│   ├─ books/ categories/ orders/ dashboard/   مكونات خاصة بكل قسم
├─ pages/         صفحة لكل شاشة
└─ styles/        variables.css (الألوان والقياسات) · base.css · patterns.css
```
- **تغيير الألوان/الهوية**: ملف واحد `src/styles/variables.css`.
- كل مكوّن له ملف CSS بجانبه، والصفحات لا تتحدث مع `fetch` مباشرة بل عبر `src/services`.
