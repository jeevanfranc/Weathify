const request = require('supertest');
const app = require('./server');

describe('API Integration Tests', () => {
    test('GET /health should return status 200 and healthy status', async () => {
        const response = await request(app).get('/health');
        expect(response.status).toBe(200);
        expect(response.body.status).toBe('healthy');
    });

    test('GET /api/recommendations/search without q returns 400', async () => {
        const res = await request(app).get('/api/recommendations/search');
        expect(res.status).toBe(400);
    });
    
    test('POST /api/recommendations with empty body returns 400', async () => {
        const res = await request(app).post('/api/recommendations').send({});
        expect(res.status).toBe(400);
    });   
});