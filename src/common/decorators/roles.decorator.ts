import { SetMetadata } from '@nestjs/common';
import { Role } from 'prisma/__generated__';


export const Roles = (...roles: Role[]) => SetMetadata('roles', roles);
