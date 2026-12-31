import bcrypt from "bcryptjs";
import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
const sql = neon(process.env.DATABASE_URL);

const demoUsers = [
  ["Sarah Moyo", "demo@rentalhub.co.zw", "0770000001", "demoaccount", "CLIENT"],
  ["Tawanda Chaitenzi", "landlord@rentalhub.co.zw", "0770000002", "demoaccount", "LANDLORD"],
  ["Demo Agent", "agent@rentalhub.co.zw", "0770000003", "demoaccount", "AGENT"],
  ["TECHSTATION Admin", "admin@rentalhub.co.zw", "0770000004", "demoaccount", "TECHSTATION"]
];

for (const [name, email, phone, password, role] of demoUsers) {
  const hash = await bcrypt.hash(password, 12);
  await sql`
    insert into users (name,email,phone,password_hash,role,verified)
    values (${name},${email},${phone},${hash},${role},true)
    on conflict (email) do update set name=excluded.name,phone=excluded.phone,role=excluded.role,verified=true
  `;
}

console.log("RentalHub demo users seeded.");
