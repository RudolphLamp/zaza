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

            const res = await request(app).post('/api/workOrders/1/progress').send({
                comment: "Work halfway done",
                photoUrl: "http://example.com/photo.jpg"
            });

            //ASSERT
            expect(res.status).toBe(201);
            expect(res.body.state).toBe('awaitingApproval');
        });

        it('Should fail if comment is missing', async () => {

            const res = await request(app).post('/api/workOrders/3/progress').send({
                comment: "Test",
                photoUrl: "url"
            });

            //ASSSERT
            expect(res.status).toBe(409);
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

    //TDD - lifecycle of workorder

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

    //Update workorder
    describe('PATCH /api/workOrders/:id', () => {

        it('should update work order fields', async () => {

            const res = await request(app).patch('/api/workOrders/1').send({ priority: 'high' });

            //ASSERT
            expect(res.status).toBe(200);
            expect(res.body.priority).toBe('high');
        });

        it('should return 404 for invalid id', async () => {

            const res = await request(app).patch('/api/workOrders/9999').send({ priority: 'low' });

            //ASSERT
            expect(res.status).toBe(404);
        });
    });//END_UpdateWorkOrder

    //DELETE workorder
    describe('DELETE /api/workOrders/:id', () => {

        it('should delete pending work order', async () => {

            const res = await request(app).delete('/api/workOrders/10');
            
            //ASSERT
            expect(res.status).toBe(204);
        });

        it('should fail if work order is inProgress', async () => {

            const res = await request(app).delete('/api/workOrders/1');
            
            //ASSERT
            expect(res.status).toBe(409);
        });
    });//END_DEleteWOrkOrder

    //ASSIGN workorder
    describe('PATCH /api/workOrders/:id/assign', () => {

        it('should assign team and move to inProgress', async () => {

            const workOrder1 = await request(app).post('/api/workOrders').send({ faultId: 1 });
            expect(workOrder1.status).toBe(201);
            const workOrderId = workOrder1.body.id;

            const res = await request(app).patch('/api/workOrders/${workOrderId}/assign').send({ teamId: 5, teamLeaderId: 3 });

            //ASSERT
            expect(res.status).toBe(200);
            expect(res.body.state).toBe('inProgress');
        });

        it('should fail if not in pending state', async () => {

            const res = await request(app).patch('/api/workOrders/2/assign').send({ teamId: 5, teamLeaderId: 3 });

            //ASSERT
            expect(res.status).toBe(409);
        });

        it('should fail if teamId missing', async () => {

            const res = await request(app).patch('/api/workOrders/1/assign').send({});

            //ASSERT
            expect(res.status).toBe(400);
        });
    });//END_AssignWorkORder

    //APPROVE work order
    describe('PATCH /api/workOrders/:id/approve', () => {

        it('should move to resolved and free workers', async () => {

            const res = await request(app).patch('/api/workOrders/1/approve');

            //ASSERT
            expect(res.status).toBe(200);
            expect(res.body.state).toBe('resolved');
            expect(res.body.workerAvailable).toBe(true);
        });

        it('should fail if not awaitingApproval', async () => {

            const res = await request(app).patch('/api/workOrders/2/approve');

            //ASSERT
            expect(res.status).toBe(409);
        });
    });//END_approve work order

    //REJECT workorder
    describe('PATCH /api/workOrders/:id/reject', () => {

        it('should move back to inProgress', async () => {

            const res = await request(app).patch('/api/workOrders/1/reject');

            //ASSERT
            expect(res.status).toBe(200);
            expect(res.body.state).toBe('inProgress');
        });
    });//END_reject workorders

    //Replace worker
    describe('PATCH /api/workOrders/:id/replaceWorker', () => {

        it('should replace worker if valid', async () => {

            const res = await request(app).patch('/api/workOrders/1/replaceWorker').send({ oldWorkerId: 5, newWorkerId: 7 });

            //ASSERT
            expect(res.status).toBe(200);
        });

        it('should fail if departments mismatch', async () => {

            const res = await request(app).patch('/api/workOrders/1/replaceWorker').send({ oldWorkerId: 5, newWorkerId: 20 });

            //ASSERT
            expect(res.status).toBe(409);
        });
    });//END_replace worker

    //Reassign team
    describe('PATCH /api/workOrders/:id/reassignTeam', () => {

        it('should reassign entire team', async () => {

            const res = await request(app).patch('/api/workOrders/1/reassignTeam').send({ newTeamId: 9 });

            //ASSERT
            expect(res.status).toBe(200);
        });
    });//END_reassign team
});//END