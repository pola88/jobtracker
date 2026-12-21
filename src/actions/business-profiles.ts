'use server';

import { updateTag } from 'next/cache';

import { requireCurrentUser } from '@/lib/auth';
import {
  countClients,
  createBusinessProfile as createBusinessProfileInDb,
  deleteBusinessProfile as deleteBusinessProfileInDb,
  getBusinessProfile,
  getClients,
  getOwnBusinessProfile,
  updateBusinessProfile as updateBusinessProfileInDb,
} from '@/lib/repository/business-profiles';
import { ActionResponseBase } from '@/lib/types';
import {
  BusinessProfileDTO,
  BusinessProfileFormDTO,
  ClientListQueryInput,
  businessProfileFormSchema,
  clientListQuerySchema,
  mapBusinessProfileToDTO,
} from '@/lib/validators/business-profile';

export type ActionResponse = ActionResponseBase & {
  businessProfileId?: string;
  businessProfile?: BusinessProfileDTO;
};

export const createBusinessProfile = async (
  businessProfileData: BusinessProfileFormDTO,
): Promise<ActionResponse> => {
  try {
    const user = await requireCurrentUser();
    const parsed = businessProfileFormSchema.safeParse(businessProfileData);
    if (!parsed.success) {
      return { success: false, message: 'Invalid business profile' };
    }

    const businessProfile = await createBusinessProfileInDb({
      userId: user.id,
      data: parsed.data,
    });

    updateTag(
      `business-profiles-${businessProfileData.isClient ? 'clients' : 'own'}`,
    );

    if (businessProfile.isClient) {
      updateTag('client-size');
    }

    return { success: true, businessProfileId: businessProfile.id };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'Invalid business profile' };
  }
};

export const editBusinessProfile = async (
  id: string,
  businessProfileData: BusinessProfileFormDTO,
): Promise<ActionResponse> => {
  try {
    const user = await requireCurrentUser();
    const parsed = businessProfileFormSchema.safeParse(businessProfileData);
    if (!parsed.success) {
      return { success: false, message: 'Invalid business profile' };
    }

    const businessProfile = await updateBusinessProfileInDb({
      id,
      userId: user.id,
      data: parsed.data,
    });

    if (!businessProfile) {
      return { success: false, message: 'Invalid business profile' };
    }

    updateTag(`business-profile-${businessProfile.id}`);
    updateTag(
      `business-profiles-${businessProfileData.isClient ? 'clients' : 'own'}`,
    );

    return {
      success: true,
      businessProfile: mapBusinessProfileToDTO(businessProfile),
    };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'Invalid business profile' };
  }
};

export const deleteBusinessProfile = async (
  id: string,
): Promise<ActionResponse> => {
  try {
    const user = await requireCurrentUser();
    const businessProfile = await deleteBusinessProfileInDb({
      id,
      userId: user.id,
    });

    updateTag(
      `business-profiles-${businessProfile.isClient ? 'clients' : 'own'}`,
    );

    if (businessProfile.isClient) {
      updateTag('client-size');
    }

    return {
      success: true,
    };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'Invalid business profile' };
  }
};

export const getClientsAction = async (query: ClientListQueryInput) => {
  const user = await requireCurrentUser();
  const parsed = clientListQuerySchema.parse(query);
  return getClients({ ...parsed, userId: user.id });
};

export const countClientsAction = async () => {
  const user = await requireCurrentUser();
  return countClients(user.id);
};

export const getOwnBusinessProfileAction = async () => {
  const user = await requireCurrentUser();
  return getOwnBusinessProfile(user.id);
};

export const getBusinessProfileAction = async (id: string) => {
  const user = await requireCurrentUser();
  return getBusinessProfile({ id, userId: user.id });
};
