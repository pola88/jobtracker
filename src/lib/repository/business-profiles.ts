'use server';

import { unstable_cache } from 'next/cache';

import { requireCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import {
  BusinessProfileDTO,
  BusinessProfileFormDTO,
  mapBusinessProfileToDTO,
} from '@/lib/validators/business-profile';

const toBusinessProfileData = (data: BusinessProfileFormDTO) => ({
  firstName: data.firstName,
  lastName: data.lastName,
  companyName: data.companyName,
  email: data.email,
  website: data.website,
  phoneNumber: data.phoneNumber,
  isOrganization: data.isOrganization,
  addressLine1: data.addressLine1,
  addressLine2: data.addressLine2,
  city: data.city,
  state: data.state,
  postalCode: data.postalCode,
  country: data.country,
  isClient: data.isClient,
  customFields: data.customFields,
});

export const createBusinessProfile = async ({
  userId,
  data,
}: {
  userId: string;
  data: BusinessProfileFormDTO;
}) =>
  prisma.businessProfile.create({
    data: {
      ...toBusinessProfileData(data),
      userId,
    },
  });

export const updateBusinessProfile = async ({
  id,
  userId,
  data,
}: {
  id: string;
  userId: string;
  data: BusinessProfileFormDTO;
}) =>
  prisma.businessProfile.update({
    where: { id, userId },
    data: toBusinessProfileData(data),
  });

export const deleteBusinessProfile = async ({
  id,
  userId,
}: {
  id: string;
  userId: string;
}) =>
  prisma.businessProfile.delete({
    where: { id, userId },
  });

interface GetClientsProps {
  cursor?: string | null;
  pageSize?: number;
  sortBy?: { [id: string]: string };
}

interface GetClientsResult {
  clients: BusinessProfileDTO[];
  nextCursor?: string;
}

export const countClients = async (): Promise<number> => {
  const user = await requireCurrentUser();
  return unstable_cache(
    async () => {
      return prisma.businessProfile.count({
        where: { userId: user.id, isClient: true },
      });
    },
    ['client-size', user.id],
    {
      tags: ['client-size'],
    },
  )();
};

export const getClients = async ({
  cursor,
  pageSize = 100,
  sortBy,
}: GetClientsProps): Promise<GetClientsResult> => {
  const user = await requireCurrentUser();
  return unstable_cache(
    async () => {
      const take = Math.min(pageSize ?? 10, 100);
      const clients = await prisma.businessProfile.findMany({
        where: { userId: user.id, isClient: true },
        orderBy: sortBy ? sortBy : { updatedAt: 'desc' },
        take: take + 1,
        cursor: cursor ? { id: cursor } : undefined,
        skip: cursor ? 1 : 0,
      });
      const hasMore = clients.length > take;
      const sliced = hasMore ? clients.slice(0, take) : clients;
      const nextCursor = hasMore ? sliced[sliced.length - 1]?.id : undefined;

      return {
        clients: clients.map(mapBusinessProfileToDTO),
        nextCursor,
      };
    },
    [
      'clients',
      user.id,
      cursor?.toString() || 'empty',
      pageSize.toString(),
      JSON.stringify(sortBy),
    ],
    {
      tags: ['business-profiles-clients'],
    },
  )();
};

export const getOwnBusinessProfile = async (): Promise<
  BusinessProfileDTO[]
> => {
  const user = await requireCurrentUser();
  return unstable_cache(
    async () => {
      const businessProfiles = await prisma.businessProfile.findMany({
        where: { userId: user.id, isClient: false },
      });

      return businessProfiles.map(mapBusinessProfileToDTO);
    },
    [`business-profiles`, user.id],
    {
      tags: [`business-profiles-own`],
    },
  )();
};

export const getBusinessProfile = async (
  id: string,
): Promise<BusinessProfileDTO | null> => {
  const user = await requireCurrentUser();
  return unstable_cache(
    async () => {
      const businessProfile = await prisma.businessProfile.findFirst({
        where: { userId: user.id, id },
      });

      return businessProfile ? mapBusinessProfileToDTO(businessProfile) : null;
    },
    [`business-profile-${id}`, user.id],
    {
      tags: [`business-profile-${id}`],
    },
  )();
};
