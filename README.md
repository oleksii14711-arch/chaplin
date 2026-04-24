# CHAPLIN

Онлайн-платформа мережі кінотеатрів **CHAPLIN** (Долина · Моршин · Стрий).

## Стек
- Next.js 14 (App Router) · TypeScript · Tailwind
- Supabase (Auth / Postgres / Storage) + RLS
- Prisma (DB ORM)
- Zod + React Hook Form
- LiqPay (оплата)
- Resend (email)
- Sentry (мінімально)

## Запуск локально

1. `cp .env.example .env` і заповни ключі (Supabase, LiqPay sandbox, Resend, `CRON_SECRET`).
2. Установи залежності:
   ```bash
   npm i
   ```
3. Застосуй схему БД у Supabase (через SQL editor) у такому порядку:
   - `supabase/schema.sql`
   - `supabase/policies.sql`
4. Згенеруй Prisma client і засій демо-дані:
   ```bash
   npx prisma generate
   npm run db:seed
   ```
5. `npm run dev` → http://localhost:3000

### Демо-акаунти
- Адмін: `admin@chaplin.ua` / `ChaplinAdmin!23`
- Користувач: `user@chaplin.ua` / `ChaplinUser!23`

## Деплой

- **Vercel** — додай змінні з `.env.example`, увімкни Vercel Cron (`vercel.json` вже налаштовано на `/api/cron/cleanup-holds` кожні 2 хв).
- **Supabase** — застосуй `schema.sql` + `policies.sql`, додай origin з Vercel у Auth Redirect URLs.
- **LiqPay** — в Merchant Settings вкажи server URL `https://<domain>/api/liqpay/callback`.
- **Resend** — підтверди домен для `RESEND_FROM`.

## Маршрути

Публічні: `/`, `/city/[slug]`, `/movies/[id]`, `/checkout/[sessionId]`
Акаунт: `/account`, `/account/orders/[id]`
Адмін: `/admin`, `/admin/movies`, `/admin/halls`, `/admin/sessions`, `/admin/orders`

## E2E

1. Зареєструватись.
2. Обрати місто → фільм → сеанс → місця.
3. Оплатити через LiqPay sandbox (тестова картка).
4. Перевірити `/account/orders/[id]`: статус `paid`, QR-квитки.
5. Лист з квитками від Resend.
6. Повторна спроба зайняти продане місце → помилка 409.
