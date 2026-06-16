# Servisni sledilnik (Service Status Tracker)

MVP aplikacija za sledenje statusu popravil v lokalnih servisih (kolesarske delavnice, mehanike …).

## Tehnologije

- **Next.js 16** (App Router)
- **Tailwind CSS**
- **Supabase** (PostgreSQL)
- **Twilio** (SMS)

## Hitri zagon (lokalno)

```bash
npm install
cp .env.local.example .env.local
# Uredite .env.local z vašimi Supabase in Twilio podatki
npm run dev
```

Odprite [http://localhost:3000](http://localhost:3000)

- **Nadzorna plošča:** `/dashboard` (geslo: `ADMIN_PASSWORD` iz `.env.local`)
- **Javno sledenje:** `/sledi/[public_id]`

## Supabase nastavitev

1. Ustvarite projekt na [supabase.com](https://supabase.com)
2. V **SQL Editor** poženite vsebino datoteke `supabase/schema.sql`
3. V **Settings → API** kopirajte URL, anon key in service role key v `.env.local`

## Deploy (GitHub + Vercel)

1. Potisnite kodo na GitHub
2. V Vercel uvozite repozitorij
3. Dodajte vse spremenljivke okolja iz `.env.local.example`
4. Nastavite `NEXT_PUBLIC_APP_URL` na vašo Vercel domeno
5. Nastavite `SMS_DISABLED=false` ko imate Twilio
