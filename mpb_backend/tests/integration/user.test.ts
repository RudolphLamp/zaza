import request from 'supertest';
import { app } from '../../src/index'; 

describe('Users API Integration (Swagger Match)', () => {

    describe('GET /api/users', () => {

        it('should return a list of users with id and valid email format', async () => {

            const res = await request(app).get('/api/users');

            //ASSERT
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
            
            if (res.body.length>0){

                expect(res.body[0]).toHaveProperty('id');
                expect(res.body[0]).toHaveProperty('email');
                expect(res.body[0].email).toMatch(/\S+@\S+\.\S+/);
            }//END_if
        });
    });

    describe('POST /api/users', () => {

        it('should successfully create a user when a valid email is provided', async () => {

            const validUser = { email: "new.user@example.com" };

            const res = await request(app).post('/api/users').send(validUser);

            //ASSERT
            expect(res.status).toBe(201);
            expect(res.body.user.email).toBe(validUser.email);
        });

        it('should fail to create a user if the email field is missing', async () => {

            const invalidUser = {};

            const res = await request(app).post('/api/users').send(invalidUser);

            //ASSERT
            expect(res.status).toBe(400);
        });
    });
});