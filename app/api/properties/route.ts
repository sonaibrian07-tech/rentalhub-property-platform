import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const db = getDb();
    const town = request.nextUrl.searchParams.get("town");
    const type = request.nextUrl.searchParams.get("type");
    const query = request.nextUrl.searchParams.get("q");
    let rows;
    if (town && type && query) {
      rows = await db`
        select p.*, u.name as owner_name,
        coalesce(json_agg(i.image_url order by i.sort_order) filter (where i.id is not null), '[]') as images
        from properties p join users u on u.id=p.owner_id
        left join property_images i on i.property_id=p.id
        where p.status='APPROVED' and p.town ilike ${"%" + town + "%"}
        and p.property_type=${type} and (p.title ilike ${"%" + query + "%"} or p.address ilike ${"%" + query + "%"})
        group by p.id,u.name order by p.created_at desc
      `;
    } else {
      rows = await db`
        select p.*, u.name as owner_name,
        coalesce(json_agg(i.image_url order by i.sort_order) filter (where i.id is not null), '[]') as images
        from properties p join users u on u.id=p.owner_id
        left join property_images i on i.property_id=p.id
        where p.status='APPROVED'
        group by p.id,u.name order by p.created_at desc
      `;
    }
    return NextResponse.json({ properties: rows });
  } catch (error) {
    return NextResponse.json({
      properties: [],
      degraded: true,
      message: "Database not attached"
    }, { status: 200 });
  }
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  if (!["LANDLORD", "AGENT"].includes(session.role)) return NextResponse.json({ error: "Landlord or agent role required" }, { status: 403 });
  const body = await request.json();
  if (!body.title || !body.address || !body.town || !body.propertyType || !body.price) {
    return NextResponse.json({ error: "Title, address, town, type and price are required" }, { status: 400 });
  }
  if (body.listingFeeAmount < 5) return NextResponse.json({ error: "Minimum listing fee is $5" }, { status: 402 });
  const db = getDb();
  const rows = await db`
    insert into properties (owner_id,title,description,property_type,address,town,province,latitude,longitude,price,bedrooms,bathrooms,listing_fee_paid,listing_fee_amount)
    values (${session.id},${body.title},${body.description || null},${body.propertyType},${body.address},${body.town},${body.province || null},${body.latitude || null},${body.longitude || null},${body.price},${body.bedrooms || 0},${body.bathrooms || 0},true,${body.listingFeeAmount})
    returning *
  `;
  for (const [index, imageUrl] of (body.images || []).entries()) {
    await db`insert into property_images (property_id,image_url,is_primary,sort_order) values (${rows[0].id},${imageUrl},${index === 0},${index})`;
  }
  await db`insert into notifications (user_id,title,message) select id,'New listing submitted',${body.title + " requires TECHSTATION approval"} from users where role='TECHSTATION'`;
  await db`insert into audit_logs (actor_id,action,entity_type,entity_id) values (${session.id},'PROPERTY_SUBMITTED','PROPERTY',${rows[0].id})`;
  return NextResponse.json({ property: rows[0] }, { status: 201 });
}
