import { v4 as uuidv4 } from 'uuid';

/** Generate a UUID v4 token */
export function generateToken(): string {
  return uuidv4();
}

/** Validate a string as UUID v4 format */
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidUUID(value: string): boolean {
  return UUID_REGEX.test(value);
}
