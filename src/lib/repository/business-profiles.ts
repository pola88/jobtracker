import { unstable_cache } from 'next/cache';
import 'server-only';

import {
  CLIENTS_SIZE_TAG,
  businessProfileTag,
  businessProfilesTag,
} from '@/lib/cache-tags';
import { prisma } from '@/lib/prisma';
import {
  cursorPageCacheKey,
  findCursorPage,
} from '@/lib/repository/pagination';
import { UserScoped, UserScopedId } from '@/lib/repository/types';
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

type BusinessProfileInput = { data: BusinessProfileFormDTO };

export const createBusinessProfile = async ({
  userId,
  data,
}: UserScoped<BusinessProfileInput>) =>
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
}: UserScopedId & BusinessProfileInput) =>
  prisma.businessProfile.update({
    where: { id, userId },
    data: toBusinessProfileData(data),
  });

export const deleteBusinessProfile = async ({ id, userId }: UserScopedId) =>
  prisma.businessProfile.delete({
    where: { id, userId },
  });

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
      tags: [CLIENTS_SIZE_TAG],
    },
  )();

export const getClients = async ({
  userId,
  ...query
}: UserScoped<ClientListQuery>): Promise<GetClientsResult> =>
  unstable_cache(
    async () => {
      const { rows, nextCursor } = await findCursorPage(query, (pageArgs) =>
        prisma.businessProfile.findMany({
          where: { userId, isClient: true },
          orderBy: query.sortBy ?? { updatedAt: 'desc' },
          ...pageArgs,
        }),
      );

      return {
        clients: rows.map(mapBusinessProfileToDTO),
        nextCursor,
      };
    },
    cursorPageCacheKey('clients', userId, query),
    {
      tags: [businessProfilesTag(true)],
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
      tags: [businessProfilesTag(false)],
    },
  )();

export const getBusinessProfile = async ({
  id,
  userId,
}: UserScopedId): Promise<BusinessProfileDTO | null> =>
  unstable_cache(
    async () => {
      const businessProfile = await prisma.businessProfile.findFirst({
        where: { userId, id },
      });

      return businessProfile ? mapBusinessProfileToDTO(businessProfile) : null;
    },
    [`business-profile-${id}`, userId],
    {
      tags: [businessProfileTag(id)],
    },
  )();
