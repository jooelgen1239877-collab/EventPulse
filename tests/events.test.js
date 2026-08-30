const request = require('supertest');
process.env.JWT_SECRET = 'test_secret';
process.env.NODE_ENV = 'test';

const app = require('../app');
const { connect, closeDatabase, clearDatabase } = require('./setup');
const Category = require('../models/Category');

let adminToken;
let categoryId;

beforeAll(async () => connect());
afterAll(async () => closeDatabase());

afterEach(async () => clearDatabase());

const createAdmin = async () => {
  const res = await request(app).post('/api/auth/register').send({
    name: 'Admin',
    email: 'admin@test.com',
    password: 'Admin@123',
    role: 'admin',
  });
  return res.body.data.token;
};

beforeEach(async () => {
  adminToken = await createAdmin();
  const category = await Category.create({ name: 'Technology' });
  categoryId = category._id.toString();
});

describe('Events API', () => {
  it('POST /api/events - should reject creation without auth', async () => {
    const res = await request(app).post('/api/events').send({
      title: 'Test Event',
      category: categoryId,
      city: 'Cairo',
      date: '2026-12-01T10:00:00.000Z',
      capacity: 10,
    });
    expect(res.statusCode).toBe(401);
  });

  it('POST /api/events - should return 400 when title is missing', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ category: categoryId, city: 'Cairo', date: '2026-12-01T10:00:00.000Z', capacity: 10 });
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/events - should create an event as admin', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Node.js Workshop',
        category: categoryId,
        city: 'Cairo',
        date: '2026-12-01T10:00:00.000Z',
        capacity: 10,
      });
    expect(res.statusCode).toBe(201);
    expect(res.body.data.title).toBe('Node.js Workshop');
  });

  it('GET /api/events - should list events with pagination metadata', async () => {
    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Event A', category: categoryId, city: 'Cairo', date: '2026-12-01T10:00:00.000Z', capacity: 5 });

    const res = await request(app).get('/api/events?page=1&limit=5');
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body).toHaveProperty('page', 1);
    expect(res.body).toHaveProperty('pages');
  });

  it('GET /api/events?city=Cairo - should filter by city', async () => {
    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Cairo Event', category: categoryId, city: 'Cairo', date: '2026-12-01T10:00:00.000Z', capacity: 5 });
    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Alex Event', category: categoryId, city: 'Alexandria', date: '2026-12-01T10:00:00.000Z', capacity: 5 });

    const res = await request(app).get('/api/events?city=Cairo');
    expect(res.statusCode).toBe(200);
    expect(res.body.data.every((e) => e.city === 'Cairo')).toBe(true);
  });

  it('GET /api/events/:id - should return 404 for a non-existent event', async () => {
    const res = await request(app).get('/api/events/64b7f3f3f3f3f3f3f3f3f3f3');
    expect(res.statusCode).toBe(404);
  });
});
