import type { RowDataPacket } from "mysql2";
import { db } from "./db";
import type { Certification, Plan, Result, Review } from "./types";

// Contenuti gestiti dal pannello /admin (solo lato server). Il sito legge solo gli elementi attivi.

export * from "./types";

const onlyActive = (all: boolean) => (all ? "" : "WHERE active = 1");

export async function getResults(all = false): Promise<Result[]> {
  const [rows] = await db.query<RowDataPacket[]>(`SELECT * FROM results ${onlyActive(all)} ORDER BY sort, id`);
  if (rows.length === 0) return [];
  const [views] = await db.query<RowDataPacket[]>(
    "SELECT * FROM result_views WHERE result_id IN (?) ORDER BY sort, id",
    [rows.map((r) => r.id)],
  );
  return rows
    .map((r) => ({
      id: r.id,
      label: r.label,
      active: !!r.active,
      sort: r.sort,
      views: views
        .filter((v) => v.result_id === r.id)
        .map((v) => ({ id: v.id, view: v.view, pre: v.pre_image, post: v.post_image, sort: v.sort })),
    }))
    .filter((r) => all || r.views.length > 0);
}

export async function getReviews(all = false): Promise<Review[]> {
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT * FROM reviews ${onlyActive(all)} ORDER BY sort, review_date DESC, id DESC`,
  );
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    text: r.text,
    stars: r.stars,
    date: r.review_date,
    photo: r.photo,
    active: !!r.active,
    sort: r.sort,
  }));
}

export async function getPlans(all = false): Promise<Plan[]> {
  const [rows] = await db.query<RowDataPacket[]>(`SELECT * FROM plans ${onlyActive(all)} ORDER BY sort, id`);
  return rows.map((r) => ({
    id: r.id,
    category: r.category,
    frequency: r.frequency,
    name: r.name,
    price: r.price,
    unit: r.unit,
    note: r.note,
    savings: r.savings,
    featured: !!r.featured,
    features: String(r.features)
      .split("\n")
      .map((f) => f.trim())
      .filter(Boolean),
    message: r.message,
    active: !!r.active,
    sort: r.sort,
  }));
}

export async function getCertifications(all = false): Promise<Certification[]> {
  const [rows] = await db.query<RowDataPacket[]>(`SELECT * FROM certifications ${onlyActive(all)} ORDER BY sort, id`);
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    issuer: r.issuer,
    year: r.year,
    image: r.image,
    active: !!r.active,
    sort: r.sort,
  }));
}
