import request from 'supertest';
import { app } from '../../../src/index'; 

// TODO: Temporary skip for Demo 1; re-enable once accounts endpoints/contract are finalized.
describe.skip('Accounts API Integration (Swagger Match)', () => {

    describe('GET /api/accounts', () => {

        it('should return a list of accounts with id and name', async () => {

            const res = await request(app).get('/api/accounts');

            //Assert
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);

            //If db has data
            if (res.body.length>0){

                expect(res.body[0]).toHaveProperty('id');
                expect(res.body[0]).toHaveProperty('name');
            }//END_if
        });
    });

    describe('POST /api/accounts', () => {

        //Test valid account creation
        it('should successfully create an account when a valid name is provided', async () => {

            const validAccount = { name: "Integration Test Account" };

            const res = await request(app).post('/api/accounts').send(validAccount);

            //ASSERT
            expect(res.status).toBe(201);
            expect(res.body).toHaveProperty('id');
            expect(res.body.name).toBe(validAccount.name);
        });

        //Test invalid account creation
        it('should fail to create an account if the name field is missing', async () => {
            const invalidAccount = {};

            const res = await request(app).post('/api/accounts').send(invalidAccount);

            //ASSERT
            expect(res.status).toBe(400);
        });
    });
});
