# صراحة — Saraha

تطبيق رسائل مجهولة: React (Vite) + Express + MongoDB، في مشروع واحد جاهز لـ Vercel.

```
api/index.js      ← نقطة دخول الـ API على Vercel (Serverless Function)
server/           ← كود الباك اند (Express + Mongoose)
src/              ← الفرونت اند (React)
```

## المتغير الوحيد المطلوب

| الاسم | القيمة |
| --- | --- |
| `MONGODB_URI` | لينك MongoDB Atlas بتاعك |

مفيش JWT secrets ولا Redis ولا SMTP: الأسرار بتتولد تلقائيًا وتتخزن في الداتابيز أول مرة.

## النشر على Vercel

1. ارفع المشروع على GitHub (ملف `.env` متجاهَل في `.gitignore`).
2. في Vercel: **Add New → Project** واختار الريبو. الـ Framework هيتعرف تلقائي (Vite).
3. من **Environment Variables** ضيف `MONGODB_URI`.
4. اعمل Deploy.
5. في MongoDB Atlas من **Network Access** ضيف `0.0.0.0/0` (Vercel مالوش IP ثابت).

## التشغيل محليًا

```bash
npm install
cp .env.example .env     # حط لينك MongoDB
npm run dev              # الفرونت والـ API على http://localhost:5173
```

## الـ API

| Method | Path | وصف |
| --- | --- | --- |
| POST | `/api/user/create` | حساب جديد |
| POST | `/api/user/login` | دخول (`iden` = إيميل أو username) |
| GET | `/api/user/me` | بياناتي |
| GET | `/api/user/refreshtoken` | access token جديد (Bearer refresh) |
| GET | `/api/user/profile/:username` | بيانات الصفحة العامة |
| POST | `/api/user/upload` | صورة البروفايل (`image`) |
| POST | `/api/user/logout` · `/api/user/logoutall` | خروج |
| POST | `/api/message/send` | رسالة مجهولة (`to`, `content`, `images`) |
| GET | `/api/message/getmessages` | رسايلي |
| DELETE | `/api/message/:id` | حذف رسالة |
| GET | `/api/files/:id` | عرض صورة |
