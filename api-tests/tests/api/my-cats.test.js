
import request from 'supertest';

const baseUrl = process.env.API_BASE_URL || 'http://localhost:8080';
const api = request(baseUrl);

describe('My Cats API', () => {
    let agent;
    let csrf;

    beforeAll(async () => {
        agent = request.agent(baseUrl);

        const csrfResponse = await agent.get('/api/csrf');
        expect(csrfResponse.status).toBe(200);

        csrf = csrfResponse.body;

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

    describe('GET /api/mycats', () => {
        test('should redirect to login page when not logged in', async () => {
            const response = await api.get('/api/mycats');

            expect(response.status).toBe(302);
            expect(response.headers.location).toContain('/html/loginPage.html');
        });

        test('should return 200 when logged in', async () => {
            const response = await agent.get('/api/mycats');

            expect(response.status).toBe(200);
        });

        test('should return a list of cats', async () => {
            const response = await agent.get('/api/mycats');

            expect(Array.isArray(response.body)).toBe(true);
        });

        test('should return cats with the expected properties', async () => {
            const response = await agent.get('/api/mycats');

            expect(response.status).toBe(200);

            response.body.forEach(cat => {
                expect(cat).toHaveProperty('id');
                expect(cat).toHaveProperty('name');
                expect(cat).toHaveProperty('birthday');
                expect(cat).toHaveProperty('gender');
                expect(cat).toHaveProperty('catType');
                expect(cat).toHaveProperty('locatedIn');
                expect(cat).toHaveProperty('description');
                expect(cat).toHaveProperty('availability');
            });
        });
    });

    describe('GET /api/mycats/{catId}/medical-records', () => {
        test('should redirect to login page when not logged in', async () => {
            const response = await api.get(
                '/api/mycats/1/medical-records'
            );

            expect(response.status).toBe(302);
            expect(response.headers.location).toContain('/html/loginPage.html');
        });

        test('should return 200 when logged in and accessing own cat', async () => {
            const catsResponse = await agent.get('/api/mycats');

            expect(catsResponse.status).toBe(200);

            if (catsResponse.body.length === 0) {
                return;
            }

            const catId = catsResponse.body[0].id;

            const response = await agent.get(
                `/api/mycats/${catId}/medical-records`
            );

            expect(response.status).toBe(200);
            expect(Array.isArray(response.body)).toBe(true);
        });

        test('should return 403 when accessing medical records of a cat not owned by the user', async () => {
            const catsResponse = await request(baseUrl).get('/api/getCats');

            expect(catsResponse.status).toBe(200);

            const myCatsResponse = await agent.get('/api/mycats');

            expect(myCatsResponse.status).toBe(200);

            const myCatIds = myCatsResponse.body.map(cat => cat.id);

            const otherCat = catsResponse.body.find(
                cat => !myCatIds.includes(cat.id)
            );

            expect(otherCat).toBeDefined();

            const response = await agent.get(
                `/api/mycats/${otherCat.id}/medical-records`
            );

            expect(response.status).toBe(403);
        });

        test('should return an empty list or an error for a nonexistent cat', async () => {
            const response = await agent.get(
                '/api/mycats/999999/medical-records'
            );

            expect(response.status).toBe(404);

            if (response.status === 200) {
                expect(Array.isArray(response.body)).toBe(true);
                expect(response.body).toHaveLength(0);
            }
        });
    });
});
