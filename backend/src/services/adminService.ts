import * as userModel from '../models/userModel';
import { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_ROLE, ADMIN_USER_ID } from '../config/adminConfig';
import { hashPassword } from '../utils/hash';

export const ensureAdminUser = async (): Promise<void> => {
  const existing = await userModel.findUserByEmail(ADMIN_EMAIL);

  if (existing && existing.role === ADMIN_ROLE) {
    return;
  }

  const passwordHash = await hashPassword(ADMIN_PASSWORD);

  await (userModel as any).upsertAdminUser({
    email: ADMIN_EMAIL,
    passwordHash,
    role: ADMIN_ROLE,
    userId: ADMIN_USER_ID,
  });
};


