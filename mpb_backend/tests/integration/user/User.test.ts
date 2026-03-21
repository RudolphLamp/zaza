import request from 'supertest'
import {app} from '../../../src/index'; 
import {prisma} from '../../../src/prisma';


describe('User integration tests', () => {
  beforeAll(async ()=> {
  })

  afterAll(async ()=> {
    await prisma.$disconnect();
  })

  beforeEach(async ()=> {
    await prisma.user.deleteMany();
  })

//helper function
const createAndLoginUser = async () => {
  const dummyUser = await prisma.user.create({
    data: {
      south_african_id: '010101500108',
      email: 'test@gmail.com',
      password_hash: 'Hashedpassword123+',
      first_name: 'Integration',
      last_name: 'Tester',
    },
  })

  const loginResponse = await request(app)
    .post('/api/users/login')
    .send({ email: 'test@example.com', password: 'hashedpassword123' })

    return {
      user: dummyUser,
      token: loginResponse.body.token
    };
};

  describe('Profile retrieval and update', () => { 
    it.skip('should allow an authenticated user to fetch their own profile', async () => {
      const {user, token} = await createAndLoginUser();
      const profileRequest = request(app).get('/api/users/profile').set('Authorization', `Bearer ${token}`);
      const response = await profileRequest;  

      expect(response.status).toBe(200);
      // expect(response.body.email).toBe(user.email);

    })

    it.skip('should allow an authenticated user to update their profile', async ()=> {
      const {user, token} = await createAndLoginUser();
      const updatePayload = {
        first_name: 'MyMom',
        phone_number: '0123456789'
      };

      const updateRequest = request(app).put('/api/users/profile').set('Authorization', `Bearer ${token}`).send(updatePayload);
      const response = await updateRequest;

      expect(response.status).toBe(200);
      expect(response.body.first_name).toBe(updatePayload.first_name);
      expect(response.body.phone_number).toBe(updatePayload.phone_number);

      const dbUser = await prisma.user.findUnique({
        where: {south_african_id: (await user).south_african_id}
      });

      expect(dbUser?.first_name).toBe(updatePayload.first_name);

    })

    it.skip('should return correct error responsse for invalid update payload', async ()=> {
      const {user, token} = await createAndLoginUser();
      const updatePayload = {
        first_name: ""
      };

      const updateRequest = request(app).put('/api/users/profile').set('Authorization', `Bearer ${token}`).send(updatePayload);
      const response = await updateRequest;

      expect(response.status).toBe(401);
    })

    it.skip('should reject unauthenticated requests to profile endpoints', async () => {
      const response = await request(app).get('/api/users/profile');
      expect(response.status).toBe(401);
    })
  });

  describe('Password reset flow', () => { 
    it.skip('should return success for a valid ID in the reset flow', async () => {
      const {user} = await createAndLoginUser();
      const response = await request(app).post('/api/users/forgot-password').send({south_african_id: (await user).south_african_id});

      expect(response.status).toBe(200);
      expect(response.body.message).toBeDefined();
    })

    it.skip('should return an error for an invalidID', async () => {
      const response = await request(app).post('/api/users/forgot-password').send({ south_african_id: '0000000000000'});
      expect(response.status).toBe(404);
      expect(response.body.error).toBeDefined();
    })

    it.skip('should accept a valid new password', async () => {
      const {user} = await createAndLoginUser();
      const newPasswordPayload = {
          south_african_id: (await user).south_african_id,
        new_password: 'SuperNewPassword123!',
        reset_token: 'dummy-token-123' 
      };

      const response = await request(app).post('/api/users/reset-password').send(newPasswordPayload);
      expect(response.status).toBe(200);

      // const updatedUser = await prisma.user.findUnique({
      //   where: { south_african_id: (await user).south_african_id }
      // });

      // const isMatch = await bcrypt.compare(newPasswordPayload.new_password, updatedUser!.password_hash);
      // expect(isMatch).toBe(true);
      
    })

    it.skip('should reject and invalid new password', async ()=> {
      const {user} = await createAndLoginUser();
      const response = await request(app).post('/api/users/reset-password').send({
        south_african_id: user.south_african_id,
        new_password: 'weak',
        reset_token: 'dummy-token-123' 
      });   
      expect(response.status).toBe(400);
      expect(response.body.error).toBeDefined();
    })
  });

  describe('OTP Registration', () => { 
    it('should trigger OTP verification correctcly upon registration', async () => {
      const registerPayload = {
        south_african_id: '8001015001081',
        first_name: 'New',
        last_name: 'Resident',
        email: 'new.resident@gmail.com',
        password: 'StrongPassword123!' 
      };

      const response = await request(app).post('/api/users/register').send(registerPayload);

      expect(response.status).toBe(201);
      expect(response.body.message).toBe('User registered successfully.');
      expect(response.body.user.email).toBe(registerPayload.email);

      const dbUser = await prisma.user.findUnique({
        where: { email: registerPayload.email }
      });
      expect(dbUser).not.toBeNull();
    })

    it.skip('should success only when a valid OTP is provided', async () => {
      const response = await request(app).post('/api/users/verify-otp').send({ otp: '123456'});
      expect(response).toBe(200);
    })

    it.skip('should fail if an invalid or expire OTP is provided', async () => {
      const response = await request(app).post('/api/users/verify-otp').send({ otp: '000000'});
      expect(response).toBe(400);
    })

    it('should fail registration with invalid email format', async () => {
      const response = await request(app).post('/api/users/register').send({
          south_african_id: '8001015001081',
          first_name: 'Bad',
          last_name: 'Email',
          email: 'not-an-email',
          password: 'StrongPassword123!'  
      });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Invalid email format');
    })

    //i should ask about the tokens thing
    it.skip('should not trigger OTP for the standard login', async () => {
      const {token} = await createAndLoginUser();

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
    })
  });


});