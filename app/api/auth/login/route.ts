import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { createSession } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const db = getDb();
    const rows = await db`select id, name, email, role, password_hash, suspended from users where email=${body.email.toLowerCase()} limit 1`;
    if (!rows.length) return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    const user = rows[0];
    if (user.suspended) return NextResponse.json({ error: "Account suspended" }, { status: 403 });
    if (!(await bcrypt.compare(body.password, user.password_hash))) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }
    await createSession({ id: user.id, name: user.name, email: user.email, role: user.role });
    return NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Login failed" }, { status: 500 });
  }
}
