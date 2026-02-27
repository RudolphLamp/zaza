import request from 'supertest';
import { app } from '../../src/index'; 

describe('Dispatch API Integration (based of Swagger)', () => {
    
    describe('POST /api/dispatch', () => {

        it('should return 201 Created for valid details', async () => {

            const validData = { details: "Urgent delivery to site A" };

            const res = await request(app).post('/api/dispatch').send(validData);

            //ASSERT
            expect(res.status).toBe(201);
            expect(res.body.dispatch.details).toBe(validData.details);
        });

        it('should return 400 if details are missing', async () => {//Empty request

            const emptyData = {};
            const res = await request(app).post('/api/dispatch').send(emptyData);

            //ASSERT
            expect(res.status).toBe(400);
        });
    });

    describe('POST /api/dispatch/test_1', () => {

        it('should return 201 when both jobName and priority are provided', async () => {//Correctly with priority

            const fullData = { jobName: "Night Shift", priority: "high" };
            const res = await request(app).post('/api/dispatch/test_1').send(fullData);

            //ASSERT
            expect(res.status).toBe(201);
            expect(res.body.data.priority).toBe("high");
        });

        it('should fail if priority is missing (Validation Check)', async () => {//Without priority

            const incompleteData = { jobName: "Night Shift" };
            const res = await request(app).post('/api/dispatch/test_1').send(incompleteData);

            //ASSERT
            expect(res.status).toBe(400);
        });
    });
});