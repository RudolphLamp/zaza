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

    // New endpoints not finalized

    // submitProgress
    describe('POST /api/workOrders/:id/progress', () => {

        it('Shuold submit progress with photo and comment successfully', async () => {

            const progressData = {
                comment: "Installed new AC unit",
                photoUrl: "http://example.com/progress1.jpg"
            };

            const res = await request(app).post('/api/workOrders/123/progress').send(progressData);

            //ASSERT
            expect(res.status).toBe(201);
            expect(res.body.comment).toBe(progressData.comment);
            expect(res.body.photoUrl).toBe(progressData.photoUrl);
            expect(res.body.status).toBe('submitted');
        });

        it('Should fail if comment is missing', async () => {

            const incompleteData = { photoUrl: "http://example.com/progress1.jpg" };
            
            const res = await request(app).post('/api/workOrders/123/progress').send(incompleteData);

            //ASSEERt
            expect(res.status).toBe(400);
        });
    });

    // workOrderApproved
    describe('Patch /api/workOrders/:id/approve', () => {

        it('should approve work order and set worker available', async () => {

            const res = await request(app).patch('/api/workOrders/123/approve');

            expect(res.status).toBe(200);
            expect(res.body.state).toBe('resolved');
            expect(res.body.workerAvailable).toBe(true);
        });

        it('Should fail for non-existent work order', async () => {

            const res = await request(app).patch('/api/workOrders/9999/approve');

            expect(res.status).toBe(404);
        });
    });

      // displayAllWorkOrders
    describe('GET /api/workOrders', () => {

        it('should return all work orders', async () => {

            const res = await request(app).get('/api/workOrders');

            //ASSERT
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body.workOrders)).toBe(true);
        });

        it('should filter work orders by priority', async () => {

            const res = await request(app).get('/api/workOrders').query({ priority: 'high' });

            //ASSERT
            expect(res.status).toBe(200);

            res.body.workOrders.forEach((wo: any) => {
                expect(wo.priority).toBe('high');
            });//EEND_loop
        });

        it('should filter work orders by status and department', async () => {

            const res = await request(app).get('/api/workOrders').query({ status: 'inProgress', department: 'maintenance' });

            //ASSERT
            expect(res.status).toBe(200);

            res.body.workOrders.forEach((wo: any) => {

                expect(wo.status).toBe('inProgress');
                expect(wo.department).toBe('maintenance');
            });//END_loop
        });
    });
});