import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

import request from 'supertest';
import bcrypt from 'bcrypt';
import { prisma } from '../prisma';
import { app } from '../index';
import { rateLimitStore } from '../user/index';

// Mock email to avoid external dependency
jest.mock('../user/sendEmail', () => ({
  sendEmail: jest.fn().mockResolvedValue(true)
}));

describe('OTP Integration Tests', () => {
  let testUser: {
    south_african_id: string;
    email: string;
    first_name: string;
    last_name: string;
    password_hash: string;
    status: string;
  };

  const createUniqueTestUser = async () => {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    return {
      south_african_id: `${timestamp}${random}`.slice(0, 13),
      email: `test-${timestamp}-${random}@test.com`,
      first_name: "Integration",
      last_name: "Test",
      password_hash: await bcrypt.hash("Test123!@#", 10),
      status: "active"
    };
  };

  beforeEach(() => {
    jest.clearAllMocks();
    rateLimitStore.clear();
  });

  afterEach(async () => {
    if (testUser) {
      await prisma.authOtp.deleteMany({
        where: { south_african_id: testUser.south_african_id }
      });
      await prisma.user.deleteMany({
        where: { email: testUser.email }
      });
    }
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('Login OTP Flow', () => {
    beforeEach(async () => {
      testUser = await createUniqueTestUser();
      await prisma.user.create({ data: testUser });
    });

    it("Should complete full login OTP flow", async () => {
      const requestResponse = await request(app)
        .post('/api/users/request-otp')
        .send({ email: testUser.email });

      expect(requestResponse.status).toBe(200);
      expect(requestResponse.body.message).toBe('OTP sent successfully');
      expect(requestResponse.body.expiresIn).toBe(300);

      const otpRecord = await prisma.authOtp.findFirst({
        where: {
          south_african_id: testUser.south_african_id,
          purpose: "LOGIN",
          is_used: false
        },
        orderBy: { created_at: 'desc' }
      });

      expect(otpRecord).toBeTruthy();
      expect(otpRecord?.purpose).toBe('LOGIN');
      expect(otpRecord?.is_used).toBe(false);
    });

    it("Should return 401 for invalid OTP in login flow", async () => {
      await request(app)
        .post('/api/users/request-otp')
        .send({ email: testUser.email });

      const verifyResponse = await request(app)
        .post('/api/users/verify-otp')
        .send({ 
          email: testUser.email, 
          otp: '000000',
          type: 'LOGIN'
        });

      expect(verifyResponse.status).toBe(401);
      expect(verifyResponse.body.error).toBe('Invalid OTP');
    });
  });

  describe('Registration OTP Flow', () => {
    it("Should complete full registration OTP flow", async () => {
      testUser = await createUniqueTestUser();
      
      const registerResponse = await request(app)
        .post('/api/users/register')
        .send({
          south_african_id: testUser.south_african_id,
          first_name: testUser.first_name,
          last_name: testUser.last_name,
          email: testUser.email,
          password: "Test123!@#",
          phone_number: "+27781234567"
        });

      expect(registerResponse.status).toBe(201);
      expect(registerResponse.body.message).toBe("User registered successfully.");
      expect(registerResponse.body.user.email).toBe(testUser.email);

      const otpRecord = await prisma.authOtp.findFirst({
        where: {
          south_african_id: testUser.south_african_id,
          purpose: "REGISTRATION",
          is_used: false
        },
        orderBy: { created_at: 'desc' }
      });

      expect(otpRecord).toBeTruthy();
      expect(otpRecord?.purpose).toBe('REGISTRATION');
      expect(otpRecord?.is_used).toBe(false);
    });
  });

  describe('End-to-End OTP Verification Path', () => {
    it("Should complete full end-to-end OTP verification", async () => {
      testUser = await createUniqueTestUser();
      
      const registerResponse = await request(app)
        .post('/api/users/register')
        .send({
          south_african_id: testUser.south_african_id,
          first_name: testUser.first_name,
          last_name: testUser.last_name,
          email: testUser.email,
          password: "Test123!@#",
          phone_number: "+27781234567"
        });

      expect(registerResponse.status).toBe(201);

      const registrationOtpRecord = await prisma.authOtp.findFirst({
        where: {
          south_african_id: testUser.south_african_id,
          purpose: "REGISTRATION",
          is_used: false
        }
      });

      expect(registrationOtpRecord).toBeTruthy();
      expect(registrationOtpRecord?.purpose).toBe('REGISTRATION');
      expect(registrationOtpRecord?.is_used).toBe(false);
      
      const loginOtpResponse = await request(app)
        .post('/api/users/request-otp')
        .send({ email: testUser.email });

      expect(loginOtpResponse.status).toBe(200);

      const loginOtpRecord = await prisma.authOtp.findFirst({
        where: {
          south_african_id: testUser.south_african_id,
          purpose: "LOGIN",
          is_used: false
        },
        orderBy: { created_at: 'desc' }
      });

      expect(loginOtpRecord).toBeTruthy();
      expect(loginOtpRecord?.purpose).toBe('LOGIN');
      expect(loginOtpRecord?.is_used).toBe(false);
    });
  });

  describe('OTP Edge Cases', () => {
    // Create a fresh test user for each test in this suite
    beforeEach(async () => {
      testUser = await createUniqueTestUser();
      await prisma.user.create({ data: testUser });
    });

    afterEach(async () => {
      if (testUser) {
        await prisma.authOtp.deleteMany({
          where: { south_african_id: testUser.south_african_id }
        });
        await prisma.user.deleteMany({
          where: { email: testUser.email }
        });
      }
    });

    it("Should return 429 when rate limit exceeded for OTP requests", async () => {
      const maxAttempts = 3;
      
      for (let i = 0; i < maxAttempts + 1; i++) {
        const response = await request(app)
          .post('/api/users/request-otp')
          .send({ email: testUser.email });

        if (i < maxAttempts) {
          expect(response.status).toBe(200);
        } else {
          expect(response.status).toBe(429);
          expect(response.body.error).toBe('Too many OTP requests');
        }
      }
    });

    it("Should return 400 for invalid verification type", async () => {
      await request(app)
        .post('/api/users/request-otp')
        .send({ email: testUser.email });

      const response = await request(app)
        .post('/api/users/verify-otp')
        .send({ 
          email: testUser.email, 
          otp: '123456',
          type: 'INVALID_TYPE'
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Invalid verification type');
    });
  });
});