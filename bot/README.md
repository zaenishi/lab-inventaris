# Bot WhatsApp

Layanan Node.js terpisah (butuh proses yang selalu menyala). Panel admin di /inventaris/bot mengendalikannya lewat database yang sama.

```bash
cd bot
cp .env.example .env     # isi SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY
npm install
npm run dev
```
Deploy: Fly.io, Railway, atau VPS memakai `Dockerfile` ini. Jalankan satu instance saja. Panduan lengkap ada di ../DEPLOYMENT.md.
