import request from 'supertest';
import { app } from '../../src/index'; 

describe('Services API Integration (Swagger Match)', () => {

    describe('GET /api/services', () => {

        it('should return a list of services with id and name', async () => {

            const res = await request(app).get('/api/services');

            // ASSERT
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
            
            if (res.body.length>0) {

                expect(res.body[0]).toHaveProperty('id');
                expect(res.body[0]).toHaveProperty('name');
                expect(res.body[0].id).toBe("S1"); // Matches your router code
            }//END_if
        });
    });

    describe('POST /api/services', () => {

        it('should successfully create a service when a valid name is provided', async () => {

            const validService = { name: "Express Delivery" };

            const res = await request(app).post('/api/services').send(validService);

            //ASSERT
            expect(res.status).toBe(201);
        });

        it('should fail to create a service if the name field is missing', async () => {

            const invalidService = {};

            const res = await request(app).post('/api/services').send(invalidService);

            //ASSERT
            expect(res.status).toBe(400);
        });
    });
});