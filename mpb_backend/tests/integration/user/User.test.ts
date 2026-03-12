import request from 'supertest'

describe('User integration tests', () => {
  beforeAll(async ()=> {

  })

  afterAll(async ()=> {

  })

  beforeEach(async ()=> {

  })

  describe('Profile retrieval and update', () => { 
    it('should allow an authenticated user to fetch their own profile', async () => {
      //placeholder
      expect(true).toBe(true);      
    })

    it('should allow an authenticated user to update their profile', async ()=> {
      expect(true).toBe(true);
    })

    it('should return correct error responsse for invalid update payload', async ()=> {
      expect(true).toBe(true);
    })

      it('should reject unauthenticated requests to profile endpoints', async () => {
      expect(true).toBe(true);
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