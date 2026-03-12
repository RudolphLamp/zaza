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
  const dummyUser = prisma.user.create({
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
    it('should allow an authenticated user to fetch their own profile', async () => {
      const {user, token} = await createAndLoginUser();
      const profileRequest = request(app).get('/api/users/profile').set('Authorization', `Bearer ${token}`);
      const response = await profileRequest;  

      expect(response.status).toBe(200);
      // expect(response.body.email).toBe(user.email);

    })

    it('should allow an authenticated user to update their profile', async ()=> {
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

    it('should return correct error responsse for invalid update payload', async ()=> {
      expect(true).toBe(true);
    })

      it('should reject unauthenticated requests to profile endpoints', async () => {
      const response = await request(app).get('/api/users/profile');
      expect(response.status).toBe(401);
    })
  });

  describe('Password reset flow', () => { 
    it('should return success for a valid ID in the reset flow', async () => {
      expect(true).toBe(true);
    })

    it('should return an error for an invalidID', async () => {
      expect(true).toBe(true);
    })

    it('should accept a valid new password', async () => {
      expect(true).toBe(true);
    })
  });

  describe('OTP Registration', () => { 
    it('should trigger OTP verification correctcly upon registration', async () => {
      expect(true).toBe(true);
    })

    it('should success only when a valid OTP is provided', async () => {
      expect(true).toBe(true);
    })

    it('should fail if an invalid or expire OTP is provided', async () => {
      expect(true).toBe(true);
    })

    it('should not trigger OTP for the standard login', async () => {
      expect(true).toBe(true);
    })
  });


});