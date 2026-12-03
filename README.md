# WeRent Backend

Project backend untuk fitur Review Page WeRent, dibangun pakai Express.js + Prisma + PostgreSQL. README ini isinya panduan struktur, arsitektur, dan aturan main tim BE — wajib dibaca dulu sebelum mulai ngoding, biar nggak nanya-nanya hal yang sebenernya udah ada jawabannya di sini dan nggak kena revisi pas PR review.

---

## Stack

| Library / Tool | Kegunaan                                      |
| -------------- | --------------------------------------------- |
| Node.js        | Runtime environment                           |
| Express.js     | Web framework & routing                       |
| PostgreSQL     | Relational database                           |
| Prisma ORM     | Query builder, schema modeling, & migrations  |
| Zod            | Validasi request body & query parameters      |
| Cors & Dotenv  | Cross-origin config & environment variables   |

---

## Setup

```bash
npm install
