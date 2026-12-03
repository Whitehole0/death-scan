import jwt from 'jsonwebtoken';

const JWT_ISSUER = 'manhwa-reader-api';
const JWT_AUDIENCE = 'manhwa-reader-web';

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret, 'utf8') < 32) {
    throw new Error('JWT_SECRET must be set to a secret of at least 32 bytes.');
  }
  return secret;
}

export function signSessionJwt({ userId, sessionId, expiresInSeconds }) {
  return jwt.sign(
    { sid: sessionId },
    getJwtSecret(),
    {
      algorithm: 'HS256',
      audience: JWT_AUDIENCE,
      issuer: JWT_ISSUER,
      subject: userId,
      expiresIn: expiresInSeconds,
    },
  );
}

export function verifySessionJwt(token) {
  return jwt.verify(token, getJwtSecret(), {
    algorithms: ['HS256'],
    audience: JWT_AUDIENCE,
    issuer: JWT_ISSUER,
  });
}
