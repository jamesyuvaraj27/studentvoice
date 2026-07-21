import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'development-jwt-secret-key-at-least-64-characters-long-1234567890';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '8h';

interface JWTPayload {
  sub: string;
  role: 'ADMIN' | 'HOD';
  departmentId: string | null;
}

export const signToken = (payload: JWTPayload): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN as any });
};

export const verifyToken = (token: string): JWTPayload => {
  return jwt.verify(token, JWT_SECRET) as JWTPayload;
};
