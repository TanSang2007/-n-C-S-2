import { hash, verify } from '@node-rs/argon2';

const ARGON2_OPTIONS = {
  memoryCost: 19456, // 19 MiB RAM
  timeCost: 2,
  outputLen: 32,
  parallelism: 1,
};

export async function hashSecret(plainText: string): Promise<string> {
  return hash(plainText, ARGON2_OPTIONS);
}

export async function verifySecret(
  hashedText: string,
  plainText: string
): Promise<boolean> {
  try {
    return await verify(hashedText, plainText, ARGON2_OPTIONS);
  } catch {
    return false;
  }
}
