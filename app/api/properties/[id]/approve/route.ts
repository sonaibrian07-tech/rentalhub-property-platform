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
  const paid = await db`select id,status,listing_fee_paid from properties where id=${id} limit 1`;
  if (!paid.length) return NextResponse.json({ error: "Property not found" }, { status: 404 });
  if (!paid[0].listing_fee_paid) return NextResponse.json({ error: "TECHSTATION approval requires the $5 listing fee" }, { status: 402 });
  if (paid[0].status !== "PENDING") return NextResponse.json({ error: "Only pending paid listings can be approved" }, { status: 409 });
  const rows = await db`update properties set status='APPROVED',updated_at=now() where id=${id} and listing_fee_paid=true and status='PENDING' returning *`;
  await db`insert into notifications (user_id,title,message) select owner_id,'Property approved','Your listing is now public' from properties where id=${id}`;
  await db`insert into audit_logs (actor_id,action,entity_type,entity_id) values (${session.id},'PROPERTY_APPROVED','PROPERTY',${id})`;
  return NextResponse.json({ property: rows[0] });
}
