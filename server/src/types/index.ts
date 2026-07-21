import { Role } from '@prisma/client';

export interface UserPayload {
  id: string;
  username: string;
  role: Role;
  departmentId: string | null;
}

declare global {
  namespace Express {
    interface Request {
      user?: UserPayload;
    }
  }
}
