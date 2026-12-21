import { unstable_cache } from 'next/cache';
import 'server-only';

import { prisma } from '@/lib/prisma';
import {
  BusinessProfileDTO,
  BusinessProfileFormDTO,
  ClientListQuery,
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

type GetClientsProps = ClientListQuery & { userId: string };

interface GetClientsResult {
  clients: BusinessProfileDTO[];
  nextCursor?: string;
}

export const countClients = async (userId: string): Promise<number> =>
  unstable_cache(
    async () => {
      return prisma.businessProfile.count({
        where: { userId, isClient: true },
      });
    },
    ['client-size', userId],
    {
      tags: ['client-size'],
    },
  )();

export const getClients = async ({
  userId,
  cursor,
  pageSize,
  sortBy,
}: GetClientsProps): Promise<GetClientsResult> =>
  unstable_cache(
    async () => {
      const clients = await prisma.businessProfile.findMany({
        where: { userId, isClient: true },
        orderBy: sortBy ?? { updatedAt: 'desc' },
        take: pageSize + 1,
        cursor: cursor ? { id: cursor } : undefined,
        skip: cursor ? 1 : 0,
      });
      const hasMore = clients.length > pageSize;
      const sliced = hasMore ? clients.slice(0, pageSize) : clients;
      const nextCursor = hasMore ? sliced[sliced.length - 1]?.id : undefined;

      return {
        clients: sliced.map(mapBusinessProfileToDTO),
        nextCursor,
      };
    },
    [
      'clients',
      userId,
      cursor?.toString() || 'empty',
      pageSize.toString(),
      JSON.stringify(sortBy),
    ],
    {
      tags: ['business-profiles-clients'],
    },
  )();

export const getOwnBusinessProfile = async (
  userId: string,
): Promise<BusinessProfileDTO[]> =>
  unstable_cache(
    async () => {
      const businessProfiles = await prisma.businessProfile.findMany({
        where: { userId, isClient: false },
      });

      return businessProfiles.map(mapBusinessProfileToDTO);
    },
    [`business-profiles`, userId],
    {
      tags: [`business-profiles-own`],
    },
  )();

export const getBusinessProfile = async ({
  id,
  userId,
}: {
  id: string;
  userId: string;
}): Promise<BusinessProfileDTO | null> =>
  unstable_cache(
    async () => {
      const businessProfile = await prisma.businessProfile.findFirst({
        where: { userId, id },
      });

      return businessProfile ? mapBusinessProfileToDTO(businessProfile) : null;
    },
    [`business-profile-${id}`, userId],
    {
      tags: [`business-profile-${id}`],
    },
  )();
