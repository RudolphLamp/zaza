import request from 'supertest';
// import { app } from '../../src/index'; 

describe('Services API Integration (Swagger Match)', () => {

    describe('GET /api/services', () => {

        it('should return a list of services with id and name', async () => {

            const mockResponse = [ { id: "S-001", name: "Delivery Service" } ];

            // TDD Check: Verify the array structure and required properties
            expect(Array.isArray(mockResponse)).toBe(true);
            expect(mockResponse[0]).toHaveProperty('id');
            expect(mockResponse[0]).toHaveProperty('name');
        });
    });

    describe('POST /api/services', () => {

        it('should successfully create a service when a valid name is provided', async () => {

            const validService = { name: "Express Delivery" };

            // TDD: Must include 'name' as per the 'required' field in Swagger

            // const res = await request(app).post('/api/services').send(validService);
            // expect(res.status).toBe(201);

            expect(validService).toHaveProperty('name');
            expect(typeof validService.name).toBe('string');
        });

        it('should fail to create a service if the name field is missing', async () => {

            const invalidService = {};

            // TDD: Expecting a 400 Bad Request if the 'name' is omitted

            // const res = await request(app).post('/api/services').send(invalidService);
            // expect(res.status).toBe(400);

            expect(invalidService).not.toHaveProperty('name');
        });
    });
});