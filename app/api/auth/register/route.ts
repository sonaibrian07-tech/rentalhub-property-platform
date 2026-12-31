import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { createSession } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.name || !body.email || !body.password) {
      return NextResponse.json({ error: "Name, email and password are required" }, { status: 400 });
    }
    const role = ["CLIENT", "LANDLORD", "AGENT"].includes(body.role) ? body.role : "CLIENT";
    const db = getDb();
    const passwordHash = await bcrypt.hash(body.password, 12);
    const rows = await db`
      insert into users (name, email, phone, password_hash, role)
      values (${body.name}, ${body.email.toLowerCase()}, ${body.phone || null}, ${passwordHash}, ${role})
      on conflict (email) do nothing
      returning id, name, email, role
    `;
    if (!rows.length) return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    await createSession({ id: rows[0].id, name: rows[0].name, email: rows[0].email, role: rows[0].role });
    return NextResponse.json({ user: rows[0] });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Registration failed" }, { status: 500 });
  }
}
