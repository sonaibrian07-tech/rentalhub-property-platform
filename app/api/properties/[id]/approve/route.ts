import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function POST(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.role !== "TECHSTATION") {
    return NextResponse.json({ error: "TECHSTATION authorization required" }, { status: 403 });
  }
  const { id } = await params;
  const db = getDb();
  const rows = await db`update properties set status='APPROVED',updated_at=now() where id=${id} returning *`;
  if (!rows.length) return NextResponse.json({ error: "Property not found" }, { status: 404 });
  await db`insert into notifications (user_id,title,message) select owner_id,'Property approved','Your listing is now public' from properties where id=${id}`;
  await db`insert into audit_logs (actor_id,action,entity_type,entity_id) values (${session.id},'PROPERTY_APPROVED','PROPERTY',${id})`;
  return NextResponse.json({ property: rows[0] });
}
