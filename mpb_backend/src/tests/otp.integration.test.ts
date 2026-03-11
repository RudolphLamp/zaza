import request from 'supertest';
import express from 'express';
import { prisma } from '../prisma';
import usersRouter from '../user/index'; // Import your router

// Create app locally in the test
const app = express();
app.use(express.json());
app.use('/api/users', usersRouter);
describe('OTP Integration Tests', () => {

    const testUser = {
        south_african_id: "1234567890123",
        email: "u24673481@tuks.co.za",
        first_name: "Integration",
        last_name: "Test",
        password_hash: "hashed_password",
        status: "active"
    };

    beforeAll(async () => {
        await prisma.user.create({data: testUser});
    });

    afterAll(async () =>{
        await prisma.authOtp.deleteMany({
            where: {south_african_id: testUser.south_african_id}
        });

        await prisma.user.deleteMany({
            where: {email: testUser.email}
        });

        await prisma.$disconnect();
    });

    it("Should complete full OTP flow", async () => {
        //request OTP
        const requestResponse = await request(app)
      .post('/api/users/request-otp')
      .send({ email: testUser.email });

    expect(requestResponse.status).toBe(200);
    expect(requestResponse.body.message).toBe('OTP sent successfully');

     const otpRecord = await prisma.authOtp.findFirst({
      where: {
        south_african_id: testUser.south_african_id,
        is_used: false
      },
      orderBy: { created_at: 'desc' }
    });

    expect(otpRecord).toBeTruthy();
    });
});