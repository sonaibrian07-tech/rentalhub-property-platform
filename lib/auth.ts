import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: "CLIENT" | "LANDLORD" | "AGENT" | "TECHSTATION";
};

function secret() {
  if (!process.env.AUTH_SECRET) throw new Error("AUTH_SECRET is not configured");
  return new TextEncoder().encode(process.env.AUTH_SECRET);
}

export async function createSession(user: SessionUser) {
  const token = await new SignJWT({ user }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("7d").sign(secret());
  (await cookies()).set("rentalhub_session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });
}

export async function getSession(): Promise<SessionUser | null> {
  const token = (await cookies()).get("rentalhub_session")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload.user as SessionUser;
  } catch {
    return null;
  }
}
