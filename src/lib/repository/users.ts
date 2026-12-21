import 'server-only';

import { prisma } from '@/lib/prisma';

export const findUserByEmail = async (email: string) =>
  prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });

export const findUserById = async (id: string) =>
  prisma.user.findUnique({ where: { id } });

export const incrementUserTokenVersion = async (id: string) =>
  prisma.user.update({
    where: { id },
    data: { tokenVersion: { increment: 1 } },
  });
