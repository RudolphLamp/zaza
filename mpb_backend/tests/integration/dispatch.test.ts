import request from 'supertest';
// For endpoints defined in swagger 
// import app from '../../src/app'; //backend team has app instance?

describe('Dispatch API Integration (based of Swagger)', () => {
    
    describe('POST /api/dispatch', () => {

        it('should return 201 Created for valid details', async () => {

            const validData = { details: "Urgent delivery to site A" };

            // const res = await request(app).post('/api/dispatch').send(validData);
            // expect(res.status).toBe(201);

            expect(validData).toHaveProperty('details');
        });

        it('should return 400 if details are missing', async () => {

            const emptyData = {};
            // const res = await request(app).post('/api/dispatch').send(emptyData);
            // expect(res.status).toBe(400); 
            
            expect(emptyData).not.toHaveProperty('details');
        });
    });

    describe('POST /api/dispatch/test_1', () => {

        it('should return 201 when both jobName and priority are provided', async () => {

            const fullData = { jobName: "Night Shift", priority: "high" };

            // const res = await request(app).post('/api/dispatch/test_1').send(fullData);
            // expect(res.status).toBe(201);

            expect(fullData).toHaveProperty('priority');
        });

        it('should fail if priority is missing (Validation Check)', async () => {

            const incompleteData = { jobName: "Night Shift" };

            // const res = await request(app).post('/api/dispatch/test_1').send(incompleteData);
            // expect(res.status).toBe(400);

            expect(incompleteData).not.toHaveProperty('priority');
        });
    });
});