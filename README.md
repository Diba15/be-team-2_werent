# WeRent Backend

Project backend untuk fitur Review Page WeRent, dibangun pakai Express.js + Prisma + PostgreSQL. README ini isinya panduan struktur, arsitektur, dan aturan main tim BE — wajib dibaca dulu sebelum mulai ngoding, biar nggak nanya-nanya hal yang sebenernya udah ada jawabannya di sini dan nggak kena revisi pas PR review.

---

## Stack

| Library / Tool | Kegunaan                                     |
| -------------- | -------------------------------------------- |
| Node.js        | Runtime environment                          |
| Express.js     | Web framework & routing                      |
| PostgreSQL     | Relational database                          |
| Prisma ORM     | Query builder, schema modeling, & migrations |
| Cors & Dotenv  | Cross-origin config & environment variables  |

---

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Salin `.env.example` menjadi `.env` lalu sesuaikan `DATABASE_URL` dengan kredensial Neon DB kamu:

   ```bash
   cp .env.example .env
   ```

3. Generate Prisma Client, jalankan migrasi database, dan isi data awal (seed):

   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   npm run prisma:seed
   ```

4. Jalankan server development:

   ```bash
   npm run dev
   ```

Server akan berjalan di `http://localhost:3000` (atau sesuai `PORT` di `.env`).

---

## Struktur Folder

```text
be-team-2_werent/
├── prisma/
│   ├── migrations/              # History migrasi SQL PostgreSQL
│   ├── schema.prisma            # Definisi model Product & Review
│   └── seed.js                  # Data dummy awal (2 produk + 15 review)
├── src/
│   ├── config/
│   │   └── prisma.js            # Konfigurasi / singleton PrismaClient
│   ├── lib/
│   │   └── prisma.js            # Instance PrismaClient (@prisma/adapter-pg)
│   ├── middlewares/
│   │   └── errorHandler.js      # Global error handler (format JSON seragam)
│   ├── modules/
│   │   ├── products/            # Detail produk, total review, & rata-rata rating
│   │   │   ├── product.route.js
│   │   │   ├── product.controller.js
│   │   │   └── product.service.js
│   │   └── reviews/             # List review (cursor pagination) & create review
│   │       ├── review.route.js
│   │       ├── review.controller.js
│   │       └── review.service.js
│   ├── routes/
│   │   └── index.js             # Root & health check route (`/` & `/health`)
│   ├── utils/
│   │   └── response.js          # Helper format response ({ success, message, data })
│   ├── app.js                   # Setup Express, CORS, JSON parser, & daftar routes
│   └── server.js                # Entry point menjalankan server (PORT)
├── .env                         # DATABASE_URL & PORT (jangan di-commit!)
├── .env.example                 # Template .env untuk anggota tim
├── .gitignore
├── package.json
├── prisma7.config.ts            # Konfigurasi Prisma 7 (schema, migrations, seed)
└── README.md
```

---

## Scripts

| Script                    | Fungsi                                             |
| ------------------------- | -------------------------------------------------- |
| `npm run dev`             | Menjalankan server dengan `node --watch`           |
| `npm start`               | Menjalankan server production (`node src/server.js`) |
| `npm run prisma:generate` | Generate ulang Prisma Client                       |
| `npm run prisma:migrate`  | Menjalankan migrasi database (`prisma migrate deploy`) |
| `npm run prisma:seed`     | Mengisi database dengan data dummy `prisma/seed.js` |
| `npm run prisma:studio`   | Membuka Prisma Studio untuk inspeksi database      |

---

## Arsitektur & Aturan Main Tim BE

- **Pemisahan Layer (`route` -> `controller` -> `service`)**:
  - `*.route.js`: hanya mendaftarkan endpoint dan middleware.
  - `*.controller.js`: handle `req`/`res`, validasi input, dan memanggil service.
  - `*.service.js`: berisi business logic dan query Prisma.
- **Format Response Seragam**: Gunakan helper di `src/utils/response.js` dan lempar error ke `errorHandler.js` agar response konsisten.
- **Prisma Singleton**: Selalu import `prisma` dari satu instance yang sudah dikonfigurasi, jangan buat `new PrismaClient()` berulang-ulang di setiap file.
- **Environment Variables**: Jangan pernah commit `.env`. Jika menambah variable baru, wajib update `.env.example`.

---

## API Documentation

- Postman docs (web): https://documenter.getpostman.com/view/53144852/2sBYPy3XHB
- Postman collection: `WeRent.postman_collection.json` (import ke Postman buat run tests lokal)

Import collection, set base URL ke `http://localhost:3000`, Run Collection buat jalanin semua test.
