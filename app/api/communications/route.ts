import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  const body = await request.json();
  if (!body.propertyId || !body.ownerId || !body.kind) return NextResponse.json({ error: "Property, owner and communication type are required" }, { status: 400 });
  const db = getDb();
  const rows = await db`
    insert into communications (property_id,caller_id,owner_id,kind,status)
    values (${body.propertyId},${session.id},${body.ownerId},${body.kind},'INITIATED')
    returning *
  `;
  await db`insert into notifications (user_id,title,message) values (${body.ownerId},'Communication request',${session.name + ' started a ' + body.kind})`;
  await db`insert into notifications (user_id,title,message) select id,'Communication recorded','A property communication session was recorded' from users where role='TECHSTATION'`;
  await db`insert into audit_logs (actor_id,action,entity_type,entity_id) values (${session.id},'COMMUNICATION_STARTED','COMMUNICATION',${rows[0].id})`;
  return NextResponse.json({ communication: rows[0] }, { status: 201 });
}
