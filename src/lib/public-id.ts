import { customAlphabet } from "nanoid";

const generateId = customAlphabet(
  "0123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz",
  8
);

export function generatePublicId(): string {
  return generateId();
}
