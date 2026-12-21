import { BusinessProfileDTO } from '@/lib/validators/business-profile';

export const getBusinessProfileName = (
  businessProfile: BusinessProfileDTO | null,
): string => {
  if (!businessProfile) {
    return '';
  }

  const { companyName, firstName, lastName } = businessProfile;
  return companyName || [firstName, lastName].filter(Boolean).join(' ').trim();
};

export const getBusinessProfileAddress = (
  businessProfile: BusinessProfileDTO | null,
): string => {
  if (!businessProfile) {
    return '';
  }

  return `${businessProfile.addressLine1} ${businessProfile.addressLine2 || ''}`.trim();
};

export const getBusinessProfileCity = (
  businessProfile: BusinessProfileDTO | null,
): string => {
  if (!businessProfile) {
    return '';
  }

  return `${businessProfile.city}, ${businessProfile.state || ''} ${businessProfile.postalCode || ''}`.trim();
};

export const getBusinessProfileFullAddress = (
  businessProfile: BusinessProfileDTO | null,
): string => {
  return [
    getBusinessProfileAddress(businessProfile),
    getBusinessProfileCity(businessProfile),
  ]
    .filter(Boolean)
    .join(', ');
};
