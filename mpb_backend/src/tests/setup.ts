import { prisma } from "../prisma";

beforeEach(async () => {
  // First find users with test emails
  const testUsers = await prisma.user.findMany({
    where: {
      email: {
        contains: "@test.com"
      }
    },
    select: {
      south_african_id: true
    }
  });

  const testUserIds = testUsers.map(user => user.south_african_id);

  // Then delete OTPs for those users
  if (testUserIds.length > 0) {
    await prisma.authOtp.deleteMany({
      where: {
        south_african_id: {
          in: testUserIds
        }
      }
    });
  }
});

afterAll(async () => {
  await prisma.$disconnect();
});