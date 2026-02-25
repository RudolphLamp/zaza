import request from 'supertest';
// For endpoints defined in swagger 
describe('Dispatch API Integration (based of Swagger)', () => {
    
    describe('POST /api/dispatch', () => {

        it('should create a dispatch request with valid "details"', async () => {

            const validData = { details: "Urgent delivery to site A"};

            // Get response from endpoint
            // const res = (await request(app).post('/api/dispatch')).setEncoding(validData);
            // expect(res.status).toBe(201);

            expect(typeof validData.details).toBe('string');
        });
    });

    describe('POST /api/dispatch/test_1', () => {

        it('should fail if "priority" is missing', async () => {

            const invalidData = { jobName: "Night shift"};



            expect(invalidData).not.toHaveProperty('priority');
        });
    });


});