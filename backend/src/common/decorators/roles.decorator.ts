import { SetMetadata } from '@nestjs/common';

export type UserRole = 'parent' | 'admission_team';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
