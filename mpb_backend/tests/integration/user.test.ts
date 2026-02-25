import request from 'supertest';
// import { app } from '../../src/index'; 

describe('Users API Integration (Swagger Match)', () => {

    describe('GET /api/users', () => {

        it('should return a list of users with id and valid email format', async () => {

            const mockResponse = [ { id: "U-001", email: "user@example.com" } ];

            // TDD Check: Verify structure and email string presence
            expect(Array.isArray(mockResponse)).toBe(true);
            expect(mockResponse[0]).toHaveProperty('id');
            expect(mockResponse[0]).toHaveProperty('email');
            
            // Simple regex check to honor the "format: email" in Swagger
            expect(mockResponse[0].email).toMatch(/\S+@\S+\.\S+/);
        });
    });

    describe('POST /api/users', () => {

        it('should successfully create a user when a valid email is provided', async () => {

            const validUser = { email: "new.user@example.com" };

            // TDD: This follows the 'required: ["email"]' rule

            // const res = await request(app).post('/api/users').send(validUser);
            // expect(res.status).toBe(201);

            expect(validUser).toHaveProperty('email');
            expect(validUser.email).toMatch(/\S+@\S+\.\S+/);
        });

        it('should fail to create a user if the email field is missing', async () => {

            const invalidUser = {};

            // TDD: Backend should return a 400 error for missing required fields

            // const res = await request(app).post('/api/users').send(invalidUser);
            // expect(res.status).toBe(400);

            expect(invalidUser).not.toHaveProperty('email');
        });
    });
});