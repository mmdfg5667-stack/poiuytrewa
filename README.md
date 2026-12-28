# NewYork Node Fixed
نسخه اصلاح‌شده پنل مدیریت Node.js برای Railway.

## راه‌اندازی
در Railway متغیرهای زیر را تنظیم کن:
- `ADMIN_USER`: نام کاربری مدیر
- `ADMIN_PASSWORD`: رمز قوی با حداقل ۱۶ نویسه

یک Volume به مسیر `/app/storage` متصل کن تا داده‌ها حفظ شوند.

## فایل‌ها
- `app/server.js`: سرور و مسیرهای وب
- `app/auth.js`: ورود و نشست مدیر
- `app/routes/api.js`: API مدیریتی
- `app/store.js`: ذخیره‌سازی
- `public/`: صفحات و فایل‌های رابط کاربری

## بررسی سلامت
`GET /health`

این پروژه پنل مدیریت عمومی است و موتور پروکسی، VLESS، XHTTP یا تونل اجرا نمی‌کند.
