
import request from 'supertest';

const baseUrl = process.env.API_BASE_URL || 'http://localhost:8080';
const api = request(baseUrl);

describe('Browse Cats API', () => {
    let cats = [];
    let agent;
    let csrf;

    beforeAll(async () => {
        agent = request.agent(baseUrl);

        const csrfResponse = await agent.get('/api/csrf');
        csrf = csrfResponse.body;

        const loginResponse = await agent
            .post('/login')
            .type('form')
            .send({
                username: 'api.test@example.com',
                password: 'testpassword',
                [csrf.parameterName]: csrf.token
            });

        console.log('Login status:', loginResponse.status);
        console.log('Login redirect:', loginResponse.headers.location);
        console.log('Login response:', loginResponse.text);

        expect(loginResponse.status).toBe(302);

        csrf = (await agent.get('/api/csrf')).body;
        cats = (await api.get('/api/getCats')).body;
    });

    describe('GET /api/getCats', () => {
        test('Should return HTTP 200', async () => {
            const response = await api.get('/api/getCats');

            expect(response.status).toBe(200);
        });

        test('Should return a list of cats', async () => {
            const response = await api.get('/api/getCats');

            expect(Array.isArray(response.body)).toBe(true);
        });

        test('Should return cats with the expected properties', async () => {
            const response = await api.get('/api/getCats');

            expect(response.status).toBe(200);

            response.body.forEach(cat => {
                expect(cat).toHaveProperty('id');
                expect(cat).toHaveProperty('name');
                expect(cat).toHaveProperty('birthday');
                expect(cat).toHaveProperty('gender');
                expect(cat).toHaveProperty('catType');
                expect(cat).toHaveProperty('description');
                expect(cat).toHaveProperty('locatedIn');
                expect(cat).toHaveProperty('availability');
            });
        });
    });

    describe('GET /api/getAvailableCats', () => {
        test('Should return HTTP 200', async () => {
            const response = await api.get('/api/getAvailableCats');

            expect(response.status).toBe(200);
        });

        test('Should return a list of cats', async () => {
            const response = await api.get('/api/getAvailableCats');

            expect(Array.isArray(response.body)).toBe(true);
        });

        test('Should return cats with the expected properties', async () => {
            const response = await api.get('/api/getAvailableCats');

            expect(response.status).toBe(200);

            response.body.forEach(cat => {
                expect(cat).toHaveProperty('id');
                expect(cat).toHaveProperty('name');
                expect(cat).toHaveProperty('birthday');
                expect(cat).toHaveProperty('gender');
                expect(cat).toHaveProperty('catType');
                expect(cat).toHaveProperty('description');
                expect(cat).toHaveProperty('locatedIn');
                expect(cat).toHaveProperty('availability');
            });
        });
    });

    describe('GET /api/getUnavailableCats', () => {
        test('Should return HTTP 200', async () => {
            const response = await api.get('/api/getUnavailableCats');

            expect(response.status).toBe(200);
        });

        test('Should return a list of cats', async () => {
            const response = await api.get('/api/getUnavailableCats');

            expect(Array.isArray(response.body)).toBe(true);
        });

        test('Should return cats with the expected properties', async () => {
            const response = await api.get('/api/getUnavailableCats');

            expect(response.status).toBe(200);

            response.body.forEach(cat => {
                expect(cat).toHaveProperty('id');
                expect(cat).toHaveProperty('name');
                expect(cat).toHaveProperty('birthday');
                expect(cat).toHaveProperty('gender');
                expect(cat).toHaveProperty('catType');
                expect(cat).toHaveProperty('description');
                expect(cat).toHaveProperty('locatedIn');
                expect(cat).toHaveProperty('availability');
            });
        });
    });

    describe('GET /api/findCatById', () => {
        test('Should return HTTP 200 when finding an existing cat', async () => {
            if (cats.length === 0) return;

            const response = await api
                .get('/api/findCatById')
                .query({ id: cats[0].id });

            expect(response.status).toBe(200);
        });

        test('Should return the correct cat', async () => {
            if (cats.length === 0) return;

            const cat = cats[0];

            const response = await api
                .get('/api/findCatById')
                .query({ id: cat.id });

            expect(response.body.id).toBe(cat.id);
            expect(response.body.name).toBe(cat.name);
        });
    });

    describe('POST /api/cats', () => {
        test('Should return HTTP 201 when creating a cat', async () => {
            const newCat = {
                name: 'Test Cat',
                birthday: '2022-01-01',
                gender: 'HUN',
                catType: 'KUN_INDE',
                description: 'A cat created for API testing',
                locatedIn: 'AALBORG',
                availability: 'LEDIG'
            };

            const response = await agent
                .post('/api/cats')
                .set(csrf.headerName, csrf.token)
                .send(newCat);

            expect(response.status).toBe(201);
        });

        test('Should return HTTP 400 when creating a cat with a name that is too long', async () => {
            const invalidCat = {
                name: 'A'.repeat(256),
                birthday: '2022-01-01',
                gender: 'HUN',
                catType: 'KUN_INDE',
                description: 'A cat with an excessively long name',
                locatedIn: 'AALBORG',
                availability: 'LEDIG'
            };

            const response = await agent
                .post('/api/cats')
                .set(csrf.headerName, csrf.token)
                .send(invalidCat);

            expect(response.status).toBe(400);
        });

        test('Should return HTTP 400 when creating a cat with missing information', async () => {
            const invalidCat = {
                name: '',
                description: ''
            };

            const response = await agent
                .post('/api/cats')
                .set(csrf.headerName, csrf.token)
                .send(invalidCat);

            expect(response.status).toBe(400);
        });
    });

    describe('PUT /api/cats/{id}', () => {
        test('Should return HTTP 200 when updating an existing cat', async () => {
            const newCat = {
                name: 'Cat to update',
                birthday: '2022-01-01',
                gender: 'HUN',
                catType: 'KUN_INDE',
                description: 'Cat created for update testing',
                locatedIn: 'AALBORG',
                availability: 'LEDIG'
            };

            const createResponse = await agent
                .post('/api/cats')
                .set(csrf.headerName, csrf.token)
                .send(newCat);

            expect(createResponse.status).toBe(201);

            const catId = createResponse.body.id;

            const response = await agent
                .put(`/api/cats/${catId}`)
                .set(csrf.headerName, csrf.token)
                .send({
                    ...newCat,
                    description: 'Updated description for testing'
                });

            expect(response.status).toBe(200);
        });

        test('Should return HTTP 400 when updating with invalid information', async () => {
            const response = await agent
                .put('/api/cats/1')
                .set(csrf.headerName, csrf.token)
                .send({
                    name: '',
                    description: ''
                });

            expect(response.status).toBe(400);
        });
    });

    describe('DELETE /api/cats/{id}', () => {
        test('Should return HTTP 400 when deleting with an invalid ID', async () => {
            const response = await agent
                .delete('/api/cats/0')
                .set(csrf.headerName, csrf.token);

            expect(response.status).toBe(400);
        });
    });

    describe('GET /api/getCatImage', () => {
        test('Should return HTTP 200 when retrieving an existing cat image', async () => {
            if (cats.length === 0) return;

            const response = await agent
                .get('/api/getCatImage')
                .query({ id: cats[0].id });

            expect(response.status).toBe(200);
        });

        test('Should return an image content type', async () => {
            if (cats.length === 0) return;

            const response = await api
                .get('/api/getCatImage')
                .query({ id: cats[0].id });

            expect(response.headers['content-type'])
                .toMatch(/^image\//);
        });

        test('Should return HTTP 404 when the cat image does not exist', async () => {
            const response = await api
                .get('/api/getCatImage')
                .query({ id: 99999 });

            expect(response.status).toBe(404);
        });

        test('Should return HTTP 400 when the cat image is impossible', async () => {
            const response = await api
                .get('/api/getCatImage')
                .query({ id: -1 });

            expect(response.status).toBe(400);
        });
    });
});
