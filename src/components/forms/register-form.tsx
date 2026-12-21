'use client';

import { registerAction } from '@/actions/register';
import Form from '@/components/form';
import { useRouter } from '@/i18n/navigation';
import { DEFAULT_REDIRECT_PATH } from '@/lib/helpers/redirect';
import { RegisterSchemaDTO, registerSchema } from '@/lib/validators/auth';

import { FormField } from '../form/types';

const DEFAULT_VALUES: RegisterSchemaDTO = {
  email: '',
  password: '',
};

const fields: FormField<RegisterSchemaDTO>[] = [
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

export function RegisterForm() {
  const router = useRouter();

  const onSubmit = async (data: RegisterSchemaDTO) => {
    const result = await registerAction(data);
    if (result.success) {
      router.replace(DEFAULT_REDIRECT_PATH);
      router.refresh();
    }
    return result;
  };

  return (
    <Form<RegisterSchemaDTO>
      basei18nkey='register.form'
      defaultValues={DEFAULT_VALUES}
      onSubmit={onSubmit}
      schema={registerSchema}
      fields={fields}
      skipToast
    />
  );
}
