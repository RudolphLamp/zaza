import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

import request from 'supertest';
import bcrypt from 'bcrypt';
import { prisma } from '../prisma';
import { app } from '../index';
import { sendEmail } from '../user/sendEmail';
import { rateLimitStore } from '../user/index';

jest.mock('../user/sendEmail');
jest.mock('bcrypt');

describe('OTP Authentication', () => {
  let testUser: {
    south_african_id: string;
    email: string;
    first_name: string;
    last_name: string;
    password_hash: string;
    status: string;
  };
  let validOtp: string;
  let otpRecord: any;

  beforeEach(async () => {
    jest.clearAllMocks();
    rateLimitStore.clear();
    
    // Set up bcrypt mock to return a default value
    (bcrypt.hash as jest.Mock).mockResolvedValue('hashed_otp_mock');
    (bcrypt.compare as jest.Mock).mockResolvedValue(true);
    
    // Create unique user for each test
    const timestamp = Date.now();
    testUser = {
      south_african_id: `1234567890${timestamp}`.slice(0, 13),
      email: `test-${timestamp}@test.com`,
      first_name: 'Test',
      last_name: 'User',
      password_hash: 'hashed_password',
      status: 'active'
    };
    
    // Create test user
    await prisma.user.create({
      data: testUser
    });
  });

  afterEach(async () => {
    // Clean up test data
    await prisma.authOtp.deleteMany({
      where: { south_african_id: testUser.south_african_id }
    });
    await prisma.user.deleteMany({
      where: { email: testUser.email }
    });
  });

  describe('POST /api/users/request-otp', () => {
    it('should return 400 if email is missing', async () => {
      const response = await request(app)
        .post('/api/users/request-otp')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('email is required');
    });

    it('should return 400 if email is invalid', async () => {
      const response = await request(app)
        .post('/api/users/request-otp')
        .send({ email: 'invalid-email' });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Invalid email format');
    });

    it('should return generic message for non-existent user', async () => {
      const response = await request(app)
        .post('/api/users/request-otp')
        .send({ email: 'nonexistent@test.com' });

      expect(response.status).toBe(200);
      expect(response.body.message).toBe('If an account exists with this email, an OTP will be sent');
      expect(response.body.expiresIn).toBe(300);
      expect(sendEmail).not.toHaveBeenCalled();
    });

    it('should delete existing unused OTPs', async () => {
      // Create an existing OTP
      await prisma.authOtp.create({
        data: {
          south_african_id: testUser.south_african_id,
          otp_hash: 'old_hash',
          purpose: 'LOGIN',
          expires_at: new Date(Date.now() + 5 * 60 * 1000),
          is_used: false
        }
      });

      // Reset the mock to ensure it returns a valid value for this test
      (bcrypt.hash as jest.Mock).mockResolvedValue('new_hashed_otp');

      const response = await request(app)
        .post('/api/users/request-otp')
        .send({ email: testUser.email });

      expect(response.status).toBe(200);

      // Check old OTP was deleted
      const oldOtp = await prisma.authOtp.findFirst({
        where: {
          south_african_id: testUser.south_african_id,
          otp_hash: 'old_hash'
        }
      });
      expect(oldOtp).toBeNull();
    });

    it('should generate and store OTP with hash', async () => {
      const mockOtpHash = 'hashed_otp_123456';
      (bcrypt.hash as jest.Mock).mockResolvedValue(mockOtpHash);

      const response = await request(app)
        .post('/api/users/request-otp')
        .send({ email: testUser.email });

      expect(response.status).toBe(200);
      expect(response.body.message).toBe('OTP sent successfully');

      const storedOtp = await prisma.authOtp.findFirst({
        where: {
          south_african_id: testUser.south_african_id,
          purpose: 'LOGIN',
          is_used: false
        }
      });

      expect(storedOtp).toBeTruthy();
      expect(storedOtp?.otp_hash).toBe(mockOtpHash);
      expect(storedOtp?.expires_at).toBeInstanceOf(Date);
    });

    it('should send email with OTP', async () => {
      const response = await request(app)
        .post('/api/users/request-otp')
        .send({ email: testUser.email });

      expect(response.status).toBe(200);
      
      expect(sendEmail).toHaveBeenCalledTimes(1);
      expect(sendEmail).toHaveBeenCalledWith({
        to: testUser.email,
        subject: 'Login verification',
        html: expect.stringContaining('one time pin'),
        text: expect.stringContaining('one time pin')
      });

      const emailCall = (sendEmail as jest.Mock).mock.calls[0][0];
      expect(emailCall.html).toMatch(/<div class="otp-code">\d{6}<\/div>/);
    });
  });

  describe('POST /api/users/verify-otp', () => {
    beforeEach(async () => {
      validOtp = '123456';
      const otpHash = await bcrypt.hash(validOtp, 10);
      
      otpRecord = await prisma.authOtp.create({
        data: {
          south_african_id: testUser.south_african_id,
          otp_hash: otpHash,
          purpose: 'LOGIN',
          expires_at: new Date(Date.now() + 5 * 60 * 1000),
          is_used: false
        }
      });
    });

    it('should return 400 if email or otp missing', async () => {
      const response1 = await request(app)
        .post('/api/users/verify-otp')
        .send({ email: testUser.email });
      expect(response1.status).toBe(400);

      const response2 = await request(app)
        .post('/api/users/verify-otp')
        .send({ otp: validOtp });
      expect(response2.status).toBe(400);
    });

    it('should return 400 for invalid type', async () => {
      const response = await request(app)
        .post('/api/users/verify-otp')
        .send({ email: testUser.email, otp: validOtp, type: 'INVALID_TYPE' });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Invalid verification type');
    });

    it('should return 401 for non-existent user', async () => {
      const response = await request(app)
        .post('/api/users/verify-otp')
        .send({ email: 'nonexistent@test.com', otp: validOtp, type: 'LOGIN' });

      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Invalid or expired OTP');
    });

    it('should return 403 for inactive user', async () => {
      await prisma.user.update({
        where: { email: testUser.email },
        data: { status: 'inactive' }
      });

      const response = await request(app)
        .post('/api/users/verify-otp')
        .send({ email: testUser.email, otp: validOtp, type: 'LOGIN' });

      expect(response.status).toBe(403);
      expect(response.body.error).toBe('ACCOUNT_INACTIVE');
    });

    it('should return 401 for invalid OTP', async () => {
      const response = await request(app)
        .post('/api/users/verify-otp')
        .send({ email: testUser.email, otp: 'wrong-otp', type: 'LOGIN' });

      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Invalid OTP');
    });

    it('should return 401 for expired OTP', async () => {
      await prisma.authOtp.create({
        data: {
          south_african_id: testUser.south_african_id,
          otp_hash: await bcrypt.hash('expired', 10),
          purpose: 'LOGIN',
          expires_at: new Date(Date.now() - 1000),
          is_used: false
        }
      });

      const response = await request(app)
        .post('/api/users/verify-otp')
        .send({ email: testUser.email, otp: 'expired', type: 'LOGIN' });

      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Invalid OTP');
    });

    it('should return 401 for already used OTP', async () => {
      await prisma.authOtp.update({
        where: { auth_id: otpRecord.auth_id },
        data: { is_used: true }
      });

      const response = await request(app)
        .post('/api/users/verify-otp')
        .send({ email: testUser.email, otp: validOtp, type: 'LOGIN' });

      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Invalid or expired OTP');
    });

    it('should successfully verify LOGIN OTP and return tokens', async () => {
      const response = await request(app)
        .post('/api/users/verify-otp')
        .send({ email: testUser.email, otp: validOtp, type: 'LOGIN' });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body.user).toHaveProperty('email', testUser.email);
      expect(response.body.roles).toBeInstanceOf(Array);

      const usedOtp = await prisma.authOtp.findUnique({
        where: { auth_id: otpRecord.auth_id }
      });
      expect(usedOtp?.is_used).toBe(true);
    });

    it('should successfully verify REGISTRATION OTP and return tokens', async () => {
      const registrationOtp = '654321';
      const registrationOtpHash = await bcrypt.hash(registrationOtp, 10);
      const registrationRecord = await prisma.authOtp.create({
        data: {
          south_african_id: testUser.south_african_id,
          otp_hash: registrationOtpHash,
          purpose: 'REGISTRATION',
          expires_at: new Date(Date.now() + 5 * 60 * 1000),
          is_used: false
        }
      });

      const response = await request(app)
        .post('/api/users/verify-otp')
        .send({ email: testUser.email, otp: registrationOtp, type: 'REGISTRATION' });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body.user).toHaveProperty('email', testUser.email);
      expect(response.body.roles).toBeInstanceOf(Array);

      const usedOtp = await prisma.authOtp.findUnique({
        where: { auth_id: registrationRecord.auth_id }
      });
      expect(usedOtp?.is_used).toBe(true);
    });
  });
});