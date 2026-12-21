'use client';

import { useSearchParams } from 'next/navigation';

import { loginAction } from '@/actions/login';
import Form from '@/components/form';
import { useRouter } from '@/i18n/navigation';
import { getSafeRedirectPath } from '@/lib/helpers/redirect';
import { LoginSchemaDTO, loginSchema } from '@/lib/validators/auth';

import { FormField } from '../form/types';

const DEFAULT_VALUES: LoginSchemaDTO = {
  email: '',
  password: '',
};

const fields: FormField<LoginSchemaDTO>[] = [
  {
    name: 'email',
    type: 'email',
    fullWidth: true,
  },
  {
    name: 'password',
    type: 'password',
    fullWidth: true,
  },
];

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = getSafeRedirectPath(searchParams.get('redirectTo'));

  const onSubmit = async (data: LoginSchemaDTO) => {
    const result = await loginAction(data);
    if (result.success) {
      router.replace(redirectTo);
      router.refresh();
    }
    return result;
  };

  return (
    <Form<LoginSchemaDTO>
      basei18nkey='login.form'
      defaultValues={DEFAULT_VALUES}
      onSubmit={onSubmit}
      schema={loginSchema}
      fields={fields}
      skipToast
    />
  );
}
