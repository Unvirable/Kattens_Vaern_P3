
import request from 'supertest';

const baseUrl = process.env.API_BASE_URL || 'http://localhost:8080';
const api = request(baseUrl);

describe('News API', () => {
    let userAgent;
    let adminAgent;
    let usercsrf;
    let admincsrf;

    const createTestArticle = (overrides = {}) => ({
        title: 'API test news article',
        content: 'This article was created by an automated API test.',
        date: '2026-12-02',
        publishedBy: 'API Test',
        ...overrides
    });

    beforeAll(async () => {
        userAgent = request.agent(baseUrl);
        adminAgent = request.agent(baseUrl);

        const usercsrfResponse = await userAgent.get('/api/csrf');
        const admincsrfResponse = await adminAgent.get('/api/csrf');

        expect(usercsrfResponse.status).toBe(200);
        usercsrf = usercsrfResponse.body;

        expect(admincsrfResponse.status).toBe(200);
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
        expect(userloginResponse.headers.location)
            .toContain('/html/newsPage.html');

        const adminloginResponse = await adminAgent
            .post('/login')
            .type('form')
            .send({
                username: 'emma.nielsen@example.com',
                password: 'AdminTest123!',
                [admincsrf.parameterName]: admincsrf.token
            });

        expect(adminloginResponse.status).toBe(302);
        expect(adminloginResponse.headers.location)
            .toContain('/html/newsPage.html');

        const newUserCsrfResponse = await userAgent.get('/api/csrf');
        const newAdminCsrfResponse = await adminAgent.get('/api/csrf');

        expect(newUserCsrfResponse.status).toBe(200);
        usercsrf = newUserCsrfResponse.body;

        expect(newAdminCsrfResponse.status).toBe(200);
        admincsrf = newAdminCsrfResponse.body;
    });

    describe('GET /api/news', () => {
        test('should return 200', async () => {
            const response = await api.get('/api/news');

            expect(response.status).toBe(200);
        });

        test('should return a list of news articles', async () => {
            const response = await api.get('/api/news');

            expect(Array.isArray(response.body)).toBe(true);
        });

        test('should return articles with expected properties', async () => {
            const response = await api.get('/api/news');

            expect(response.status).toBe(200);

            response.body.forEach(article => {
                expect(article).toHaveProperty('id');
                expect(article).toHaveProperty('title');
                expect(article).toHaveProperty('content');
                expect(article).toHaveProperty('date');
                expect(article).toHaveProperty('publishedBy');
            });
        });
    });

    describe('GET /api/news/{id}', () => {
        test('should return an existing news article', async () => {
            const response = await userAgent.get(`/api/news/1`);

            expect(response.status).toBe(200);
            expect(response.body.id).toBe(1);
            expect(response.body).toHaveProperty('title');
            expect(response.body).toHaveProperty('content');
            expect(response.body).toHaveProperty('date');
            expect(response.body).toHaveProperty('publishedBy');
        });

        test('should return 404 for a nonexistent article', async () => {
            const response = await userAgent.get('/api/news/999999');

            expect(response.status).toBe(404);
        });
    });

    describe('POST /api/news', () => {
        test('should create a news article', async () => {
            const article = createTestArticle();

            const createResponse = await adminAgent
                .post('/api/news')
                .set(admincsrf.headerName, admincsrf.token)
                .send(article);

            expect(createResponse.status).toBe(201);

            let newsId = createResponse.body.id;
            expect(newsId).toBeDefined();

            const response = await api
                .get(`/api/news/${newsId}`);

            expect(response.status).toBe(200);
        });

        test('should deny access when non-admin user tries to create a news article', async () => {
            const article = createTestArticle();

            const createResponse = await userAgent
                .post('/api/news')
                .set(usercsrf.headerName, usercsrf.token)
                .send(article);

            expect(createResponse.status).toBe(403);

            let newsId = createResponse.body.id;
            expect(newsId).toBeUndefined();
        });

        test('should return an error when creating an article with too long title', async () => {
            const article= createTestArticle({
                title: 'A'.repeat(256)
            });

            const response = await adminAgent
                .post('/api/news')
                .set(admincsrf.headerName, admincsrf.token)
                .send(article);

            expect(response.status).toBe(400);
        });

        test('should return an error when creating an article with invalid date', async () => {
            const article= createTestArticle({
                date: 'INVALID_DATE'
            });

            const response = await adminAgent
                .post('/api/news')
                .set(admincsrf.headerName, admincsrf.token)
                .send(article);

            expect(response.status).toBe(400);
        });

        test('should return an error when creating an article with too long publisher', async () => {
            const article= createTestArticle({
                publishedBy: 'A'.repeat(256)
            });

            const response = await adminAgent
                .post('/api/news')
                .set(admincsrf.headerName, admincsrf.token)
                .send(article);

            expect(response.status).toBe(400);
        });

        test('should return an error when creating an article with missing title', async () => {
            const article= createTestArticle({
                title: ''
            });

            const response = await adminAgent
                .post('/api/news')
                .set(admincsrf.headerName, admincsrf.token)
                .send(article);

            expect(response.status).toBe(400);
        });

        test('should return an error when creating an article with missing date', async () => {
            const article= createTestArticle({
                date: ''
            });

            const response = await adminAgent
                .post('/api/news')
                .set(admincsrf.headerName, admincsrf.token)
                .send(article);

            expect(response.status).toBe(400);
        });

        test('should return an error when creating an article with missing publisher', async () => {
            const article= createTestArticle({
                publishedBy: ''
            });

            const response = await adminAgent
                .post('/api/news')
                .set(admincsrf.headerName, admincsrf.token)
                .send(article);

            expect(response.status).toBe(400);
        });

        test('should return an error when creating an article with missing content', async () => {
            const article= createTestArticle({
                content: ''
            });

            const response = await adminAgent
                .post('/api/news')
                .set(admincsrf.headerName, admincsrf.token)
                .send(article);

            expect(response.status).toBe(400);
        });
    });

    describe('PUT /api/news/{id}', () => {
        test('should update an existing news article', async () => {
            const article = createTestArticle({
                title: 'Article to update',
                content: 'This article will be updated by an API test.'
            });

            const createResponse = await adminAgent
                .post('/api/news')
                .set(admincsrf.headerName, admincsrf.token)
                .send(article);

            expect(createResponse.status).toBe(201);

            let newsId = createResponse.body.id;
            expect(newsId).toBeDefined();

            const updatedArticle = createTestArticle({
                title: 'Updated API test news article',
                content: 'This article has been updated by an API test.'
            });

            const updateResponse = await adminAgent
                .put(`/api/news/${newsId}`)
                .set(admincsrf.headerName, admincsrf.token)
                .send(updatedArticle);

            expect(updateResponse.status).toBe(200);

            const response = await api
                .get(`/api/news/${newsId}`);

            expect(response.status).toBe(200);
            expect(response.body).toHaveProperty('content');
            expect(response.body).toHaveProperty('content', 'This article has been updated by an API test.');
            expect(response.body).toHaveProperty('title');
            expect(response.body).toHaveProperty('title', 'Updated API test news article');
        });

        test('should deny access when a non-admin user tries to update an existing news article', async () => {
            const article = createTestArticle({
                title: 'Article to update',
                content: 'This article will be updated by an API test.'
            });

            const createResponse = await adminAgent
                .post('/api/news')
                .set(admincsrf.headerName, admincsrf.token)
                .send(article);

            expect(createResponse.status).toBe(201);

            let newsId = createResponse.body.id;
            expect(newsId).toBeDefined();

            const updatedArticle = createTestArticle({
                title: 'Updated API test news article',
                content: 'This article has been updated by an API test.'
            });

            const updateResponse = await userAgent
                .put(`/api/news/${newsId}`)
                .set(usercsrf.headerName, usercsrf.token)
                .send(updatedArticle);

            expect(updateResponse.status).toBe(403);

            const response = await api
                .get(`/api/news/${newsId}`);

            expect(response.status).toBe(200);
            expect(article).toHaveProperty('content');
            expect(article).toHaveProperty('content', 'This article will be updated by an API test.');
            expect(article).toHaveProperty('title');
            expect(article).toHaveProperty('title', 'Article to update');
        });

        test('should handle updating a nonexistent article', async () => {
            const article = createTestArticle();

            const response = await adminAgent
                .put('/api/news/999999')
                .set(admincsrf.headerName, admincsrf.token)
                .send(article);

            expect(response.status).toBe(404);
        });
    });

    describe('DELETE /api/news/{id}', () => {
        test('should delete an existing news article', async () => {
            const article = createTestArticle({
                title: 'Article to delete',
                content: 'This article will be deleted by an API test.'
            });

            const createResponse = await adminAgent
                .post('/api/news')
                .set(admincsrf.headerName, admincsrf.token)
                .send(article);

            expect(createResponse.status).toBe(201);

            let newsId = createResponse.body.id;
            expect(newsId).toBeDefined();

            const deleteResponse = await adminAgent
                .delete(`/api/news/${newsId}`)
                .set(admincsrf.headerName, admincsrf.token);

            expect(deleteResponse.status).toBe(200);

            const response = await api
                .get(`/api/news/${newsId}`);

            expect(response.status).toBe(404);
        });

        test('should deny access when a non-admin user tries to delete an existing news article', async () => {
            const article = createTestArticle({
                title: 'Article to delete',
                content: 'This article will be deleted by an API test.'
            });

            const createResponse = await adminAgent
                .post('/api/news')
                .set(admincsrf.headerName, admincsrf.token)
                .send(article);

            expect(createResponse.status).toBe(201);

            let newsId = createResponse.body.id;
            expect(newsId).toBeDefined();

            const deleteResponse = await userAgent
                .delete(`/api/news/${newsId}`)
                .set(usercsrf.headerName, usercsrf.token);

            expect(deleteResponse.status).toBe(403);

            const response = await api
                .get(`/api/news/${newsId}`)

            expect(response.status).toBe(200);
        });

        test('should handle deleting a nonexistent article', async () => {
            const response = await adminAgent
                .delete('/api/news/999999')
                .set(admincsrf.headerName, admincsrf.token);

            expect(response.status).toBe(404);
        });
    });
});
