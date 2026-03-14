import dotenv from 'dotenv';
import path from 'path';

const envPath = path.resolve(__dirname, '../../../.env');

import request from 'supertest';
import { prisma } from '../prisma';
import { app } from '../index';

describe('OTP Integration Tests', () => {
const testUser = {
  south_african_id: `1234567890${Date.now()}`.slice(0, 13),
  email: `test-${Date.now()}@test.com`,
  first_name: "Integration",
  last_name: "Test",
  password_hash: "hashed_password",
  status: "active"
};

  beforeAll(async () => {
    await prisma.user.create({ data: testUser });
  });

  afterAll(async () => {
    await prisma.authOtp.deleteMany({
      where: { south_african_id: testUser.south_african_id }
    });
    await prisma.user.deleteMany({
      where: { email: testUser.email }
    });
    await prisma.$disconnect();
  });

  it("Should complete full OTP flow", async () => {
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