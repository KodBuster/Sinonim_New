import { reviewsDb } from "@/lib/reviews-db";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await reviewsDb();
  const rows = db.prepare(
    "SELECT product, AVG(rating) AS rating FROM reviews WHERE status = 'published' GROUP BY product",
  ).all() as { product: string; rating: number }[];
  return Response.json(Object.fromEntries(rows.map(({ product, rating }) => [product, rating])));
}
