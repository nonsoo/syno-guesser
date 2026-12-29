import { createHash, timingSafeEqual } from "node:crypto";

const hash = (value: string): Buffer =>
  createHash("sha256").update(value).digest();

// Hashing first gives timingSafeEqual the equal-length inputs it requires.
export const isValidApiKey = (provided: string, expected: string): boolean =>
  timingSafeEqual(hash(provided), hash(expected));
