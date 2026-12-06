import prisma from '../src/lib/prisma.js';

async function main() {
  // Bersihkan data lama kalau seed dijalankan ulang
  await prisma.review.deleteMany();
  await prisma.product.deleteMany();

  // Produk 1: Ada 15 review (untuk demo rating, total review, & infinite scroll)
  const sampleReviews = [
    { rating: 5, comment: 'This black kaftan is a wardrobe staple for me now! The quality is outstanding.' },
    { rating: 4, comment: 'Bahannya adem dan jatuhnya bagus banget pas dipakai acara formal.' },
    { rating: 5, comment: 'Detail bordirnya rapi, pengiriman juga tepat waktu.' },
    { rating: 3, comment: 'Modelnya bagus, tapi agak kepanjangan dikit di aku.' },
    { rating: 5, comment: 'Suka banget! Bakal sewa di WeRent lagi buat kondangan bulan depan.' },
    { rating: 4, comment: 'Kainnya nyaman di kulit dan tidak menerawang.' },
    { rating: 5, comment: 'Pelayanan admin ramah, baju datang dalam kondisi bersih dan wangi.' },
    { rating: 2, comment: 'Agak kebesaran di bagian lengan, tapi overall masih oke.' },
    { rating: 5, comment: 'Sesuai ekspektasi dan foto produk!' },
    { rating: 4, comment: 'Recommended banget buat yang cari outfit simpel tapi elegan.' },
    { rating: 5, comment: 'Jahitannya kuat dan kualitas bahannya premium.' },
    { rating: 4, comment: 'Proses pengembalian bajunya juga gampang.' },
    { rating: 5, comment: 'Dapet banyak pujian pas pakai kaftan ini!' },
    { rating: 3, comment: 'Cukup bagus, cuma pengiriman agak telat beberapa jam.' },
    { rating: 5, comment: 'Worth every penny, pasti repeat order.' },
  ];

  const totalReviews = sampleReviews.length;
  const avgRating = Number(
    (sampleReviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1)
  );

  await prisma.product.create({
    data: {
      id: 1,
      name: 'Black Kaftan with Embellishment',
      description: 'Elegant black kaftan with gold embroidery.',
      rentalPricePerDay: 300000,
      ratingAvg: avgRating,
      reviewCount: totalReviews,
      reviews: {
        create: sampleReviews,
      },
    },
  });

  // Produk 2: 0 review (untuk demo empty state "Be the first to review")
  await prisma.product.create({
    data: {
      id: 2,
      name: 'Ivory Silk Kebaya',
      description: 'Modern silk kebaya for formal events.',
      rentalPricePerDay: 250000,
      ratingAvg: 0,
      reviewCount: 0,
    },
  });

  // Sinkronkan sequence id agar insert berikutnya tidak bentrok dengan id eksplisit
  await prisma.$executeRawUnsafe(
    `SELECT setval(pg_get_serial_sequence('products', 'id'), COALESCE((SELECT MAX(id) FROM products), 1));`
  );

  console.log('Seed data berhasil dibuat!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
