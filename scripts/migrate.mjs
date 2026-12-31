import fs from "node:fs";
import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
const sql = neon(process.env.DATABASE_URL);
const schema = fs.readFileSync(new URL("../sql/schema.sql", import.meta.url), "utf8");

for (const statement of schema.split(";").map((item) => item.trim()).filter(Boolean)) {
  await sql.query(statement);
}
console.log("RentalHub Neon schema migrated successfully.");
