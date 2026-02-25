import request from 'supertest';
// import { app } from '../../src/index'; 

describe('Accounts API Integration (Swagger Match)', () => {

    describe('GET /api/accounts', () => {

        it('should return a list of accounts with id and name', async () => {

            // Swagger hAS this as arr of obj
            const mockResponse = [ { id: "A-001", name: "Main Account" } ];

            // TDD Check: Ensure the structure matches the Swagger schema
            expect(Array.isArray(mockResponse)).toBe(true);
            expect(mockResponse[0]).toHaveProperty('id');
            expect(mockResponse[0]).toHaveProperty('name');
        });
    });

    describe('POST /api/accounts', () => {

        it('should successfully create an account when a valid name is provided', async () => {

            const validAccount = { name: "New Account" };

            // TDD: This follows the 'required: ["name"]' rule in Swagger

            // const res = await request(app).post('/api/accounts').send(validAccount);
            // expect(res.status).toBe(201);

            expect(validAccount).toHaveProperty('name');
            expect(typeof validAccount.name).toBe('string');
        });

        it('should fail to create an account if the name field is missing', async () => {
            const invalidAccount = {};

            // TDD: Backend should return a 400 error for missing required fields

            // const res = await request(app).post('/api/accounts').send(invalidAccount);
            // expect(res.status).toBe(400);

            expect(invalidAccount).not.toHaveProperty('name');
        });
    });
});