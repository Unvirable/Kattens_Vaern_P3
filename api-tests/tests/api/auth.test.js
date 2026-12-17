import request from 'supertest';
import {testMatch} from "../../jest.config.cjs";

const baseUrl =
    process.env.API_BASE_URL || 'http://localhost:8080';

const api = request(baseUrl);

describe('Auth API', () => {

    const validUser = {
        name: 'Test User',
        email: 'newuser@example.com',
        phoneNumber: '1234567890',
        birthday: '2000-05-15',
        address: '123 Test Street',
        password: 'testpassword',
        confirmPassword: 'testpassword'
    };

    describe('POST /login', () => {
        test('Should get csrf token successfully', async () => {
            let userAgent;
            let usercsrf;

            userAgent = request.agent(baseUrl);

            const usercsrfResponse = await userAgent.get('/api/csrf');
            usercsrf = usercsrfResponse.body;

            expect(usercsrfResponse.status).toBe(200);
            expect(usercsrf).toHaveProperty('parameterName');
            expect(usercsrf).toHaveProperty('token');
        });

        test('Should login successfully with an existing user with correct params', async () => {
            let userAgent;
            let usercsrf;

            userAgent = request.agent(baseUrl);

            const usercsrfResponse = await userAgent.get('/api/csrf');
            usercsrf = usercsrfResponse.body;

            const userloginResponse = await userAgent
                .post('/login')
                .type('form')
                .send({
                    username: 'api.test@example.com',
                    password: 'testpassword',
                    [usercsrf.parameterName]: usercsrf.token
                });

            expect(userloginResponse.status).toBe(302);
            expect(userloginResponse.headers.location).toContain('/html/newsPage.html');
        });

        test('Should return 302 and redirect to login for login with incorrect password', async () => {
            let userAgent;
            let usercsrf;

            userAgent = request.agent(baseUrl);

            const usercsrfResponse = await userAgent.get('/api/csrf');
            usercsrf = usercsrfResponse.body;

            const userloginResponse = await userAgent
                .post('/login')
                .type('form')
                .send({
                    username: 'api.test@example.com',
                    password: 'INCORRECT_PASSWORD',
                    [usercsrf.parameterName]: usercsrf.token
                });

            expect(userloginResponse.status).toBe(302);
            expect(userloginResponse.headers.location).toContain('/html/loginPage.html?error');
        });

        test('Should return 302 and redirect to login for login with non-existing user', async () => {
            let userAgent;
            let usercsrf;

            userAgent = request.agent(baseUrl);

            const usercsrfResponse = await userAgent.get('/api/csrf');
            usercsrf = usercsrfResponse.body;

            const userloginResponse = await userAgent
                .post('/login')
                .type('form')
                .send({
                    username: 'NON_EXISTING_USER',
                    password: 'testpassword',
                    [usercsrf.parameterName]: usercsrf.token
                });

            expect(userloginResponse.status).toBe(302);
            expect(userloginResponse.headers.location).toContain('/html/loginPage.html?error');
        });

        test('Should return 302 and redirect to login for login with missing username', async () => {
            let userAgent;
            let usercsrf;

            userAgent = request.agent(baseUrl);

            const usercsrfResponse = await userAgent.get('/api/csrf');
            usercsrf = usercsrfResponse.body;

            const userloginResponse = await userAgent
                .post('/login')
                .type('form')
                .send({
                    password: 'testpassword',
                    [usercsrf.parameterName]: usercsrf.token
                });

            expect(userloginResponse.status).toBe(302);
            expect(userloginResponse.headers.location).toContain('/html/loginPage.html?error');
        });

        test('Should return 302 and redirect to login for login with missing password', async () => {
            let userAgent;
            let usercsrf;

            userAgent = request.agent(baseUrl);

            const usercsrfResponse = await userAgent.get('/api/csrf');
            usercsrf = usercsrfResponse.body;

            const userloginResponse = await userAgent
                .post('/login')
                .type('form')
                .send({
                    username: 'api.test@example.com',
                    [usercsrf.parameterName]: usercsrf.token
                });

            expect(userloginResponse.status).toBe(302);
            expect(userloginResponse.headers.location).toContain('/html/loginPage.html?error');
        });

        test('Should return 403 for login with missing csrf token', async () => {
            let userAgent;
            userAgent = request.agent(baseUrl);

            const userloginResponse = await userAgent
                .post('/login')
                .type('form')
                .send({
                    username: 'api.test@example.com',
                    password: 'testpassword'
                });

            expect(userloginResponse.status).toBe(403);
        });

        test('Should return 403 for login with invalid csrf token', async () => {
            let userAgent;

            userAgent = request.agent(baseUrl);

            const fakeCsrfToken = {
                headerName: 'X-CSRF-TOKEN',
                parameterName: '_csrf',
                token: 'INVALID_CSRF_TOKEN'
            };

            const userloginResponse = await userAgent
                .post('/login')
                .type('form')
                .send({
                    username: 'api.test@example.com',
                    password: 'testpassword',
                    [fakeCsrfToken.parameterName]: fakeCsrfToken.token
                });

            expect(userloginResponse.status).toBe(403);
        });
    });

    describe('POST /signup', () => {

        test('should successfully register a new user', async () => {
            let userAgent;
            let usercsrf;

            userAgent = request.agent(baseUrl);

            const usercsrfResponse = await userAgent.get('/api/csrf');
            usercsrf = usercsrfResponse.body;

            const testUser = {
                ...validUser,
                email: `test-${Date.now()}@example.com`,
                phoneNumber: `45${Date.now()}`
            };

            const response = await userAgent
                .post('/signup')
                .type('form')
                .set(usercsrf.headerName, usercsrf.token)
                .send(testUser);

            expect(response.status).toBe(200);
            expect(response.text).toBe('Signup successful');
        });

        test('should return 400 when passwords do not match', async () => {
            let userAgent;
            let usercsrf;

            userAgent = request.agent(baseUrl);

            const usercsrfResponse = await userAgent.get('/api/csrf');
            usercsrf = usercsrfResponse.body;

            const response = await userAgent
                .post('/signup')
                .type('form')
                .set(usercsrf.headerName, usercsrf.token)
                .send({
                    ...validUser,
                    email: 'mismatch@example.com',
                    confirmPassword: 'differentpassword'
                });

            expect(response.status).toBe(400);
            expect(response.text).toBe('Passwords do not match');
        });

        test('should return 400 when email is already registered', async () => {
            let userAgent;
            let usercsrf;

            userAgent = request.agent(baseUrl);

            const usercsrfResponse = await userAgent.get('/api/csrf');
            usercsrf = usercsrfResponse.body;

            const response = await userAgent
                .post('/signup')
                .type('form')
                .set(usercsrf.headerName, usercsrf.token)
                .send({
                    ...validUser,
                    email: 'api.test@example.com'
                });

            expect(response.status).toBe(400);
            expect(response.text).toBe('Email is already registered');
        });

        test('should return 400 when phone number is already registered', async () => {
            let userAgent;
            let usercsrf;

            userAgent = request.agent(baseUrl);

            const usercsrfResponse = await userAgent.get('/api/csrf');
            usercsrf = usercsrfResponse.body;

            const response = await userAgent
                .post('/signup')
                .type('form')
                .set(usercsrf.headerName, usercsrf.token)
                .send({
                    ...validUser,
                    phoneNumber: '+4599999999'
                });

            expect(response.status).toBe(400);
            expect(response.text).toBe('Phone number is already registered');
        });

        test('should reject a request with missing name', async () => {
            const { name, ...userWithoutName } = validUser;

            let userAgent;
            let usercsrf;

            userAgent = request.agent(baseUrl);

            const usercsrfResponse = await userAgent.get('/api/csrf');
            usercsrf = usercsrfResponse.body;

            const response = await userAgent
                .post('/signup')
                .type('form')
                .set(usercsrf.headerName, usercsrf.token)
                .send(userWithoutName);

            expect(response.status).toBe(400);
        });

        test('should reject a request with missing email', async () => {
            const { email, ...userWithoutEmail } = validUser;

            let userAgent;
            let usercsrf;

            userAgent = request.agent(baseUrl);

            const usercsrfResponse = await userAgent.get('/api/csrf');
            usercsrf = usercsrfResponse.body;

            const response = await userAgent
                .post('/signup')
                .type('form')
                .set(usercsrf.headerName, usercsrf.token)
                .send(userWithoutEmail);

            expect(response.status).toBe(400);
        });

        test('should reject a request with missing phone number', async () => {
            const { phoneNumber, ...userWithoutPhone } = validUser;

            let userAgent;
            let usercsrf;

            userAgent = request.agent(baseUrl);

            const usercsrfResponse = await userAgent.get('/api/csrf');
            usercsrf = usercsrfResponse.body;

            const response = await userAgent
                .post('/signup')
                .type('form')
                .set(usercsrf.headerName, usercsrf.token)
                .send(userWithoutPhone);

            expect(response.status).toBe(400);
        });

        test('should reject a request with missing birthday', async () => {
            const { birthday, ...userWithoutBirthday } = validUser;

            let userAgent;
            let usercsrf;

            userAgent = request.agent(baseUrl);

            const usercsrfResponse = await userAgent.get('/api/csrf');
            usercsrf = usercsrfResponse.body;

            const response = await userAgent
                .post('/signup')
                .type('form')
                .set(usercsrf.headerName, usercsrf.token)
                .send(userWithoutBirthday);

            expect(response.status).toBe(400);
        });

        test('should reject a request with invalid birthday format', async () => {
            let userAgent;
            let usercsrf;

            userAgent = request.agent(baseUrl);

            const usercsrfResponse = await userAgent.get('/api/csrf');
            usercsrf = usercsrfResponse.body;

            const response = await userAgent
                .post('/signup')
                .type('form')
                .set(usercsrf.headerName, usercsrf.token)
                .send({
                    ...validUser,
                    birthday: '15-05-2000'
                });

            expect(response.status).toBe(400);
        });

        test('should reject a request with missing address', async () => {
            const { address, ...userWithoutAddress } = validUser;

            let userAgent;
            let usercsrf;

            userAgent = request.agent(baseUrl);

            const usercsrfResponse = await userAgent.get('/api/csrf');
            usercsrf = usercsrfResponse.body;

            const response = await userAgent
                .post('/signup')
                .type('form')
                .set(usercsrf.headerName, usercsrf.token)
                .send(userWithoutAddress);

            expect(response.status).toBe(400);
        });

        test('should reject a request with missing password', async () => {
            const { password, ...userWithoutPassword } = validUser;

            let userAgent;
            let usercsrf;

            userAgent = request.agent(baseUrl);

            const usercsrfResponse = await userAgent.get('/api/csrf');
            usercsrf = usercsrfResponse.body;

            const response = await userAgent
                .post('/signup')
                .type('form')
                .set(usercsrf.headerName, usercsrf.token)
                .send(userWithoutPassword);

            expect(response.status).toBe(400);
        });

        test('should reject a request with missing confirm password', async () => {
            const { confirmPassword, ...userWithoutConfirmPassword } = validUser;

            let userAgent;
            let usercsrf;

            userAgent = request.agent(baseUrl);

            const usercsrfResponse = await userAgent.get('/api/csrf');
            usercsrf = usercsrfResponse.body;

            const response = await userAgent
                .post('/signup')
                .type('form')
                .set(usercsrf.headerName, usercsrf.token)
                .send(userWithoutConfirmPassword);

            expect(response.status).toBe(400);
        });
    });
});
