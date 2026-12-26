process.env.JWT_SECRET = "testsecret";

jest.mock('./config/database', () => ({
  pool: { query: jest.fn(), on: jest.fn(), connect: jest.fn() },
  query: jest.fn(),
  transaction: jest.fn(),
}));

const request = require('supertest');
const jwt = require('jsonwebtoken');
const db = require('./config/database');
const app = require('./server');

const adminCookie = () =>
  [`adminToken=${jwt.sign({ adminId: 1 }, 'testsecret')}`];

beforeEach(() => db.query.mockReset());

test('valid token but user not found or inactive returns 401', async () => {
  db.query.mockResolvedValue({ rows: [] });
  const token = jwt.sign({ userId: 1 }, 'testsecret');
  const res = await request(app)
    .get('/api/recommendations/playlist')
    .set('Cookie', [`token=${token}`]);
  expect(res.status).toBe(401);
});

test('admin with a non-admin role cannot add a song (403)', async () => {
  db.query.mockResolvedValue({ rows: [{ id: 1, role: 'editor' }] });
  const res = await request(app)
    .post('/api/admin/songs')
    .set('Cookie', adminCookie())
    .send({});
  expect(res.status).toBe(403);
});

test('admin with the admin role passes authentication', async () => {
  db.query.mockResolvedValue({ rows: [{ id: 1, role: 'admin' }] });
  const res = await request(app)
    .post('/api/admin/songs')
    .set('Cookie', adminCookie())
    .send({});
  expect([401, 403]).not.toContain(res.status);
});