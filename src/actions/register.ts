import { postAuthRequest } from '@/lib/auth-request';
import { RegisterSchemaDTO, registerSchema } from '@/lib/validators/auth';

export const registerAction = async (values: RegisterSchemaDTO) =>
  postAuthRequest('/api/auth/register', registerSchema, values);
