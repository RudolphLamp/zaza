import request from 'supertest';
import { app } from '../../src/index'; 

describe('FieldOps API Integration (Swagger Match)', () => {

    describe('GET /api/field-ops', () => {

        it('should return a list of field operations with id and operation type', async () => {

            const res = await request(app).get('/api/field-ops');

            //ASSERT
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
            
            if (res.body.length>0) {

                expect(res.body[0]).toHaveProperty('id');
                expect(res.body[0]).toHaveProperty('operation');
            }//END_if
        });
    });

    describe('POST /api/field-ops', () => {

        it('should successfully create a field operation when a valid operation type is provided', async () => {

            const validOp = { operation: "Inspection" };

            const res = await request(app).post('/api/field-ops').send(validOp);

            //ASSERT
            expect(res.status).toBe(201);
        });

        it('should fail to create an operation if the operation field is missing', async () => {

            const invalidOp = {};

            const res = await request(app).post('/api/field-ops').send(invalidOp);

            //ASSERT
            expect(res.status).toBe(400);
        });
    });
});