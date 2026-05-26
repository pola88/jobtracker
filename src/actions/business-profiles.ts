'use server';

import { updateTag } from 'next/cache';

import { requireCurrentUser } from '@/lib/auth';
import {
  createBusinessProfile as createBusinessProfileInDb,
  deleteBusinessProfile as deleteBusinessProfileInDb,
  updateBusinessProfile as updateBusinessProfileInDb,
} from '@/lib/repository/business-profiles';
import { ActionResponseBase } from '@/lib/types';
import {
  BusinessProfileDTO,
  BusinessProfileFormDTO,
  businessProfileFormSchema,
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
  const user = await requireCurrentUser();
  const businessProfile = await deleteBusinessProfileInDb({
    id,
    userId: user.id,
  });

  if (!businessProfile) {
    return { success: false, message: 'Invalid business profile' };
  }

  updateTag(
    `business-profiles-${businessProfile.isClient ? 'clients' : 'own'}`,
  );

  if (businessProfile.isClient) {
    updateTag('client-size');
  }

  return {
    success: true,
  };
};
