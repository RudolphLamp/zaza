import { prisma } from "../prisma";
import { rateLimitStore } from "../index"; // You'll need to export this

beforeEach(async () => {
  // Clear rate limit store
  rateLimitStore.clear();
  
  // Clean up test data
  await prisma.authOtp.deleteMany({
    where: {
      email: {
        contains: "@test.com"
      }
    }
  });
});

afterAll(async () => {
  await prisma.$disconnect();
});