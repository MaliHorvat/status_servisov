import { cookies } from "next/headers";
import { ADMIN_COOKIE_NAME } from "./constants";

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const session = cookieStore.get(ADMIN_COOKIE_NAME);
  return session?.value === process.env.ADMIN_SECRET;
}

export function validateAdminPassword(password: string): boolean {
  return password === process.env.ADMIN_PASSWORD;
}
