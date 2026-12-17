
import request from 'supertest';

const baseUrl = process.env.API_BASE_URL || 'http://localhost:8080';
const api = request(baseUrl);

describe('Browse Cats API', () => {
    let cats = [];
    let userAgent;
    let adminAgent;
    let usercsrf;
    let admincsrf;

    const createTestCat = (overrides = {}) => ({
        name: 'Test Cat',
        birthday: '2022-01-01',
        gender: 'HUN',
        catType: 'KUN_INDE',
        description: 'A cat created for API testing',
        locatedIn: 'AALBORG',
        availability: 'LEDIG',
        ...overrides
    });

    beforeAll(async () => {
        userAgent = request.agent(baseUrl);
        adminAgent = request.agent(baseUrl);

        const usercsrfResponse = await userAgent.get('/api/csrf');
        usercsrf = usercsrfResponse.body;

        const admincsrfResponse = await adminAgent.get('/api/csrf');
        admincsrf = admincsrfResponse.body;

        const userloginResponse = await userAgent
            .post('/login')
            .type('form')
            .send({
                username: 'api.test@example.com',
                password: 'testpassword',
                [usercsrf.parameterName]: usercsrf.token
            });

        expect(userloginResponse.status).toBe(302);

        const adminloginResponse = await adminAgent
            .post('/login')
            .type('form')
            .send({
                username: 'emma.nielsen@example.com',
                password: 'AdminTest123!',
                [admincsrf.parameterName]: admincsrf.token
            });

        expect(adminloginResponse.status).toBe(302);

        usercsrf = (await userAgent.get('/api/csrf')).body;
        admincsrf = (await adminAgent.get('/api/csrf')).body;
        cats = (await api.get('/api/getCats')).body;
    });

    describe('GET /api/getCats', () => {
        test('Should return HTTP 200', async () => {
            const response = await userAgent.get('/api/getCats');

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
            const newCat = createTestCat();

            const createResponse = await adminAgent
                .post('/api/cats')
                .set(admincsrf.headerName, admincsrf.token)
                .send(newCat);

            expect(createResponse.status).toBe(201);

            let catId = createResponse.body.id;
            expect(catId).toBeDefined();

            const response = await api
                .get('/api/findCatById')
                .query({ id: catId });

            expect(response.status).toBe(200);
        });

        test('Should deny access when non-admin user tries to create a cat', async () => {
            const newCat = createTestCat();

            const createResponse = await userAgent
                .post('/api/cats')
                .set(usercsrf.headerName, usercsrf.token)
                .send(newCat);

            expect(createResponse.status).toBe(403);
            let catId = createResponse.body.id;
            expect(catId).toBeUndefined();
        });

        test('Should return HTTP 400 when creating a cat with a name that is too long', async () => {
            const invalidCat = createTestCat({
                name: 'A'.repeat(256)
            });

            const response = await adminAgent
                .post('/api/cats')
                .set(admincsrf.headerName, admincsrf.token)
                .send(invalidCat);

            expect(response.status).toBe(400);
        });

        test('Should return HTTP 400 when creating a cat with invalid birth date', async () => {
            const invalidCat = createTestCat({
                birthday: 'INVALID_DATE'
            });

            const response = await adminAgent
                .post('/api/cats')
                .set(admincsrf.headerName, admincsrf.token)
                .send(invalidCat);

            expect(response.status).toBe(400);
        });

        test('Should return HTTP 400 when creating a cat with invalid gender', async () => {
            const invalidCat = createTestCat({
                gender: 'INVALID_GENDER'
            });

            const response = await adminAgent
                .post('/api/cats')
                .set(admincsrf.headerName, admincsrf.token)
                .send(invalidCat);

            expect(response.status).toBe(400);
        });

        test('Should return HTTP 400 when creating a cat with invalid cat type', async () => {
            const invalidCat = createTestCat({
                catType: 'INVALID_CAT_TYPE'
            });

            const response = await adminAgent
                .post('/api/cats')
                .set(admincsrf.headerName, admincsrf.token)
                .send(invalidCat);

            expect(response.status).toBe(400);
        });

        test('Should return HTTP 400 when creating a cat with too long description', async () => {
            const invalidCat = createTestCat({
                description: 'A'.repeat(512)
            });

            const response = await adminAgent
                .post('/api/cats')
                .set(admincsrf.headerName, admincsrf.token)
                .send(invalidCat);

            expect(response.status).toBe(400);
        });

        test('Should return HTTP 400 when creating a cat with invalid location', async () => {
            const invalidCat = createTestCat({
                locatedIn: 'INVALID_LOCATION'
            });

            const response = await adminAgent
                .post('/api/cats')
                .set(admincsrf.headerName, admincsrf.token)
                .send(invalidCat);

            expect(response.status).toBe(400);
        });

        test('Should return HTTP 400 when creating a cat with invalid availability', async () => {
            const invalidCat = createTestCat({
                availability: 'INVALID_AVAILABILITY'
            });

            const response = await adminAgent
                .post('/api/cats')
                .set(admincsrf.headerName, admincsrf.token)
                .send(invalidCat);

            expect(response.status).toBe(400);
        });

        test('Should return HTTP 400 when creating a cat with missing name', async () => {
            const invalidCat = createTestCat({
                name: ''
            });

            const response = await adminAgent
                .post('/api/cats')
                .set(admincsrf.headerName, admincsrf.token)
                .send(invalidCat);

            expect(response.status).toBe(400);
        });

        test('Should return HTTP 400 when creating a cat with missing birthday', async () => {
            const invalidCat = createTestCat({
                birthday: ''
            });

            const response = await adminAgent
                .post('/api/cats')
                .set(admincsrf.headerName, admincsrf.token)
                .send(invalidCat);

            expect(response.status).toBe(400);
        });

        test('Should return HTTP 400 when creating a cat with missing gender', async () => {
            const invalidCat = createTestCat({
                gender: ''
            });

            const response = await adminAgent
                .post('/api/cats')
                .set(admincsrf.headerName, admincsrf.token)
                .send(invalidCat);

            expect(response.status).toBe(400);
        });

        test('Should return HTTP 400 when creating a cat with missing cat type', async () => {
            const invalidCat = createTestCat({
                catType: ''
            });

            const response = await adminAgent
                .post('/api/cats')
                .set(admincsrf.headerName, admincsrf.token)
                .send(invalidCat);

            expect(response.status).toBe(400);
        });

        test('Should return HTTP 400 when creating a cat with missing description', async () => {
            const invalidCat = createTestCat({
                description: ''
            });

            const response = await adminAgent
                .post('/api/cats')
                .set(admincsrf.headerName, admincsrf.token)
                .send(invalidCat);

            expect(response.status).toBe(400);
        });

        test('Should return HTTP 400 when creating a cat with missing location', async () => {
            const invalidCat = createTestCat({
                locatedIn: ''
            });

            const response = await adminAgent
                .post('/api/cats')
                .set(admincsrf.headerName, admincsrf.token)
                .send(invalidCat);

            expect(response.status).toBe(400);
        });

        test('Should return HTTP 400 when creating a cat with missing availability', async () => {
            const invalidCat = createTestCat({
                availability: ''
            });

            const response = await adminAgent
                .post('/api/cats')
                .set(admincsrf.headerName, admincsrf.token)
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

            const createResponse = await adminAgent
                .post('/api/cats')
                .set(admincsrf.headerName, admincsrf.token)
                .send(newCat);

            expect(createResponse.status).toBe(201);

            let catId = createResponse.body.id;
            expect(catId).toBeDefined();

            const updateResponse = await adminAgent
                .put(`/api/cats/${catId}`)
                .set(admincsrf.headerName, admincsrf.token)
                .send({
                    ...newCat,
                    description: 'Updated description for testing'
                });

            expect(updateResponse.status).toBe(200);

            const response = await api
                .get('/api/findCatById')
                .query({ id: catId });

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('description');
            expect(response.body).toHaveProperty('description', 'Updated description for testing');
        });

        test('Should deny access when non-admin user tries to update an existing cat', async () => {
            const newCat = {
                name: 'Cat to update',
                birthday: '2022-01-01',
                gender: 'HUN',
                catType: 'KUN_INDE',
                description: 'Cat created for update testing',
                locatedIn: 'AALBORG',
                availability: 'LEDIG'
            };

            const createResponse = await adminAgent
                .post('/api/cats')
                .set(admincsrf.headerName, admincsrf.token)
                .send(newCat);

            expect(createResponse.status).toBe(201);

            let catId = createResponse.body.id;
            expect(catId).toBeDefined();

            const updateResponse = await userAgent
                .put(`/api/cats/${catId}`)
                .set(usercsrf.headerName, usercsrf.token)
                .send({
                    ...newCat,
                    description: 'Updated description for testing'
                });

            expect(updateResponse.status).toBe(403);

            const response = await api
                .get('/api/findCatById')
                .query({ id: catId });

            expect(response.status).toBe(200);
            expect(newCat).toHaveProperty('description');
            expect(newCat).toHaveProperty('description', 'Cat created for update testing');
        });

        test('Should return HTTP 400 when updating with invalid information', async () => {
            const response = await adminAgent
                .put('/api/cats/1')
                .set(admincsrf.headerName, admincsrf.token)
                .send({
                    name: '',
                    description: ''
                });

            expect(response.status).toBe(400);
        });
    });

    describe('DELETE /api/cats/{id}', () => {
        test('should delete an existing cat', async () => {
            const newCat = {
                name: 'Cat to update',
                birthday: '2022-01-01',
                gender: 'HUN',
                catType: 'KUN_INDE',
                description: 'Cat created for update testing',
                locatedIn: 'AALBORG',
                availability: 'LEDIG'
            };

            const createResponse = await adminAgent
                .post('/api/cats')
                .set(admincsrf.headerName, admincsrf.token)
                .send(newCat);

            expect(createResponse.status).toBe(201);

            let catId = createResponse.body.id;
            expect(catId).toBeDefined();

            const deleteResponse = await adminAgent
                .delete(`/api/cats/${catId}`)
                .set(admincsrf.headerName, admincsrf.token);

            expect(deleteResponse.status).toBe(200);

            const response = await api
                .get('/api/findCatById')
                .query({ id: catId });

            expect(response.status).toBe(404);
        });

        test('Should deny access when non-admin user tries to delete a cat', async () => {
            const newCat = {
                name: 'Cat to update',
                birthday: '2022-01-01',
                gender: 'HUN',
                catType: 'KUN_INDE',
                description: 'Cat created for update testing',
                locatedIn: 'AALBORG',
                availability: 'LEDIG'
            };

            const createResponse = await adminAgent
                .post('/api/cats')
                .set(admincsrf.headerName, admincsrf.token)
                .send(newCat);

            expect(createResponse.status).toBe(201);

            let catId = createResponse.body.id;
            expect(catId).toBeDefined();

            const deleteResponse = await userAgent
                .delete(`/api/cats/${catId}`)
                .set(usercsrf.headerName, usercsrf.token);

            expect(deleteResponse.status).toBe(403);

            const response = await api
                .get('/api/findCatById')
                .query({ id: catId });

            expect(response.status).toBe(200);
        });

        test('Should return HTTP 400 when deleting with an invalid ID', async () => {
            const response = await adminAgent
                .delete('/api/cats/0')
                .set(admincsrf.headerName, admincsrf.token);

            expect(response.status).toBe(400);
        });
    });

    describe('GET /api/getCatImage', () => {
        test('Should return HTTP 200 when retrieving an existing cat image', async () => {
            if (cats.length === 0) return;

            const response = await userAgent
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
