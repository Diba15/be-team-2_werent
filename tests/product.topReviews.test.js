import { describe, it, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';

const MOCK_PRODUCTS = [
  { id: 1, name: 'Black Kaftan with Embellishment' },
  { id: 2, name: 'Silk Dress Cream' },
  { id: 3, name: 'Linen Blazer' },
];

const MOCK_REVIEWS = [
  { id: 10, productId: 1, rating: 5, comment: 'Bagus 1', createdAt: '2026-12-05T10:00:00.000Z' },
  { id: 11, productId: 1, rating: 5, comment: 'Bagus 2', createdAt: '2026-12-04T10:00:00.000Z' },
  { id: 12, productId: 1, rating: 5, comment: 'Bagus 3', createdAt: '2026-12-03T10:00:00.000Z' },
  { id: 13, productId: 1, rating: 5, comment: 'Bagus 4', createdAt: '2026-12-02T10:00:00.000Z' },
  { id: 14, productId: 1, rating: 3, comment: 'Biasa saja', createdAt: '2026-12-01T10:00:00.000Z' },
  { id: 20, productId: 3, rating: 4, comment: 'Lumayan', createdAt: '2026-12-03T11:00:00.000Z' },
];

function createMockPrismaClient() {
  return {
    product: {
      async findUnique({ where }) {
        return MOCK_PRODUCTS.find((p) => p.id === where.id) ?? null;
      },
    },
    review: {
      async findMany({ where }) {
        return MOCK_REVIEWS.filter(
          (r) => r.productId === where.productId && r.rating === where.rating
        );
      },
    },
  };
}

describe('GET /api/products/:id/top-reviews (Maksimal 3 Random Review Rating 5)', () => {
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

  it('mengembalikan maksimal 3 review rating 5 secara acak jika tersedia lebih dari 3', async () => {
    app.locals.prisma = createMockPrismaClient();

    const res = await fetch(`${baseUrl}/api/products/1/top-reviews`);
    assert.equal(res.status, 200);
    const body = await res.json();

    assert.equal(body.success, true);
    assert.equal(body.message, 'Top reviews retrieved successfully');
    assert.equal(body.data.length, 3);
    assert.ok(body.data.every((r) => r.rating === 5));
    const uniqueIds = new Set(body.data.map((r) => r.id));
    assert.equal(uniqueIds.size, 3);
  });

  it('mengembalikan array kosong dan keterangan jika produk belum punya review', async () => {
    app.locals.prisma = createMockPrismaClient();

    const res = await fetch(`${baseUrl}/api/products/2/top-reviews`);
    assert.equal(res.status, 200);
    const body = await res.json();

    assert.equal(body.success, true);
    assert.deepEqual(body.data, []);
    assert.equal(body.message, 'Belum ada review rating 5 untuk produk ini');
  });

  it('mengembalikan array kosong dan keterangan jika ada review tapi tidak ada yang rating 5', async () => {
    app.locals.prisma = createMockPrismaClient();

    const res = await fetch(`${baseUrl}/api/products/3/top-reviews`);
    assert.equal(res.status, 200);
    const body = await res.json();

    assert.equal(body.success, true);
    assert.deepEqual(body.data, []);
    assert.equal(body.message, 'Belum ada review rating 5 untuk produk ini');
  });

  it('menolak parameter id yang tidak valid dengan status 400', async () => {
    app.locals.prisma = createMockPrismaClient();

    const res = await fetch(`${baseUrl}/api/products/abc/top-reviews`);
    assert.equal(res.status, 400);
  });

  it('mengembalikan status 404 jika produk tidak ditemukan', async () => {
    app.locals.prisma = createMockPrismaClient();

    const res = await fetch(`${baseUrl}/api/products/999/top-reviews`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(body.message, 'Produk tidak ditemukan');
  });
});
