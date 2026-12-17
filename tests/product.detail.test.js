import { describe, it, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { getProductDetail } from '../src/modules/products/product.service.js';

const MOCK_PRODUCTS = [
  {
    id: 1,
    name: 'Black Kaftan with Embellishment',
    description: 'Kaftan hitam elegan untuk acara formal.',
    rentalPricePerDay: '300000.00',
    ratingAvg: '4.3',
    reviewCount: 3,
    createdAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 2,
    name: 'Silk Dress Cream',
    description: 'Gaun sutra warna krem.',
    rentalPricePerDay: '250000.00',
    ratingAvg: '0.0',
    reviewCount: 0,
    createdAt: '2026-12-02T00:00:00.000Z',
  },
  {
    id: 3,
    name: 'Linen Blazer',
    description: 'Blazer linen santai.',
    rentalPricePerDay: '150000.00',
    ratingAvg: '3.0',
    reviewCount: 1,
    createdAt: '2026-12-03T00:00:00.000Z',
  },
];

const MOCK_REVIEWS = [
  {
    id: 10,
    productId: 1,
    rating: 5,
    comment: 'Bahannya jatuh dan nyaman banget.',
    createdAt: '2026-12-05T10:00:00.000Z',
  },
  {
    id: 11,
    productId: 1,
    rating: 3,
    comment: 'Agak pas di pinggang.',
    createdAt: '2026-12-04T10:00:00.000Z',
  },
  {
    id: 12,
    productId: 1,
    rating: 5,
    comment: 'Sangat rapi dan wangi saat datang.',
    createdAt: '2026-12-03T10:00:00.000Z',
  },
  {
    id: 20,
    productId: 3,
    rating: 3,
    comment: 'Cukup oke.',
    createdAt: '2026-12-03T11:00:00.000Z',
  },
];

function createMockPrismaClient() {
  return {
    product: {
      async findUnique({ where }) {
        return MOCK_PRODUCTS.find((p) => p.id === where.id) ?? null;
      },
    },
    review: {
      async aggregate({ where }) {
        const rows = MOCK_REVIEWS.filter((r) => r.productId === where.productId);
        if (rows.length === 0) {
          return {
            _avg: { rating: null },
            _count: { rating: 0 },
          };
        }
        const sum = rows.reduce((acc, r) => acc + r.rating, 0);
        return {
          _avg: { rating: sum / rows.length },
          _count: { rating: rows.length },
        };
      },
      async findMany({ where }) {
        return MOCK_REVIEWS.filter(
          (r) => r.productId === where.productId && r.rating === where.rating
        );
      },
    },
  };
}

describe('GET /api/products/:id (Detail Produk, Rating Aggregate & Top Review)', () => {
  let server;
  let baseUrl;

  before(async () => {
    server = app.listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  afterEach(() => {
    delete app.locals.prisma;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it('mengembalikan format { success, message, data } dengan ratingAvg 1 desimal & topReview random rating 5', async () => {
    app.locals.prisma = createMockPrismaClient();

    const res = await fetch(`${baseUrl}/api/products/1`);
    assert.equal(res.status, 200);
    const body = await res.json();

    assert.equal(body.success, true);
    assert.equal(body.message, 'Product detail retrieved successfully');
    assert.equal(body.data.id, 1);
    assert.equal(body.data.name, 'Black Kaftan with Embellishment');
    assert.equal(body.data.rentalPricePerDay, 300000);
    // (5 + 3 + 5) / 3 = 4.333... -> dibulatkan 1 desimal jadi 4.3
    assert.equal(body.data.ratingAvg, 4.3);
    assert.equal(body.data.reviewCount, 3);
    assert.ok(body.data.topReview !== null);
    assert.equal(body.data.topReview.rating, 5);
    assert.ok([10, 12].includes(body.data.topReview.id));
  });

  it('mengembalikan ratingAvg null dan reviewCount 0 jika belum ada review', async () => {
    app.locals.prisma = createMockPrismaClient();

    const res = await fetch(`${baseUrl}/api/products/2`);
    assert.equal(res.status, 200);
    const body = await res.json();

    assert.equal(body.success, true);
    assert.equal(body.data.ratingAvg, null);
    assert.equal(body.data.reviewCount, 0);
    assert.equal(body.data.topReview, null);
  });

  it('mengembalikan topReview null jika ada review tapi belum ada yang rating 5', async () => {
    const data = await getProductDetail({ productId: 3 }, createMockPrismaClient());

    assert.equal(data.ratingAvg, 3);
    assert.equal(data.reviewCount, 1);
    assert.equal(data.topReview, null);
  });

  it('menolak parameter id yang tidak valid dengan status 400', async () => {
    app.locals.prisma = createMockPrismaClient();

    const res = await fetch(`${baseUrl}/api/products/abc`);
    assert.equal(res.status, 400);
  });

  it('mengembalikan status 404 jika produk tidak ditemukan', async () => {
    app.locals.prisma = createMockPrismaClient();

    const res = await fetch(`${baseUrl}/api/products/999`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(body.message, 'Produk tidak ditemukan');
  });
});
