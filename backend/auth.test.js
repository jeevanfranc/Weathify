process.env.JWT_SECRET = 'testsecret';

const request = require('supertest');
const app = require('./server');
const jwt = require('jsonwebtoken');

describe('Authenticate User', () => {
    test('no cookie returns 401', async () => {
        const res = await request(app).get('/api/recommendations/playlist');
        expect(res.status).toBe(401);
    });

    test('garbage token returns 401', async () => {
        const res = await request(app)
        .get('/api/recommendations/playlist')
        .set('Cookie', ['token=not-a-real-jwt']);
        expect(res.status).toBe(401);
    });    

    test('token signed with the wrong secret returns 401', async () => {
        const forged = jwt.sign({ id: 1 }, 'attacker-secret');
        const res = await request(app)
        .get('/api/recommendations/playlist')
        .set('Cookie', [`token=${forged}`]);
        expect(res.status).toBe(401);
    });
});


describe('Authenticate Admin', () => {
    test('no adminToken cookie returns 401', async () => {
        const res = await request(app).get('/api/admin/dashboard/stats');
        expect(res.status).toBe(401);
    });

    test('a normal user token does not open admin routes', async () => {
        const userToken = jwt.sign({ id: 1 }, 'testsecret');
        const res = await request(app)
        .get('/api/admin/dashboard/stats')
        .set('Cookie', [`token=${userToken}`]);
        expect(res.status).toBe(401);
    });
});
