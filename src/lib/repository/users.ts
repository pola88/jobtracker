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

export const updateUserSettings = async (
  id: string,
  data: Partial<Pick<User, 'name' | 'staleAfterDays' | 'ghostedAfterDays'>>,
) => prisma.user.update({ where: { id }, data });

/** Also revokes every token, so other devices have to sign in again. */
export const updateUserPassword = async (id: string, passwordHash: string) =>
  prisma.user.update({
    where: { id },
    data: { passwordHash, tokenVersion: { increment: 1 } },
  });

/** Its applications, steps and notes are deleted in cascade. */
export const deleteUser = async (id: string) =>
  prisma.user.delete({ where: { id } });
