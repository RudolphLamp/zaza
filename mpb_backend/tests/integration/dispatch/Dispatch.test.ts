import request from 'supertest';
import { app } from '../../../src/index'; 

// TODO: Temporary skip for Demo 1; re-enable once /api/workOrders endpoints are implemented.
describe.skip('Dispatch API Integration (based of Swagger)', () => {
    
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

    // // submitProgress
    // describe('POST /api/workOrders/:id/progress', () => {

    //     it('Shuold submit progress with photo and comment successfully', async () => {

    //         const res = await request(app).post('/api/workOrders/1/progress').send({
    //             comment: "Work halfway done",
    //             photoUrl: "http://example.com/photo.jpg"
    //         });

    //         //ASSERT
    //         expect(res.status).toBe(201);
    //         expect(res.body.state).toBe('awaitingApproval');
    //     });

    //     it('Should fail if comment is missing', async () => {

    //         const res = await request(app).post('/api/workOrders/3/progress').send({
    //             comment: "Test",
    //             photoUrl: "url"
    //         });

    //         //ASSSERT
    //         expect(res.status).toBe(409);
    //     });
    // });

    // // workOrderApproved
    // describe('Patch /api/workOrders/:id/approve', () => {

    //     it('should approve work order and set worker available', async () => {

    //         const res = await request(app).patch('/api/workOrders/123/approve');

    //         expect(res.status).toBe(200);
    //         expect(res.body.state).toBe('resolved');
    //         expect(res.body.workerAvailable).toBe(true);
    //     });

    //     it('Should fail for non-existent work order', async () => {

    //         const res = await request(app).patch('/api/workOrders/9999/approve');

    //         expect(res.status).toBe(404);
    //     });
    // });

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

    //Create work order
    describe('POST /api/workOrders', () => {

        it('should create a work order in pending state', async () => {

            const res = await request(app).post('/api/workOrders').send({ faultId: 1 });

            //ASSERT
            expect(res.status).toBe(201);
            expect(res.body.state).toBe('pending');
        });

        it('should fail if faultId is missing', async () => {

            const res = await request(app).post('/api/workOrders').send({});

            //ASSERT
            expect(res.status).toBe(400);
        });
    });//END_createWorkorder


    //TDD - lifecycle of workorder
    describe('WorkOrder Lifecycle', () => {

        let workOrderId: number;

        beforeEach(async () => {

            const res = await request(app).post('/api/workOrders').send({ faultId: 1 });

            expect(res.status).toBe(201);
            workOrderId = res.body.id;
        });

        it('should assign team and move to inProgress', async () => {

            const res = await request(app).patch(`/api/workOrders/${workOrderId}/assign`).send({ teamId: 5, teamLeaderId: 3 });

            //ASSERT
            expect(res.status).toBe(200);
            expect(res.body.state).toBe('inProgress');
        });

        it('should fail approving if not awaitingApproval', async () => {

            const res = await request(app).patch(`/api/workOrders/${workOrderId}/approve`);

            //ASSERT
            expect(res.status).toBe(409);
        });

        it('should submit progress and move to awaitingApproval', async () => {

            // move to inProgress first
            await request(app).patch(`/api/workOrders/${workOrderId}/assign`).send({ teamId: 5, teamLeaderId: 3 });

            const res = await request(app).post(`/api/workOrders/${workOrderId}/progress`)
                .send({
                    comment: "Halfway done",
                    photoUrl: "http://example.com/photo.jpg"
                });

            //ASSERT
            expect(res.status).toBe(201);
            expect(res.body.state).toBe('awaitingApproval');
        });

        it('should approve work order and move to resolved', async () => {

            await request(app).patch(`/api/workOrders/${workOrderId}/assign`).send({ teamId: 5, teamLeaderId: 3 });

            await request(app).post(`/api/workOrders/${workOrderId}/progress`)
                .send({
                    comment: "Completed",
                    photoUrl: "url"
                });

            const res = await request(app).patch(`/api/workOrders/${workOrderId}/approve`);

            expect(res.status).toBe(200);
            expect(res.body.state).toBe('resolved');
            expect(res.body.workerAvailable).toBe(true);
        });

        it('should reject work order and move back to inProgress', async () => {

            await request(app).patch(`/api/workOrders/${workOrderId}/assign`)
                .send({ teamId: 5, teamLeaderId: 3 });

            await request(app).post(`/api/workOrders/${workOrderId}/progress`)
                .send({
                    comment: "Needs review",
                    photoUrl: "url"
                });

            const res = await request(app)
                .patch(`/api/workOrders/${workOrderId}/reject`);

            expect(res.status).toBe(200);
            expect(res.body.state).toBe('inProgress');
        });
        
        it('should update work order fields', async () => {

            const res = await request(app).patch(`/api/workOrders/${workOrderId}`)
                .send({ priority: 'high' });

            expect(res.status).toBe(200);
            expect(res.body.priority).toBe('high');
        });

        it('should delete pending work order', async () => {

            const delRes = await request(app).delete(`/api/workOrders/${workOrderId}`);

            expect(delRes.status).toBe(204);

            const getRes = await request(app).get('/api/workOrders/${workOrderId}');

            expect(getRes.status).toBe(404);
        });
    });//END_workOrder_Lifecycle
});//END
