import { describe, it, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { setDbClient, resetDbClient } from '../src/lib/db.js';
import { getProductDetail } from '../src/services/product.service.js';

const MOCK_PRODUCTS = [
  {
    id: 1,
    name: 'Black Kaftan with Embellishment',
    description: 'Kaftan hitam elegan untuk acara formal.',
    rental_price_per_day: '300000.00',
    image_url: 'https://example.com/kaftan.jpg',
    rating_avg: '4.24',
    review_count: 3,
    created_at: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 2,
    name: 'Silk Dress Cream',
    description: 'Gaun sutra warna krem.',
    rental_price_per_day: '250000.00',
    image_url: null,
    rating_avg: '0.0',
    review_count: 0,
    created_at: '2026-12-02T00:00:00.000Z',
  },
  {
    id: 3,
    name: 'Linen Blazer',
    description: 'Blazer linen santai.',
    rental_price_per_day: '150000.00',
    image_url: null,
    rating_avg: '3.5',
    review_count: 1,
    created_at: '2026-12-03T00:00:00.000Z',
  },
];

const MOCK_REVIEWS = [
  {
    id: 10,
    product_id: 1,
    user_id: 101,
    rating: 5,
    fit_feedback: 'true_to_size',
    comment: 'Bahannya jatuh dan nyaman banget.',
    created_at: '2026-12-05T10:00:00.000Z',
    user: { id: 101, name: 'Alya', avatar_url: 'https://example.com/u1.jpg' },
    review_media: [
      {
        id: 1,
        media_url: 'https://example.com/r10.jpg',
        thumbnail_url: 'https://example.com/r10-thumb.jpg',
        media_type: 'image',
      },
    ],
  },
  {
    id: 11,
    product_id: 1,
    user_id: 102,
    rating: 3,
    fit_feedback: 'runs_small',
    comment: 'Agak pas di pinggang.',
    created_at: '2026-12-04T10:00:00.000Z',
    user: { id: 102, name: 'Bela', avatar_url: null },
    review_media: [],
  },
  {
    id: 12,
    product_id: 1,
    user_id: 103,
    rating: 5,
    fit_feedback: 'true_to_size',
    comment: 'Sangat rapi dan wangi saat datang.',
    created_at: '2026-12-03T10:00:00.000Z',
    user: { id: 103, name: 'Citra', avatar_url: null },
    review_media: [],
  },
  {
    id: 20,
    product_id: 3,
    user_id: 104,
    rating: 3,
    fit_feedback: 'runs_large',
    comment: 'Cukup oke.',
    created_at: '2026-12-03T11:00:00.000Z',
    user: { id: 104, name: 'Dina', avatar_url: null },
    review_media: [],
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
      async findMany({ where }) {
        return MOCK_REVIEWS.filter(
          (r) => r.product_id === where.product_id && r.rating === where.rating
        );
      },
    },
  };
}

describe('GET /api/products/:id (Detail Produk, Ringkasan Rating & Top Review)', () => {
  let server;
  let baseUrl;

  before(async () => {
    server = app.listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  afterEach(() => {
    resetDbClient();
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it('mengembalikan detail produk, rating_summary (1 desimal), dan top_review random rating 5', async () => {
    setDbClient(createMockPrismaClient());

    const res = await fetch(`${baseUrl}/api/products/1`);
    assert.equal(res.status, 200);
    const body = await res.json();

    assert.equal(body.id, 1);
    assert.equal(body.name, 'Black Kaftan with Embellishment');
    assert.equal(body.rental_price_per_day, 300000);
    assert.deepEqual(body.rating_summary, {
      rating_avg: 4.2,
      review_count: 3,
    });
    assert.ok(body.top_review !== null);
    assert.equal(body.top_review.rating, 5);
    assert.ok([10, 12].includes(body.top_review.id));
  });

  it('mengembalikan rating_avg 0, review_count 0, dan top_review null jika belum ada review', async () => {
    setDbClient(createMockPrismaClient());

    const res = await fetch(`${baseUrl}/api/products/2`);
    assert.equal(res.status, 200);
    const body = await res.json();

    assert.deepEqual(body.rating_summary, {
      rating_avg: 0,
      review_count: 0,
    });
    assert.equal(body.top_review, null);
  });

  it('mengembalikan top_review null jika ada review tapi belum ada yang rating 5', async () => {
    const result = await getProductDetail({ productId: 3 }, createMockPrismaClient());

    assert.deepEqual(result.rating_summary, {
      rating_avg: 3.5,
      review_count: 1,
    });
    assert.equal(result.top_review, null);
  });

  it('menolak parameter id yang tidak valid dengan status 400', async () => {
    setDbClient(createMockPrismaClient());

    const res = await fetch(`${baseUrl}/api/products/abc`);
    assert.equal(res.status, 400);
  });

  it('mengembalikan status 404 jika produk tidak ditemukan', async () => {
    setDbClient(createMockPrismaClient());

    const res = await fetch(`${baseUrl}/api/products/999`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.error, 'Produk tidak ditemukan');
  });
});
