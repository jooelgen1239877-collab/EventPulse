const request = require('supertest');
process.env.JWT_SECRET = 'test_secret';
process.env.NODE_ENV = 'test';

const app = require('../app');
const { connect, closeDatabase, clearDatabase } = require('./setup');
const Category = require('../models/Category');

let adminToken;
let attendeeToken;
let eventId;

beforeAll(async () => connect());
afterAll(async () => closeDatabase());
afterEach(async () => clearDatabase());

const registerUser = async (payload) => {
  const res = await request(app).post('/api/auth/register').send(payload);
  return res.body.data.token;
};

beforeEach(async () => {
  adminToken = await registerUser({
    name: 'Admin',
    email: 'admin@test.com',
    password: 'Admin@123',
    role: 'admin',
  });
  attendeeToken = await registerUser({
    name: 'Attendee',
    email: 'attendee@test.com',
    password: 'Attendee@123',
  });

  const category = await Category.create({ name: 'Tech' });

  const eventRes = await request(app)
    .post('/api/events')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      title: 'Small Workshop',
      category: category._id.toString(),
      city: 'Cairo',
      date: '2026-12-01T10:00:00.000Z',
      capacity: 1, // capacity of 1 to easily test "full" scenario
    });
  eventId = eventRes.body.data._id;
});

describe('Registration & Capacity API', () => {
  it('POST /api/events/:id/register - attendee can register', async () => {
    const res = await request(app)
      .post(`/api/events/${eventId}/register`)
      .set('Authorization', `Bearer ${attendeeToken}`);
    expect(res.statusCode).toBe(201);
  });

  it('POST /api/events/:id/register - should prevent duplicate registration', async () => {
    await request(app).post(`/api/events/${eventId}/register`).set('Authorization', `Bearer ${attendeeToken}`);
    const res = await request(app)
      .post(`/api/events/${eventId}/register`)
      .set('Authorization', `Bearer ${attendeeToken}`);
    expect(res.statusCode).toBe(409);
  });

  it('POST /api/events/:id/register - should reject registration when event is full', async () => {
    await request(app).post(`/api/events/${eventId}/register`).set('Authorization', `Bearer ${attendeeToken}`);

    const attendee2Token = await registerUser({
      name: 'Attendee 2',
      email: 'attendee2@test.com',
      password: 'Attendee@123',
    });

    const res = await request(app)
      .post(`/api/events/${eventId}/register`)
      .set('Authorization', `Bearer ${attendee2Token}`);
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/full/i);
  });

  it('DELETE /api/events/:id/register - attendee can cancel and frees a seat', async () => {
    await request(app).post(`/api/events/${eventId}/register`).set('Authorization', `Bearer ${attendeeToken}`);

    const cancelRes = await request(app)
      .delete(`/api/events/${eventId}/register`)
      .set('Authorization', `Bearer ${attendeeToken}`);
    expect(cancelRes.statusCode).toBe(200);

    const statusRes = await request(app).get(`/api/events/${eventId}/status`);
    expect(statusRes.body.data.registered).toBe(0);
    expect(statusRes.body.data.isFull).toBe(false);
  });

  it('GET /api/events/:id/status - returns capacity info', async () => {
    const res = await request(app).get(`/api/events/${eventId}/status`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveProperty('seatsAvailable');
  });
});
