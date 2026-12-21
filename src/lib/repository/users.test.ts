/** @jest-environment node */
import { prisma } from '@/lib/prisma';

import { createUser } from './users';

jest.mock('@/lib/prisma', () => ({
  prisma: { user: { create: jest.fn() } },
}));

describe('createUser', () => {
  it('stores the email in lowercase and does not select the password hash', async () => {
    await createUser({ email: 'User@Example.com', passwordHash: 'hash' });

    expect(prisma.user.create).toHaveBeenCalledWith({
      data: { email: 'user@example.com', passwordHash: 'hash' },
      select: { id: true, email: true, tokenVersion: true },
    });
  });
});
