import request from 'supertest';
import express from 'express';
import bcrypt from 'bcrypt';
import { prisma } from '../prisma';
import { sendEmail } from '../_mocks_/sendEmail';
import usersRouter from '../user/index'; 

const app = express();
app.use(express.json());
app.use('/api/users', usersRouter);

jest.mock('../sendEmail');
jest.mock('bcrypt');

describe('OTP Authentication', () => {
  const testUser = {
    south_african_id: '1234567890123',
    email: 'test@test.com',
    first_name: 'Test',
    last_name: 'User',
    password_hash: 'hashed_password',
    status: 'active'
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    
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

    it('should return 429 if rate limit exceeded', async () => {
      // Make 4 requests (limit is 3)
      for (let i = 0; i < 4; i++) {
        const response = await request(app)
          .post('/api/users/request-otp')
          .send({ email: testUser.email });

        if (i < 3) {
          expect(response.status).toBe(200);
        } else {
          expect(response.status).toBe(429);
          expect(response.body.error).toBe('Too many OTP requests');
        }
      }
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

      // Verify OTP was stored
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
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed_otp');

      const response = await request(app)
        .post('/api/users/request-otp')
        .send({ email: testUser.email });

      expect(response.status).toBe(200);
      
      // Verify email was sent
      expect(sendEmail).toHaveBeenCalledTimes(1);
      expect(sendEmail).toHaveBeenCalledWith({
        to: testUser.email,
        subject: 'Login verification',
        html: expect.stringContaining('one time pin'),
        text: expect.stringContaining('one time pin')
      });

      // Verify OTP is in the email content (but not in the response)
      const emailCall = (sendEmail as jest.Mock).mock.calls[0][0];
      expect(emailCall.html).toMatch(/<h3>\d{6}<\/h3>/);
    });
  });

  describe('POST /api/users/verify-otp', () => {
    let validOtp: string;
    let otpRecord: any;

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

    it('should return 401 for non-existent user', async () => {
      const response = await request(app)
        .post('/api/users/verify-otp')
        .send({ email: 'nonexistent@test.com', otp: validOtp });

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
        .send({ email: testUser.email, otp: validOtp });

      expect(response.status).toBe(403);
      expect(response.body.error).toBe('ACCOUNT_INACTIVE');
    });

    it('should return 401 for invalid OTP', async () => {
      const response = await request(app)
        .post('/api/users/verify-otp')
        .send({ email: testUser.email, otp: 'wrong-otp' });

      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Invalid OTP');
    });

    it('should return 401 for expired OTP', async () => {
      // Create expired OTP
      await prisma.authOtp.create({
        data: {
          south_african_id: testUser.south_african_id,
          otp_hash: await bcrypt.hash('expired', 10),
          purpose: 'LOGIN',
          expires_at: new Date(Date.now() - 1000), // Expired
          is_used: false
        }
      });

      const response = await request(app)
        .post('/api/users/verify-otp')
        .send({ email: testUser.email, otp: 'expired' });

      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Invalid or expired OTP');
    });

    it('should return 401 for already used OTP', async () => {
      // Mark OTP as used
      await prisma.authOtp.update({
        where: { auth_id: otpRecord.auth_id },
        data: { is_used: true }
      });

      const response = await request(app)
        .post('/api/users/verify-otp')
        .send({ email: testUser.email, otp: validOtp });

      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Invalid or expired OTP');
    });

    it('should successfully verify OTP and return tokens', async () => {
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const response = await request(app)
        .post('/api/users/verify-otp')
        .send({ email: testUser.email, otp: validOtp });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body.user).toHaveProperty('email', testUser.email);
      expect(response.body.roles).toBeInstanceOf(Array);

      // Verify OTP was marked as used
      const usedOtp = await prisma.authOtp.findUnique({
        where: { auth_id: otpRecord.auth_id }
      });
      expect(usedOtp?.is_used).toBe(true);
    });

    it('should handle rate limiting', async () => {
      // Make 6 attempts (limit is 5)
      for (let i = 0; i < 6; i++) {
        const response = await request(app)
          .post('/api/users/verify-otp')
          .send({ email: testUser.email, otp: 'wrong' });

        if (i < 5) {
          expect(response.status).toBe(401);
        } else {
          expect(response.status).toBe(429);
          expect(response.body.error).toBe('Too many verification attempts');
        }
      }
    });
  });
});