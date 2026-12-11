
import request from 'supertest';

const baseUrl = process.env.API_BASE_URL || 'http://localhost:8080';
const api = request(baseUrl);

describe('Profile API', () => {
    let agent;

    beforeAll(async () => {
        agent = request.agent(baseUrl);

        const csrfResponse = await agent.get('/api/csrf');

        expect(csrfResponse.status).toBe(200);

        const csrf = csrfResponse.body;

        const loginResponse = await agent
            .post('/login')
            .type('form')
            .send({
                username: 'api.test@example.com',
                password: 'testpassword',
                [csrf.parameterName]: csrf.token
            });

        expect(loginResponse.status).toBe(302);
        expect(loginResponse.headers.location)
            .toContain('/html/newsPage.html');
    });

    describe('GET /api/profile', () => {
        test('should redirect to login page when not logged in', async () => {
            const response = await api.get('/api/profile');

            expect(response.status).toBe(302);
            expect(response.headers.location)
                .toContain('/html/loginPage.html');
        });

        test('should return 200 when logged in', async () => {
            const response = await agent.get('/api/profile');

            expect(response.status).toBe(200);
        });

        test('should return a user profile', async () => {
            const response = await agent.get('/api/profile');

            expect(response.status).toBe(200);
            expect(response.body).toBeDefined();
            expect(typeof response.body).toBe('object');
        });

        test('should return a profile with expected properties', async () => {
            const response = await agent.get('/api/profile');

            expect(response.status).toBe(200);

            expect(response.body).toHaveProperty('email');
        });
    });
});
