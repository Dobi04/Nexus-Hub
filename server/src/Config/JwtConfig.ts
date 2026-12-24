export const MIN_JWT_SECRET_LENGTH = 32;

/** Returns the signing key, or throws when it is missing or too short to be safe. */
export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim() ?? "";
  if (secret.length < MIN_JWT_SECRET_LENGTH) {
    throw new Error(`JWT_SECRET must be set to at least ${MIN_JWT_SECRET_LENGTH} characters. Generate one with: openssl rand -base64 48`);
  }
  return secret;
}
