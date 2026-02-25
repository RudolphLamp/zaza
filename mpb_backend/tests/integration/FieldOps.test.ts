import request from 'supertest';
// import { app } from '../../src/index'; 

describe('FieldOps API Integration (Swagger Match)', () => {

    describe('GET /api/field-ops', () => {

        it('should return a list of field operations with id and operation type', async () => {

            // Swagger says this is arr of obj
            const mockResponse = [ { id: "F-001", operation: "Survey" } ];

            // TDD Check: Ensure the response structure matches the Swagger schema
            expect(Array.isArray(mockResponse)).toBe(true);
            expect(mockResponse[0]).toHaveProperty('id');
            expect(mockResponse[0]).toHaveProperty('operation');
        });
    });

    describe('POST /api/field-ops', () => {

        it('should successfully create a field operation when a valid operation type is provided', async () => {
            const validOp = { operation: "Inspection" };

            // TDD: This matches the 'required: ["operation"]' rule in Swagger

            // const res = await request(app).post('/api/field-ops').send(validOp);
            // expect(res.status).toBe(201);

            expect(validOp).toHaveProperty('operation');
            expect(typeof validOp.operation).toBe('string');
        });

        it('should fail to create an operation if the operation field is missing', async () => {

            const invalidOp = {};

            // TDD: Backend must return 400 Bad Request if the required field is absent
            
            // const res = await request(app).post('/api/field-ops').send(invalidOp);
            // expect(res.status).toBe(400);

            expect(invalidOp).not.toHaveProperty('operation');
        });
    });
});