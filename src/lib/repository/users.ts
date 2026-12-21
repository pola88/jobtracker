import type { User } from '@prisma/client';
import 'server-only';

import { prisma } from '@/lib/prisma';

export const findUserByEmail = async (email: string) =>
  prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });

export const findUserById = async (id: string) =>
  prisma.user.findUnique({ where: { id } });

export const createUser = async ({
  email,
  passwordHash,
}: Pick<User, 'email' | 'passwordHash'>) =>
  prisma.user.create({
    data: { email: email.toLowerCase(), passwordHash },
    select: { id: true, email: true, tokenVersion: true },
  });

export const incrementUserTokenVersion = async (id: string) =>
  prisma.user.update({
    where: { id },
    data: { tokenVersion: { increment: 1 } },
  });
