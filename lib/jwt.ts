import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'ApexHorizon2025SuperSecretKey!ChangeMe'
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '30d'

export interface JWTPayload {
  userId: string
  email: string
}

export function generateToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload
  } catch {
    return null
  }
}
