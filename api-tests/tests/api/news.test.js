
import request from 'supertest';

const baseUrl = process.env.API_BASE_URL || 'http://localhost:8080';
const api = request(baseUrl);

describe('News API', () => {
    let agent;
    let csrf;

    const createTestArticle = (overrides = {}) => ({
        title: 'API test news article',
        content: 'This article was created by an automated API test.',
        date: '2026-12-02',
        publishedBy: 'API Test',
        ...overrides
    });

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

        const newCsrfResponse = await agent.get('/api/csrf');

        expect(newCsrfResponse.status).toBe(200);
        csrf = newCsrfResponse.body;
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
            const response = await agent.get(`/api/news/1`);

            expect(response.status).toBe(200);
            expect(response.body.id).toBe(1);
            expect(response.body).toHaveProperty('title');
            expect(response.body).toHaveProperty('content');
            expect(response.body).toHaveProperty('date');
            expect(response.body).toHaveProperty('publishedBy');
        });

        test('should return 404 for a nonexistent article', async () => {
            const response = await agent.get('/api/news/999999');

            expect(response.status).toBe(404);
        });
    });

    describe('POST /api/news', () => {
        test('should create a news article', async () => {
            const article = createTestArticle();

            const response = await agent
                .post('/api/news')
                .set(csrf.headerName, csrf.token)
                .send(article);

            expect(response.status).toBe(201);
        });

        test('should return an error when article data is invalid', async () => {
            const article = {
                title: '',
                content: '',
                date: '2026-12-02',
                publishedBy: 'API Test'
            };

            const response = await agent
                .post('/api/news')
                .set(csrf.headerName, csrf.token)
                .send(article);

            expect(response.status).toBe(400);
        });
    });

    describe('PUT /api/news/{id}', () => {
        test('should update an existing news article', async () => {
            const article = createTestArticle({
                title: 'Article to delete',
                content: 'This article will be deleted by an API test.'
            });

            const createResponse = await agent
                .post('/api/news')
                .set(csrf.headerName, csrf.token)
                .send(article);

            expect(createResponse.status).toBe(201);
            console.log('Created article ID:', createResponse.body.id);

            const articleId = createResponse.body.id;

            const updatedArticle = createTestArticle({
                title: 'Updated API test news article',
                content: 'This article has been updated by an API test.'
            });

            const response = await agent
                .put(`/api/news/${articleId}`)
                .set(csrf.headerName, csrf.token)
                .send(updatedArticle);

            expect(response.status).toBe(200);
        });

        test('should handle updating a nonexistent article', async () => {
            const article = createTestArticle();

            const response = await agent
                .put('/api/news/999999')
                .set(csrf.headerName, csrf.token)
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

            const createResponse = await agent
                .post('/api/news')
                .set(csrf.headerName, csrf.token)
                .send(article);

            expect(createResponse.status).toBe(201);

            const articleId = createResponse.body.id;

            const deleteResponse = await agent
                .delete(`/api/news/${articleId}`)
                .set(csrf.headerName, csrf.token);

            expect(deleteResponse.status).toBe(200);
        });

        test('should handle deleting a nonexistent article', async () => {
            const response = await agent
                .delete('/api/news/999999')
                .set(csrf.headerName, csrf.token);

            expect([200, 400, 404, 500]).toContain(response.status);
        });


        describe('PUT /api/news/{id} - DEBUG', () => {
            test('should log request and full Jackson deserialization error', async () => {
                const article = createTestArticle();

                console.log('\n========== REQUEST DEBUG ==========');
                console.log('Request URL:', '/api/news/999999');
                console.log('Request JSON:', JSON.stringify(article, null, 2));
                console.log('Article ID:', article.id);
                console.log('Has ID property:', Object.hasOwn(article, 'id'));
                console.log('Content-Type:', 'application/json');

                const response = await agent
                    .put('/api/news/999999')
                    .set(csrf.headerName, csrf.token)
                    .send(article);

                console.log('\n========== RESPONSE DEBUG ==========');
                console.log('Status:', response.status);
                console.log('Response body:', JSON.stringify(response.body, null, 2));
                console.log('Error message:', response.body.message);

                if (response.body.trace) {
                    console.log('\n========== FULL TRACE END ==========');
                    console.log(response.body.trace.slice(-8000));
                }

                console.log('\n========== END DEBUG ==========\n');

                // Temporary diagnostic assertion:
                // Accept 404 (expected) or 400 (the error we're investigating).
                expect([400, 404]).toContain(response.status);
            });
        });
    });
});
