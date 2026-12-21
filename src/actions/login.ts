import { postAuthRequest } from '@/lib/auth-request';
import { LoginSchemaDTO, loginSchema } from '@/lib/validators/auth';

export const loginAction = async (values: LoginSchemaDTO) =>
  postAuthRequest('/api/auth/login', loginSchema, values);
